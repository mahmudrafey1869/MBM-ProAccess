const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Get all individual assessments
app.get('/api/assessments', (req, res) => {
    const sql = 'SELECT * FROM assessments ORDER BY timestamp DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        const assessments = rows.map(row => JSON.parse(row.data_json));
        res.json(assessments);
    });
});

// Save individual assessment
app.post('/api/assessments', (req, res) => {
    const assessment = req.body;
    const { id, timestamp } = assessment;
    const sql = 'INSERT INTO assessments (id, type, data_json, timestamp) VALUES (?, ?, ?, ?)';
    const params = [id, 'individual', JSON.stringify(assessment), timestamp];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": assessment,
            "id": this.lastID
        });
    });
});

// Get all comparative assessments
app.get('/api/comparative', (req, res) => {
    const sql = 'SELECT * FROM comparative_assessments ORDER BY timestamp DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        const assessments = rows.map(row => JSON.parse(row.data_json));
        res.json(assessments);
    });
});

// Save comparative assessment
app.post('/api/comparative', (req, res) => {
    const assessment = req.body;
    const { id, timestamp } = assessment;
    const sql = 'INSERT INTO comparative_assessments (id, data_json, timestamp) VALUES (?, ?, ?)';
    const params = [id, JSON.stringify(assessment), timestamp];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": assessment,
            "id": this.lastID
        });
    });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
