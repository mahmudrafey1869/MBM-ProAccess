/**
 * useAssessmentForm — Score Entry State Machine
 *
 * Manages the state for filling out an individual assessment form:
 * - Current section index (which dimension the user is on)
 * - Per-question scores for each section
 * - Section completeness checks
 * - Overall completeness check
 */

import { useState, useCallback, useMemo } from "react";
import { SECTIONS } from "../data/sections";

export function useAssessmentForm() {
    const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
    const [scores, setScores] = useState<Record<number, number[]>>({});

    /** The section currently being assessed */
    const currentSection = SECTIONS[currentSectionIndex];

    /** Update a single question's score within a section */
    const setScore = useCallback(
        (sectionId: number, questionIndex: number, value: number) => {
            setScores((prev) => {
                const sectionScores = [
                    ...(prev[sectionId] || new Array(SECTIONS.find((s) => s.id === sectionId)!.questions.length).fill(0)),
                ];
                sectionScores[questionIndex] = value;
                return { ...prev, [sectionId]: sectionScores };
            });
        },
        []
    );

    /** Check if a specific section is fully scored */
    const isSectionComplete = useCallback(
        (sectionId: number) => {
            const section = SECTIONS.find((s) => s.id === sectionId);
            if (!section) return false;
            const sectionScores = scores[sectionId];
            return (
                sectionScores &&
                sectionScores.length === section.questions.length &&
                sectionScores.every((val) => val > 0)
            );
        },
        [scores]
    );

    /** Check if ALL sections are complete */
    const isAllComplete = useMemo(
        () => SECTIONS.every((s) => isSectionComplete(s.id)),
        [isSectionComplete]
    );

    /** Is the current section fully scored? */
    const isCurrentSectionComplete = isSectionComplete(currentSection.id);

    /** Navigation */
    const goToNextSection = useCallback(() => {
        setCurrentSectionIndex((prev) => Math.min(prev + 1, SECTIONS.length - 1));
    }, []);

    const goToPreviousSection = useCallback(() => {
        setCurrentSectionIndex((prev) => Math.max(prev - 1, 0));
    }, []);

    /** Reset everything for a new assessment */
    const reset = useCallback(() => {
        setCurrentSectionIndex(0);
        setScores({});
    }, []);

    return {
        currentSection,
        currentSectionIndex,
        scores,
        setScore,
        isSectionComplete,
        isCurrentSectionComplete,
        isAllComplete,
        goToNextSection,
        goToPreviousSection,
        reset,
    };
}
