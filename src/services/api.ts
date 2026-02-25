/**
 * MBM ProAssess — API Service Layer
 *
 * Every network call the app makes goes through this file.
 * - Centralizes error handling (no more scattered try/catch).
 * - Every function is typed — no raw `any` responses.
 * - If the backend is unreachable, callers get a proper Error, not a SyntaxError.
 */

import type { AssessmentData, ComparativeAssessmentData } from "../types";

// ─── Generic Fetch Wrapper ───────────────────────────────────────────────────

async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    if (!response.ok) {
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
    }

    return response.json();
}

// ─── Public API Object ───────────────────────────────────────────────────────

export const api = {
    /** Fetch all individual assessments, newest first. */
    fetchAssessments: (): Promise<AssessmentData[]> =>
        request<AssessmentData[]>("/api/assessments"),

    /** Save a new individual assessment. */
    saveAssessment: (data: AssessmentData): Promise<{ message: string }> =>
        request("/api/assessments", {
            method: "POST",
            body: JSON.stringify(data),
        }),

    /** Fetch all comparative assessments, newest first. */
    fetchComparatives: (): Promise<ComparativeAssessmentData[]> =>
        request<ComparativeAssessmentData[]>("/api/comparative"),

    /** Save a new comparative assessment. */
    saveComparative: (
        data: ComparativeAssessmentData
    ): Promise<{ message: string }> =>
        request("/api/comparative", {
            method: "POST",
            body: JSON.stringify(data),
        }),
};
