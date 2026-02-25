/**
 * App.tsx — Application Shell & Router
 *
 * This is the top-level component. Its ONLY responsibilities are:
 * 1. Hold the current "view" (which page is shown)
 * 2. Hold session-level state (assessor, target employee)
 * 3. Render the correct page component
 *
 * All data fetching, business logic, and complex state lives in hooks and pages.
 */

import React, { useState, useCallback } from "react";
import type { View, Employee } from "../types";

import { ErrorBoundary } from "./ErrorBoundary";
import { Navbar } from "../components/layout/Navbar";

// ─── Hooks ────────────────────────────────────────────────────────────────────
import { useAssessments } from "../hooks/useAssessments";
import { useComparatives } from "../hooks/useComparatives";
import { useAssessmentForm } from "../hooks/useAssessmentForm";

// ─── Pages (lazy-loaded would be ideal, but keeping it simple for now) ───────
import { HomePage } from "../pages/HomePage";
import { IndividualSetupPage } from "../pages/IndividualSetupPage";
import { GradingManualPage } from "../pages/GradingManualPage";
import { AssessmentFormPage } from "../pages/AssessmentFormPage";
import { IndividualReportPage } from "../pages/IndividualReportPage";
import { HistoryPage } from "../pages/HistoryPage";
import { ComparativeSetupPage } from "../pages/ComparativeSetupPage";
import { ComparativeDragPage } from "../pages/ComparativeDragPage";
import { ComparativeReportPage } from "../pages/ComparativeReportPage";
import { DashboardPage } from "../pages/DashboardPage";

export default function App() {
    // ─── Global Navigation ────────────────────────────────────────────────────
    const [view, setView] = useState<View>("home");

    // ─── Session State (who is assessing whom) ─────────────────────────────────
    const [assessor, setAssessor] = useState<Employee | null>(null);
    const [targetEmployee, setTargetEmployee] = useState<Employee | null>(null);
    const [targetEmployees, setTargetEmployees] = useState<Employee[]>([]);
    const [activeResultId, setActiveResultId] = useState<string | null>(null);

    // ─── Data Hooks ────────────────────────────────────────────────────────────
    const { assessments, save: saveAssessment } = useAssessments();
    const { comparatives, save: saveComparative } = useComparatives();
    const assessmentForm = useAssessmentForm();

    // ─── Navigation Helper ─────────────────────────────────────────────────────
    const navigate = useCallback((target: View) => setView(target), []);

    const resetApp = useCallback(() => {
        setAssessor(null);
        setTargetEmployee(null);
        setTargetEmployees([]);
        assessmentForm.reset();
        setActiveResultId(null);
        setView("home");
    }, [assessmentForm]);

    // ─── View Router ───────────────────────────────────────────────────────────
    const renderPage = () => {
        switch (view) {
            case "home":
                return (
                    <HomePage
                        assessments={assessments}
                        onNavigate={navigate}
                    />
                );

            case "dashboard":
                return (
                    <DashboardPage
                        assessments={assessments}
                        onNavigate={navigate}
                    />
                );

            case "individual-setup":
                return (
                    <IndividualSetupPage
                        assessor={assessor}
                        targetEmployee={targetEmployee}
                        onAssessorSelect={setAssessor}
                        onTargetSelect={setTargetEmployee}
                        onNavigate={navigate}
                    />
                );

            case "manual":
                return <GradingManualPage onNavigate={navigate} />;

            case "individual-form":
                return (
                    <AssessmentFormPage
                        assessor={assessor}
                        targetEmployee={targetEmployee}
                        form={assessmentForm}
                        onSave={saveAssessment}
                        onNavigate={navigate}
                        setActiveResultId={setActiveResultId}
                    />
                );

            case "individual-results":
                return (
                    <IndividualReportPage
                        assessments={assessments}
                        activeResultId={activeResultId}
                        onNavigate={navigate}
                        onReset={resetApp}
                    />
                );

            case "history":
                return (
                    <HistoryPage
                        assessments={assessments}
                        comparatives={comparatives}
                        onNavigate={navigate}
                        setActiveResultId={setActiveResultId}
                    />
                );

            case "comparative-setup":
                return (
                    <ComparativeSetupPage
                        assessor={assessor}
                        targetEmployees={targetEmployees}
                        onAssessorSelect={setAssessor}
                        onAddEmployee={(e: Employee) => setTargetEmployees((prev) => [...prev, e])}
                        onRemoveEmployee={(id: string) =>
                            setTargetEmployees((prev) =>
                                prev.filter((e) => e["Associate ID"] !== id)
                            )
                        }
                        onNavigate={navigate}
                    />
                );

            case "comparative-drag":
                return (
                    <ComparativeDragPage
                        assessor={assessor}
                        targetEmployees={targetEmployees}
                        onSave={saveComparative}
                        onNavigate={navigate}
                        setActiveResultId={setActiveResultId}
                    />
                );

            case "comparative-results":
                return (
                    <ComparativeReportPage
                        comparatives={comparatives}
                        targetEmployees={targetEmployees}
                        activeResultId={activeResultId}
                        onNavigate={navigate}
                        onReset={resetApp}
                    />
                );

            default:
                return (
                    <HomePage
                        assessments={assessments}
                        onNavigate={navigate}
                    />
                );
        }
    };

    const isDashboard = view === "dashboard";

    return (
        <ErrorBoundary>
            <div className={`min-h-screen font-sans text-slate-900 ${isDashboard ? '' : 'bg-slate-50/30'}`}>
                {!isDashboard && (
                    <Navbar
                        currentView={view}
                        currentSectionIndex={assessmentForm.currentSectionIndex}
                        onNavigate={navigate}
                    />
                )}
                <main className={isDashboard ? '' : 'pb-32'}>{renderPage()}</main>
            </div>
        </ErrorBoundary>
    );
}
