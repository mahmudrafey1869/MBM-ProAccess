
export interface Employee {
  "Associate ID": string;
  "Name": string;
  "Designation": string;
  "Department": string;
  "Unit": string;
}

export interface Section {
  id: number;
  title: string;
  description: string;
  questions: string[];
  examples?: string[][]; // examples[questionIndex][scoreIndex]
}

export interface AssessmentData {
  id: string;
  assessorId: string;
  assessorName: string;
  employeeId: string;
  employeeName: string;
  scores: Record<number, number[]>; // sectionId -> scores for questions
  timestamp: number;
  type: 'individual' | 'comparative';
}

export interface ComparativeAssessmentData {
  id: string;
  assessorId: string;
  assessorName: string;
  employees: { id: string, name: string }[];
  rankings: Record<number, string[]>; // sectionId -> array of employee IDs in order (top is best)
  timestamp: number;
}
