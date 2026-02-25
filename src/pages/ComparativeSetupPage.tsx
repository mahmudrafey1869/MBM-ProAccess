/**
 * ComparativeSetupPage — Select assessor and multiple candidates
 */

import React from "react";
import type { View, Employee } from "../types";
import { BackButton } from "../components/ui/BackButton";
import { EmployeeSearch } from "../components/assessment/EmployeeSearch";

interface Props {
    assessor: Employee | null;
    targetEmployees: Employee[];
    onAssessorSelect: (e: Employee) => void;
    onAddEmployee: (e: Employee) => void;
    onRemoveEmployee: (id: string) => void;
    onNavigate: (view: View) => void;
}

export const ComparativeSetupPage: React.FC<Props> = ({
    assessor,
    targetEmployees,
    onAssessorSelect,
    onAddEmployee,
    onRemoveEmployee,
    onNavigate,
}) => (
    <div className="max-w-2xl mx-auto py-12 px-4">
        <BackButton targetView="home" onNavigate={onNavigate} />
        <div className="bg-white p-12 rounded-[3rem] shadow-xl border border-slate-100">
            <h2 className="text-3xl font-black text-slate-900 mb-2">Group Setup</h2>
            <div className="space-y-8 mt-10">
                <EmployeeSearch label="Lead Assessor" onSelect={onAssessorSelect} />
                <div className="border-t border-slate-100 pt-8">
                    <EmployeeSearch
                        label="Candidate Selection (2-10)"
                        placeholder="Add candidates..."
                        excludeIds={targetEmployees.map((e) => e["Associate ID"])}
                        onSelect={(e) => onAddEmployee(e)}
                    />
                </div>
                <div className="space-y-3">
                    {targetEmployees.map((e) => (
                        <div key={e["Associate ID"]} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group">
                            <div className="font-black text-slate-900 text-sm">{e.Name}</div>
                            <button onClick={() => onRemoveEmployee(e["Associate ID"])} className="text-slate-300 hover:text-red-500 transition-colors px-3 text-lg">✕</button>
                        </div>
                    ))}
                </div>
                {assessor && targetEmployees.length >= 2 && (
                    <button onClick={() => onNavigate("comparative-drag")} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl">
                        Start Relative Ranking
                    </button>
                )}
            </div>
        </div>
    </div>
);
