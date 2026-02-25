/**
 * useAdvancedAnalytics — Filterable Dashboard Analytics Engine
 *
 * Accepts raw assessments + filter params, partitions into "current" vs "benchmark"
 * periods, and returns KPIs with growth deltas for the dashboard.
 */

import { useMemo } from "react";
import type { AssessmentData } from "../types";
import { EMPLOYEES_LIST, SECTIONS } from "../data/sections";
import { calculateResults } from "../lib/scoring";

// ─── Filter Shape ────────────────────────────────────────────────────────────

export interface DashboardFilters {
    dateRangeStart: number | null;
    dateRangeEnd: number | null;
    benchmarkDateStart: number | null;
    benchmarkDateEnd: number | null;
    department: string | null;
    designation: string | null;
}

// ─── Analytics Return Shape ──────────────────────────────────────────────────

export interface CompetencyItem {
    id: number;
    title: string;
    score: number;
    growth: number;
}

export interface DepartmentRow {
    name: string;
    count: number;
    avgIndex: number;
    trend: number;
}

export interface AnalyticsResult {
    totalAssessments: number;
    leadershipIndex: number;
    leadershipGrowth: number;
    performanceIndex: number;
    performanceGrowth: number;
    hipoPercentage: number;
    hipoGrowth: number;
    strengths: CompetencyItem[];
    gaps: CompetencyItem[];
    departments: DepartmentRow[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const avg = (sum: number, count: number) => (count > 0 ? sum / count : 0);

const growth = (current: number, benchmark: number) => {
    if (benchmark === 0) return current > 0 ? 100 : 0;
    return ((current - benchmark) / benchmark) * 100;
};

// ─── Metrics for a single partition ──────────────────────────────────────────

const metricsFor = (data: AssessmentData[]) => {
    if (data.length === 0)
        return { leadership: 0, performance: 0, hipo: 0, sectionAvgs: {} as Record<number, number> };

    let compSum = 0, perfSum = 0, hipoN = 0;
    const secSums: Record<number, number> = {};
    const secCounts: Record<number, number> = {};

    data.forEach((a) => {
        const r = calculateResults(a);
        compSum += r.competencyScore;
        perfSum += r.performanceScore;
        if (r.isHiPo) hipoN++;

        // Per-section averages (competency sections only for strengths/gaps)
        Object.entries(a.scores).forEach(([sid, scores]) => {
            const id = Number(sid);
            const section = SECTIONS.find((s) => s.id === id);
            if (!section || section.category !== "competency") return;
            const maxPossible = scores.length * 5;
            if (maxPossible === 0) return;
            const pct = (scores.reduce((a, b) => a + (b || 0), 0) / maxPossible) * 100;
            secSums[id] = (secSums[id] || 0) + pct;
            secCounts[id] = (secCounts[id] || 0) + 1;
        });
    });

    const sectionAvgs: Record<number, number> = {};
    Object.keys(secSums).forEach((k) => {
        const id = Number(k);
        sectionAvgs[id] = avg(secSums[id], secCounts[id]);
    });

    return {
        leadership: avg(compSum, data.length),
        performance: avg(perfSum, data.length),
        hipo: (hipoN / data.length) * 100,
        sectionAvgs,
    };
};

// ─── Main Hook ───────────────────────────────────────────────────────────────

export const useAdvancedAnalytics = (
    assessments: AssessmentData[],
    filters: DashboardFilters
): AnalyticsResult => {
    return useMemo(() => {
        // 1. Demographic filter (applies to BOTH periods)
        const demo = assessments.filter((a) => {
            const emp = EMPLOYEES_LIST.find((e) => e["Associate ID"] === a.employeeId);
            if (filters.department && emp?.Department !== filters.department) return false;
            if (
                filters.designation &&
                !emp?.Designation.toLowerCase().includes(filters.designation.toLowerCase())
            )
                return false;
            return true;
        });

        // 2. Time partitions
        const current = demo.filter((a) => {
            if (filters.dateRangeStart && a.timestamp < filters.dateRangeStart) return false;
            if (filters.dateRangeEnd && a.timestamp > filters.dateRangeEnd) return false;
            return true;
        });

        const benchmark = demo.filter((a) => {
            if (!filters.benchmarkDateStart && !filters.benchmarkDateEnd) return false;
            if (filters.benchmarkDateStart && a.timestamp < filters.benchmarkDateStart) return false;
            if (filters.benchmarkDateEnd && a.timestamp > filters.benchmarkDateEnd) return false;
            return true;
        });

        // 3. Compute metrics
        const cur = metricsFor(current);
        const bench = metricsFor(benchmark);

        // 4. Strengths & gaps
        const compiled: CompetencyItem[] = Object.entries(cur.sectionAvgs).map(([idStr, score]) => {
            const id = Number(idStr);
            const sec = SECTIONS.find((s) => s.id === id);
            return {
                id,
                title: sec?.title || `Section ${id}`,
                score,
                growth: growth(score, bench.sectionAvgs[id] || 0),
            };
        });
        compiled.sort((a, b) => b.score - a.score);
        const strengths = compiled.slice(0, 3);
        const gaps = [...compiled].sort((a, b) => a.score - b.score).slice(0, 3);

        // 5. Department rollup
        const deptMap: Record<string, { count: number; sum: number }> = {};
        current.forEach((a) => {
            const emp = EMPLOYEES_LIST.find((e) => e["Associate ID"] === a.employeeId);
            const dept = emp?.Department || "Unknown";
            const r = calculateResults(a);
            if (!deptMap[dept]) deptMap[dept] = { count: 0, sum: 0 };
            deptMap[dept].count++;
            deptMap[dept].sum += r.competencyScore;
        });

        // Benchmark dept map for trend
        const benchDept: Record<string, { count: number; sum: number }> = {};
        benchmark.forEach((a) => {
            const emp = EMPLOYEES_LIST.find((e) => e["Associate ID"] === a.employeeId);
            const dept = emp?.Department || "Unknown";
            const r = calculateResults(a);
            if (!benchDept[dept]) benchDept[dept] = { count: 0, sum: 0 };
            benchDept[dept].count++;
            benchDept[dept].sum += r.competencyScore;
        });

        const departments: DepartmentRow[] = Object.entries(deptMap)
            .map(([name, d]) => {
                const curAvg = avg(d.sum, d.count);
                const bData = benchDept[name];
                const benchAvg = bData ? avg(bData.sum, bData.count) : 0;
                return { name, count: d.count, avgIndex: curAvg, trend: growth(curAvg, benchAvg) };
            })
            .sort((a, b) => b.count - a.count);

        return {
            totalAssessments: current.length,
            leadershipIndex: cur.leadership,
            leadershipGrowth: growth(cur.leadership, bench.leadership),
            performanceIndex: cur.performance,
            performanceGrowth: growth(cur.performance, bench.performance),
            hipoPercentage: cur.hipo,
            hipoGrowth: cur.hipo - bench.hipo, // absolute pp difference for rates
            strengths,
            gaps,
            departments,
        };
    }, [assessments, filters]);
};
