/**
 * MBM ProAssess — Pure Scoring Logic
 *
 * Zero React imports. Fully testable in isolation.
 * Converts raw score maps into percentages and radar chart data.
 */

import { SECTIONS } from "../data/sections";
import type { AssessmentData, ScoringResult, RadarDataPoint } from "../types";

// ─── Calculate Aggregate Results ─────────────────────────────────────────────

/**
 * Takes a (potentially partial) assessment's scores and returns:
 * - percentage: overall score as a 0–100 percentage
 * - totalScore: sum of all raw scores
 * - radarData: per-section average for the spider chart
 */
export function calculateResults(
    data: Partial<AssessmentData>
): ScoringResult {
    let compTotal = 0, compMax = 0;
    let perfTotal = 0, perfMax = 0;
    let potTotal = 0, potMax = 0;

    const radarData: RadarDataPoint[] = [];

    SECTIONS.forEach((section) => {
        const scores = data.scores?.[section.id] || [];
        const safeScores = Array.isArray(scores) ? scores : [];
        const sum = safeScores.reduce((a, b) => a + b, 0);
        const max = section.questions.length * 5; // Max possible = 5 per question

        if (section.category === "competency") {
            compTotal += sum;
            compMax += max;
            const avg = safeScores.length > 0 ? sum / safeScores.length : 0;
            radarData.push({ axis: section.title, value: avg, id: section.id });
        } else if (section.category === "performance") {
            perfTotal += sum;
            perfMax += max;
        } else if (section.category === "potential") {
            potTotal += sum;
            potMax += max;
        }
    });

    const competencyScore = compMax > 0 ? Math.round((compTotal / compMax) * 100) : 0;
    const performanceScore = perfMax > 0 ? Math.round((perfTotal / perfMax) * 100) : 0;
    const potentialScore = potMax > 0 ? Math.round((potTotal / potMax) * 100) : 0;

    return {
        competencyScore,
        performanceScore,
        potentialScore,
        isHiPo: potentialScore > 90,
        totalScore: compTotal + perfTotal + potTotal,
        radarData,
    };
}

// ─── Comparative Rank → Score Conversion ─────────────────────────────────────

/**
 * Converts a rank position (1-based) within a group of `totalCandidates`
 * into a 1–5 score, linearly distributed.
 *
 * Rank 1 → 5.0, Last rank → 1.0
 */
export function getScoreForRank(rank: number, totalCandidates: number): number {
    if (totalCandidates <= 1) return 5;
    return 5 - ((rank - 1) * (4 / (totalCandidates - 1)));
}
