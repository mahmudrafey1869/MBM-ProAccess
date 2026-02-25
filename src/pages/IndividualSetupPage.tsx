/**
 * IndividualSetupPage — Select Assessor & Candidate
 */

import React from "react";
import type { View, Employee } from "../types";
import { BackButton } from "../components/ui/BackButton";
import { EmployeeSearch } from "../components/assessment/EmployeeSearch";

interface Props {
    assessor: Employee | null;
    targetEmployee: Employee | null;
    onAssessorSelect: (e: Employee) => void;
    onTargetSelect: (e: Employee) => void;
    onNavigate: (view: View) => void;
}

export const IndividualSetupPage: React.FC<Props> = ({
    assessor,
    targetEmployee,
    onAssessorSelect,
    onTargetSelect,
    onNavigate,
}) => (
    <div className="max-w-4xl mx-auto px-4 py-16">
        <BackButton targetView="home" onNavigate={onNavigate} />
        <div className="grid gap-8">
            <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
                <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Assessor</div>
                <h3 className="text-2xl font-black text-slate-900 mb-6">Who are you?</h3>
                <EmployeeSearch label="" onSelect={onAssessorSelect} placeholder="Search your name..." />
                {assessor && (
                    <div className="mt-6 p-6 bg-slate-50 rounded-2xl border border-indigo-100 animate-in fade-in slide-in-from-top-2">
                        <div className="font-black text-slate-900">{assessor.Name}</div>
                        <div className="text-sm text-slate-500">{assessor.Designation} • {assessor.Department}</div>
                    </div>
                )}
            </div>

            {assessor && (
                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Candidate</div>
                    <h3 className="text-2xl font-black text-slate-900 mb-6">Who are you assessing?</h3>
                    <EmployeeSearch label="" onSelect={onTargetSelect} placeholder="Search candidate name..." />
                    {targetEmployee && (
                        <div className="mt-6 p-6 bg-slate-50 rounded-2xl border border-indigo-100 animate-in fade-in slide-in-from-top-2">
                            <div className="font-black text-slate-900">{targetEmployee.Name}</div>
                            <div className="text-sm text-slate-500">{targetEmployee.Designation} • {targetEmployee.Department}</div>
                        </div>
                    )}
                </div>
            )}

            {assessor && targetEmployee && (
                <button
                    onClick={() => onNavigate("manual")}
                    className="py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-widest hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-200/50 animate-in fade-in slide-in-from-top-6 duration-700"
                >
                    Review Grading Manual
                </button>
            )}
        </div>
    </div>
);
