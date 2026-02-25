/**
 * useComparatives — Comparative Assessment State Management
 *
 * Handles fetching, saving, and listing comparative assessments.
 */

import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";
import type { ComparativeAssessmentData } from "../types";

export function useComparatives() {
    const [comparatives, setComparatives] = useState<ComparativeAssessmentData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api
            .fetchComparatives()
            .then((data) => setComparatives(Array.isArray(data) ? data : []))
            .catch((err) => {
                console.error("Failed to fetch comparatives:", err);
                setError(err.message || "Failed to load comparatives");
                setComparatives([]);
            })
            .finally(() => setIsLoading(false));
    }, []);

    const save = useCallback(async (data: ComparativeAssessmentData) => {
        setComparatives((prev) => [data, ...prev]);
        try {
            await api.saveComparative(data);
        } catch (err) {
            console.error("Error saving comparative:", err);
        }
    }, []);

    return { comparatives, isLoading, error, save };
}
