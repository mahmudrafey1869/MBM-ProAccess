/**
 * AssessmentFormPage — Individual Assessment Questionnaire
 *
 * Displays one assessment dimension at a time with Likert card scoring,
 * a live radar chart sidebar, and navigation between sections.
 */

import React from "react";
import type { View, Employee, AssessmentData } from "../types";
import { SECTIONS } from "../data/sections";
import { BackButton } from "../components/ui/BackButton";
import { LikertCards } from "../components/assessment/LikertCards";
import { RadarChart } from "../components/assessment/RadarChart";
import { calculateResults } from "../lib/scoring";
import { createFilledAssessment } from "../lib/devTools";

interface Props {
    assessor: Employee | null;
    targetEmployee: Employee | null;
    form: {
        currentSection: (typeof SECTIONS)[number];
        currentSectionIndex: number;
        scores: Record<number, number[]>;
        setScore: (sectionId: number, questionIndex: number, value: number) => void;
        isCurrentSectionComplete: boolean;
        isAllComplete: boolean;
        goToNextSection: () => void;
        goToPreviousSection: () => void;
    };
    onSave: (data: AssessmentData) => void;
    onNavigate: (view: View) => void;
    setActiveResultId: (id: string) => void;
}

export const AssessmentFormPage: React.FC<Props> = ({
    assessor,
    targetEmployee,
    form,
    onSave,
    onNavigate,
    setActiveResultId,
}) => {
    const { currentSection, currentSectionIndex, scores, setScore, isCurrentSectionComplete, isAllComplete, goToNextSection, goToPreviousSection } = form;
    const { competencyScore, performanceScore, potentialScore, radarData } = calculateResults({ scores });

    const handleFinalize = () => {
        if (!assessor || !targetEmployee) return;
        const assessment: AssessmentData = {
            id: crypto.randomUUID(),
            assessorId: assessor["Associate ID"],
            assessorName: assessor.Name,
            employeeId: targetEmployee["Associate ID"],
            employeeName: targetEmployee.Name,
            scores,
            timestamp: Date.now(),
            type: "individual",
        };
        setActiveResultId(assessment.id);
        onSave(assessment);
        onNavigate("individual-results");
    };

    const handleDevFill = () => {
        if (!assessor || !targetEmployee) {
            alert("Please select assessor and candidate first!");
            return;
        }
        const filled = createFilledAssessment(assessor, targetEmployee);
        setActiveResultId(filled.id);
        onSave(filled);
        onNavigate("individual-results");
    };

    return (
        <div className="max-w-[1600px] mx-auto py-8 px-8 animate-in fade-in">
            <BackButton targetView="individual-setup" onNavigate={onNavigate} />

            {/* DEV BACKDOOR */}
            <button
                onClick={handleDevFill}
                className="fixed bottom-8 right-8 z-[100] bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-black px-6 py-4 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
            >
                <span className="text-xl">🧪</span>
                <span className="text-xs uppercase tracking-widest">Dev: Auto-Fill</span>
            </button>

            {/* Assessee Info Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center gap-6 mb-8">
                <div className="flex items-center gap-4 border-r border-slate-100 dark:border-slate-800 pr-6">
                    <div className="size-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                        {targetEmployee?.Name.charAt(0)}
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Assessee Name</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{targetEmployee?.Name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 border-r border-slate-100 dark:border-slate-800 pr-6">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Department</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{targetEmployee?.Department}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Designation</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{targetEmployee?.Designation}</p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start relative">
                {/* Main Content */}
                <div className="w-full lg:w-2/3 space-y-8">
                    <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-10 shadow-sm min-h-[600px] flex flex-col">
                        <div className="mb-10">
                            <span className="inline-flex items-center px-3 py-1 rounded-md bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-4">
                                Dimension {currentSectionIndex + 1 < 10 ? `0${currentSectionIndex + 1}` : currentSectionIndex + 1}
                            </span>
                            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{currentSection.title}</h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-2xl text-lg leading-relaxed">{currentSection.description}</p>
                        </div>

                        <div className="space-y-12 flex-grow">
                            {currentSection.questions.map((question, questionIndex) => {
                                const currentScore = scores[currentSection.id]?.[questionIndex] || 0;
                                return (
                                    <div key={questionIndex} className="space-y-6">
                                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">{questionIndex + 1}. {question}</h3>
                                        <LikertCards
                                            name={`q-${currentSection.id}-${questionIndex}`}
                                            value={currentScore}
                                            onChange={(val) => setScore(currentSection.id, questionIndex, val)}
                                            examples={currentSection.examples[questionIndex]}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        {/* Navigation */}
                        <div className="flex items-center justify-between mt-16 pt-8 border-t border-slate-50 dark:border-slate-800/50">
                            <button
                                onClick={goToPreviousSection}
                                disabled={currentSectionIndex === 0}
                                className={`flex items-center gap-2 px-8 py-4 font-bold text-sm border-2 rounded-2xl transition-all ${currentSectionIndex === 0 ? "border-slate-100 text-slate-300 cursor-not-allowed" : "border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-900"}`}
                            >
                                <span className="text-lg">←</span> Previous Criteria
                            </button>

                            <div className="flex items-center gap-6">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest hidden xl:block">
                                    {currentSection.title} • {currentSectionIndex + 1}/{SECTIONS.length}
                                </p>
                                {currentSectionIndex < SECTIONS.length - 1 ? (
                                    <button
                                        disabled={!isCurrentSectionComplete}
                                        onClick={goToNextSection}
                                        className={`px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl flex items-center gap-3 ${isCurrentSectionComplete ? "bg-indigo-600 text-white shadow-indigo-200/50 hover:bg-indigo-700 hover:-translate-y-0.5" : "bg-slate-100 text-slate-300 cursor-not-allowed"}`}
                                    >
                                        Next Section <span className="text-lg">→</span>
                                    </button>
                                ) : (
                                    <button
                                        disabled={!isAllComplete}
                                        onClick={handleFinalize}
                                        className={`px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl ${isAllComplete ? "bg-slate-900 text-white shadow-slate-200/50 hover:bg-indigo-600 hover:-translate-y-0.5" : "bg-slate-100 text-slate-300 cursor-not-allowed"}`}
                                    >
                                        Finalize Report
                                    </button>
                                )}
                            </div>
                        </div>
                    </section>
                </div>

                {/* Sidebar */}
                <aside className="w-full lg:w-1/3 static lg:sticky lg:top-28 space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm text-center">
                        <div className="mb-8">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Live Profile</h4>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">Competency Visualization</p>
                        </div>
                        <div className="flex justify-center mb-8 relative">
                            <div className="absolute inset-0 bg-indigo-500/5 blur-[40px] rounded-full pointer-events-none"></div>
                            <RadarChart data={radarData} width={320} height={320} />
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Core Competency</span>
                                <span className="text-xl font-black text-indigo-600">{competencyScore}%</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    <span className="block text-[9px] font-black text-slate-400 uppercase mb-1">Performance</span>
                                    <span className="text-lg font-black text-slate-700 dark:text-slate-200">{performanceScore}%</span>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-indigo-600 flex flex-col justify-between">
                                    <span className="block text-[9px] font-black text-slate-400 uppercase mb-1">Potential</span>
                                    <span className="text-lg font-black text-indigo-600">{potentialScore}%</span>
                                </div>
                            </div>
                            <div className="w-full text-center mt-2">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${isAllComplete ? "text-emerald-500" : "text-amber-500"}`}>
                                    {isAllComplete ? "✓ Ready to Finalize" : "In Progress"}
                                </span>
                            </div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-800">
                            <p className="text-[10px] text-slate-400 leading-relaxed italic font-medium">
                                "Profile updates in real-time as you refine the executive assessment markers."
                            </p>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};
