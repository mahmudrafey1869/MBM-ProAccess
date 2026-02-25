/**
 * MBM ProAssess — Core Type Definitions
 *
 * Every data structure the app uses is defined here.
 * Import everything from '@/src/types' to keep a single source of truth.
 */

// ─── Employee (from employees.json) ──────────────────────────────────────────

export interface Employee {
    "Associate ID": string;
    Name: string;
    Designation: string;
    Department: string;
    Unit: string;
}

// ─── Assessment Section (questionnaire dimension) ────────────────────────────

export interface Section {
    id: number;
    title: string;
    description: string;
    category: "competency" | "performance" | "potential";
    questions: string[];
    /** examples[questionIndex][scoreIndex] — behavior anchors per question per Likert level */
    examples: string[][];
}

// ─── Individual Assessment ───────────────────────────────────────────────────

export interface AssessmentData {
    id: string;
    assessorId: string;
    assessorName: string;
    employeeId: string;
    employeeName: string;
    /** sectionId → array of scores (one per question in that section) */
    scores: Record<number, number[]>;
    timestamp: number;
    type: "individual";
}

// ─── Comparative Assessment ──────────────────────────────────────────────────

export interface ComparativeAssessmentData {
    id: string;
    assessorId: string;
    assessorName: string;
    employees: { id: string; name: string }[];
    /** sectionId → ordered array of employee IDs (first = best) */
    rankings: Record<number, string[]>;
    timestamp: number;
}

// ─── Archetype (result of calculateArchetype) ────────────────────────────────

export interface Archetype {
    id: number;
    name: string;
    tagline: string;
    requiredSectionIds: number[];
    feedback: string;
    developmentPath: string;
}

// ─── Radar Chart Data Point ──────────────────────────────────────────────────

export interface RadarDataPoint {
    axis: string;
    value: number;
    id?: number;
}

// ─── Scoring Results ─────────────────────────────────────────────────────────

export interface ScoringResult {
    competencyScore: number;
    performanceScore: number;
    potentialScore: number;
    isHiPo: boolean;
    totalScore: number;
    radarData: RadarDataPoint[];
}

// ─── Application View (used for client-side routing) ─────────────────────────

export type View =
    | "home"
    | "dashboard"
    | "individual-setup"
    | "manual"
    | "individual-form"
    | "individual-results"
    | "history"
    | "comparative-setup"
    | "comparative-drag"
    | "comparative-results";
