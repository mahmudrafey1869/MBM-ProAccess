const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ─── Individual Assessments ─────────────────────────────────────────────────

app.get('/api/assessments', async (req, res) => {
    try {
        const sql = `
            SELECT 
                a.id as "assessmentId", a.type, a.assessor_id, a.assessor_name, a.employee_id, a.timestamp,
                e.name as "employeeName", e.designation, e.department, e.unit,
                s.section_id, s.question_index, s.score,
                r.competency_score, r.performance_score, r.potential_score, r.total_score, r.is_hipo
            FROM assessments a
            LEFT JOIN employees e ON a.employee_id = e.associate_id
            LEFT JOIN assessment_scores s ON a.id = s.assessment_id
            LEFT JOIN assessment_results r ON a.id = r.assessment_id
            ORDER BY a.timestamp DESC;
        `;
        const { rows } = await db.query(sql);

        // Group flat relational rows back into the nested JSON structure expected by the frontend
        const assessmentsMap = new Map();

        rows.forEach(row => {
            if (!assessmentsMap.has(row.assessmentId)) {
                assessmentsMap.set(row.assessmentId, {
                    id: row.assessmentId,
                    type: row.type || "individual",
                    assessorId: row.assessor_id,
                    assessorName: row.assessor_name,
                    employeeId: row.employee_id,
                    employeeName: row.employeeName,
                    timestamp: parseInt(row.timestamp, 10),
                    scores: {}, // mapped below
                    // We can include cached results if needed, but frontend recalculates via hook dynamically.
                });
            }

            const assessment = assessmentsMap.get(row.assessmentId);

            if (row.section_id !== null && row.score !== null) {
                if (!assessment.scores[row.section_id]) {
                    assessment.scores[row.section_id] = [];
                }
                // ensure array has space
                assessment.scores[row.section_id][row.question_index] = row.score;
            }
        });

        res.json(Array.from(assessmentsMap.values()));
    } catch (err) {
        console.error("GET /api/assessments error:", err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/assessments', async (req, res) => {
    const assessment = req.body;
    const client = await db.pool.connect();

    try {
        await client.query('BEGIN'); // Start Transaction

        // 1. Upsert Employee Details (To prevent FK constraint failures)
        const empSql = `
            INSERT INTO employees (associate_id, name, designation, department, unit)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (associate_id) DO UPDATE SET
                name = EXCLUDED.name,
                designation = COALESCE(EXCLUDED.designation, employees.designation),
                department = COALESCE(EXCLUDED.department, employees.department),
                unit = COALESCE(EXCLUDED.unit, employees.unit);
        `;
        await client.query(empSql, [
            assessment.employeeId,
            assessment.employeeName || 'Unknown',
            assessment.employeeDesignation || null,
            assessment.employeeDepartment || null,
            assessment.employeeUnit || null,
        ]);

        // 2. Insert Header
        const headerSql = `
            INSERT INTO assessments (id, type, assessor_id, assessor_name, employee_id, timestamp)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (id) DO NOTHING;
        `;
        await client.query(headerSql, [
            assessment.id,
            assessment.type || 'individual',
            assessment.assessorId,
            assessment.assessorName,
            assessment.employeeId,
            assessment.timestamp
        ]);

        // 3. Clear old scores (if a re-submission or edit occurred on the same ID)
        await client.query('DELETE FROM assessment_scores WHERE assessment_id = $1', [assessment.id]);

        // 4. Spread scores out into individual rows
        if (assessment.scores) {
            for (const [sectionIdStr, scoreArray] of Object.entries(assessment.scores)) {
                const sectionId = parseInt(sectionIdStr, 10);
                for (let questionIdx = 0; questionIdx < scoreArray.length; questionIdx++) {
                    const score = scoreArray[questionIdx];
                    if (score !== null && score !== undefined) {
                        await client.query(`
                            INSERT INTO assessment_scores (assessment_id, section_id, question_index, score)
                            VALUES ($1, $2, $3, $4)
                        `, [assessment.id, sectionId, questionIdx, score]);
                    }
                }
            }
        }

        await client.query('COMMIT');
        res.json({ message: "success", data: assessment });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error("POST /api/assessments error:", err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

// ─── Comparative Assessments ────────────────────────────────────────────────

app.get('/api/comparative', async (req, res) => {
    try {
        const sql = `
            SELECT 
                c.id as "compId", c.assessor_id, c.assessor_name, c.timestamp,
                r.section_id, r.rank_position, r.employee_id,
                e.name as "employeeName"
            FROM comparative_assessments c
            LEFT JOIN comparative_rankings r ON c.id = r.comparative_id
            LEFT JOIN employees e ON r.employee_id = e.associate_id
            ORDER BY c.timestamp DESC;
        `;
        const { rows } = await db.query(sql);

        const compMap = new Map();

        rows.forEach(row => {
            if (!compMap.has(row.compId)) {
                compMap.set(row.compId, {
                    id: row.compId,
                    assessorId: row.assessor_id,
                    assessorName: row.assessor_name,
                    timestamp: parseInt(row.timestamp, 10),
                    employees: [], // Will populate uniquely
                    rankings: {}
                });
            }

            const comp = compMap.get(row.compId);

            if (row.employee_id) {
                // Ensure unique employee list
                if (!comp.employees.find(e => e.id === row.employee_id)) {
                    comp.employees.push({ id: row.employee_id, name: row.employeeName || row.employee_id });
                }

                if (row.section_id !== null && row.rank_position !== null) {
                    if (!comp.rankings[row.section_id]) {
                        comp.rankings[row.section_id] = [];
                    }
                    comp.rankings[row.section_id][row.rank_position] = row.employee_id;
                }
            }
        });

        res.json(Array.from(compMap.values()));
    } catch (err) {
        console.error("GET /api/comparative error:", err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/comparative', async (req, res) => {
    const comparative = req.body;
    const client = await db.pool.connect();

    try {
        await client.query('BEGIN');

        // Upsert employees to guarantee FK constraints
        if (comparative.employees && Array.isArray(comparative.employees)) {
            for (const emp of comparative.employees) {
                await client.query(`
                    INSERT INTO employees (associate_id, name)
                    VALUES ($1, $2)
                    ON CONFLICT (associate_id) DO UPDATE SET name = EXCLUDED.name;
                `, [emp.id, emp.name || 'Unknown']);
            }
        }

        // Insert Header
        await client.query(`
            INSERT INTO comparative_assessments (id, assessor_id, assessor_name, timestamp)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (id) DO NOTHING;
        `, [comparative.id, comparative.assessorId, comparative.assessorName, comparative.timestamp]);

        // Clear old rankings
        await client.query('DELETE FROM comparative_rankings WHERE comparative_id = $1', [comparative.id]);

        // Insert Rankings
        if (comparative.rankings) {
            for (const [sectionIdStr, employeeIds] of Object.entries(comparative.rankings)) {
                const sectionId = parseInt(sectionIdStr, 10);
                for (let rankPos = 0; rankPos < employeeIds.length; rankPos++) {
                    const empId = employeeIds[rankPos];
                    if (empId) {
                        await client.query(`
                            INSERT INTO comparative_rankings (comparative_id, section_id, rank_position, employee_id)
                            VALUES ($1, $2, $3, $4)
                        `, [comparative.id, sectionId, rankPos, empId]);
                    }
                }
            }
        }

        await client.query('COMMIT');
        res.json({ message: "success", data: comparative });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error("POST /api/comparative error:", err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port} (PostgreSQL Integrated)`);
});
