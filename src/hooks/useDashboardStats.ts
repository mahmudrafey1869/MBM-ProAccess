/**
 * useDashboardStats — Derived Dashboard Metrics
 *
 * Computes stats from the assessments list using useMemo.
 * These are read-only derived values, not independent state.
 */

import { useMemo } from "react";
import { EMPLOYEES_LIST } from "../data/sections";
import { calculateResults } from "../lib/scoring";
import type { AssessmentData } from "../types";

interface DashboardStats {
    completedThisMonth: number;
    pendingReviews: number;
    avgScore: string;
    departmentsCovered: number;
}

const MONTHLY_TARGET = 12; // configurable target

export function useDashboardStats(assessments: AssessmentData[]): DashboardStats {
    return useMemo(() => {
        const now = new Date();
        const firstDayOfMonth = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        ).getTime();

        const completedThisMonth = assessments.filter(
            (a) => a.timestamp >= firstDayOfMonth
        ).length;

        // Average Performance Score
        const totalPercentage = assessments.reduce((acc, assessment) => {
            const { competencyScore } = calculateResults(assessment);
            return acc + competencyScore;
        }, 0);
        const avgScore =
            assessments.length > 0
                ? (totalPercentage / assessments.length).toFixed(1)
                : "0";

        // Departments Covered
        const assessedEmployeeIds = new Set(assessments.map((a) => a.employeeId));
        const coveredDepts = new Set<string>();
        EMPLOYEES_LIST.forEach((employee) => {
            if (assessedEmployeeIds.has(employee["Associate ID"])) {
                coveredDepts.add(employee.Department);
            }
        });

        return {
            completedThisMonth,
            pendingReviews: Math.max(0, MONTHLY_TARGET - completedThisMonth),
            avgScore,
            departmentsCovered: coveredDepts.size,
        };
    }, [assessments]);
}
