/**
 * GradingManualPage — Assessor's Grading Reference
 */

import React from "react";
import type { View } from "../types";
import { BackButton } from "../components/ui/BackButton";
import { LIKERT_SCALE } from "../data/sections";

interface Props {
    onNavigate: (view: View) => void;
}

export const GradingManualPage: React.FC<Props> = ({ onNavigate }) => (
    <div className="max-w-4xl mx-auto px-4 py-16">
        <BackButton targetView="individual-setup" onNavigate={onNavigate} />
        <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border border-slate-100">
            <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">Assessor's Grading Manual</h2>
            <div className="prose prose-slate max-w-none mb-12">
                <p className="text-lg text-slate-600 mb-6">This manual uses a 5-point Likert scale for all evaluations. While qualitative labels are used to describe behavior, each point carries an assigned numerical score from 1 to 5.</p>
                <div className="grid grid-cols-5 gap-4 mb-8">
                    {LIKERT_SCALE.map((item) => (
                        <div key={item.value} className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 hover:border-indigo-200 transition-colors">
                            <div className="text-2xl font-black text-indigo-600 mb-1">{item.value}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</div>
                        </div>
                    ))}
                </div>
                <p className="text-slate-600 leading-relaxed mb-4">Please evaluate the individual based on observed evidence. Use the detailed examples provided in each section to ensure scoring consistency across all candidates.</p>
            </div>
            <button
                onClick={() => onNavigate("individual-form")}
                className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-200/50"
            >
                I have read and understood - Begin Assessment
            </button>
        </div>
    </div>
);
