/**
 * ComparativeDragPage — Drag-to-rank employees per dimension
 */

import React, { useState } from "react";
import type { View, Employee, ComparativeAssessmentData } from "../types";
import { SECTIONS } from "../data/sections";
import { BackButton } from "../components/ui/BackButton";

interface Props {
    assessor: Employee | null;
    targetEmployees: Employee[];
    onSave: (data: ComparativeAssessmentData) => void;
    onNavigate: (view: View) => void;
    setActiveResultId: (id: string) => void;
}

export const ComparativeDragPage: React.FC<Props> = ({
    assessor,
    targetEmployees,
    onSave,
    onNavigate,
    setActiveResultId,
}) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [rankings, setRankings] = useState<Record<number, string[]>>({});

    const currentSection = SECTIONS[currentStep];
    const sectionEmployees = rankings[currentSection.id]
        ? rankings[currentSection.id].map((id) => targetEmployees.find((e) => e["Associate ID"] === id)!)
        : targetEmployees;

    const handleMove = (index: number, direction: "up" | "down") => {
        const newOrder = [...sectionEmployees];
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= newOrder.length) return;
        [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
        setRankings((prev) => ({ ...prev, [currentSection.id]: newOrder.map((e) => e["Associate ID"]) }));
    };

    const nextStep = () => {
        if (!rankings[currentSection.id]) {
            setRankings((prev) => ({ ...prev, [currentSection.id]: sectionEmployees.map((e) => e["Associate ID"]) }));
        }
        if (currentStep < SECTIONS.length - 1) {
            setCurrentStep((prev) => prev + 1);
        } else {
            // Finalize
            if (!assessor) return;
            const assessment: ComparativeAssessmentData = {
                id: crypto.randomUUID(),
                assessorId: assessor["Associate ID"],
                assessorName: assessor.Name,
                employees: targetEmployees.map((e) => ({ id: e["Associate ID"], name: e.Name })),
                rankings,
                timestamp: Date.now(),
            };
            setActiveResultId(assessment.id);
            onSave(assessment);
            onNavigate("comparative-results");
        }
    };

    return (
        <div className="max-w-xl mx-auto py-12 px-4 animate-in fade-in">
            <BackButton targetView="comparative-setup" onNavigate={onNavigate} />
            <header className="text-center mb-12">
                <div className="inline-block px-5 py-2 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-4">
                    Dimension {currentStep + 1} / 10
                </div>
                <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">{currentSection.title}</h2>
                <p className="text-slate-400 text-sm italic">Drag candidates to rank relative performance.</p>
            </header>

            <div className="space-y-4 mb-16">
                {sectionEmployees.map((employee, index) => (
                    <div key={employee["Associate ID"]} className="flex items-center bg-white p-6 rounded-[2rem] shadow-sm border-2 border-slate-50 group hover:border-indigo-400 transition-all cursor-default">
                        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black mr-6 text-sm shadow-lg">#{index + 1}</div>
                        <div className="flex-grow font-black text-slate-900 text-lg leading-none">{employee.Name}</div>
                        <div className="flex items-center gap-2">
                            <button disabled={index === 0} onClick={() => handleMove(index, "up")} className="p-3 hover:bg-slate-50 rounded-2xl disabled:opacity-0 text-slate-300 hover:text-indigo-600 transition-all">▲</button>
                            <button disabled={index === sectionEmployees.length - 1} onClick={() => handleMove(index, "down")} className="p-3 hover:bg-slate-50 rounded-2xl disabled:opacity-0 text-slate-300 hover:text-indigo-600 transition-all">▼</button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-xl border-t border-slate-200 p-8 z-50">
                <div className="max-w-xl mx-auto flex gap-4">
                    {currentStep > 0 && (
                        <button onClick={() => setCurrentStep((prev) => prev - 1)} className="flex-1 bg-white text-slate-600 py-5 rounded-2xl font-black text-xs uppercase border-2 border-slate-100">Back</button>
                    )}
                    <button onClick={nextStep} className="flex-[2] bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase hover:bg-indigo-600 shadow-2xl transition-all">
                        {currentStep === SECTIONS.length - 1 ? "Finalize Comparison" : "Confirm & Proceed"}
                    </button>
                </div>
            </div>
        </div>
    );
};
