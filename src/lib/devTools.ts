/**
 * MBM ProAssess — Dev Tools
 *
 * Helper utilities for development and testing.
 * These should NOT be included in production builds.
 */

import { SECTIONS } from "../data/sections";
import type { AssessmentData, Employee } from "../types";

/**
 * Generates a complete assessment with random high scores (4–5)
 * for all sections and questions. Used to quickly fill the form
 * for testing the report page.
 */
export function createFilledAssessment(
    assessor: Employee,
    targetEmployee: Employee
): AssessmentData {
    const scores: Record<number, number[]> = {};

    SECTIONS.forEach((section) => {
        scores[section.id] = section.questions.map(
            () => 4 + Math.round(Math.random()) // random 4 or 5
        );
    });

    return {
        id: crypto.randomUUID(),
        assessorId: assessor["Associate ID"],
        assessorName: assessor.Name,
        employeeId: targetEmployee["Associate ID"],
        employeeName: targetEmployee.Name,
        scores,
        timestamp: Date.now(),
        type: "individual",
    };
}
