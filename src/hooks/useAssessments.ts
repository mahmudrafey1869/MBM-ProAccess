/**
 * useAssessments — Individual Assessment State Management
 *
 * Handles fetching, saving, and listing individual assessments.
 * Provides loading and error state for the UI.
 */

import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";
import type { AssessmentData } from "../types";

export function useAssessments() {
    const [assessments, setAssessments] = useState<AssessmentData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch on mount
    useEffect(() => {
        api
            .fetchAssessments()
            .then((data) => setAssessments(Array.isArray(data) ? data : []))
            .catch((err) => {
                console.error("Failed to fetch assessments:", err);
                setError(err.message || "Failed to load assessments");
                setAssessments([]);
            })
            .finally(() => setIsLoading(false));
    }, []);

    // Save with optimistic update
    const save = useCallback(async (data: AssessmentData) => {
        setAssessments((prev) => [data, ...prev]);
        try {
            await api.saveAssessment(data);
        } catch (err) {
            console.error("Error saving assessment:", err);
            // Note: optimistic update stays — the assessment is still in local state
        }
    }, []);

    return { assessments, isLoading, error, save };
}
