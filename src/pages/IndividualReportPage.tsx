/**
 * IndividualReportPage — Gamified Archetype Reveal & Results
 */

import React from "react";
import type { View, AssessmentData } from "../types";
import { RadarChart } from "../components/assessment/RadarChart";
import { calculateResults } from "../lib/scoring";
import { calculateArchetype } from "../lib/archetypes";

interface Props {
    assessments: AssessmentData[];
    activeResultId: string | null;
    onNavigate: (view: View) => void;
    onReset: () => void;
}

export const IndividualReportPage: React.FC<Props> = ({
    assessments,
    activeResultId,
    onNavigate,
    onReset,
}) => {
    const assessment = assessments.find((a) => a.id === activeResultId) || assessments[0];

    if (!assessment) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
                <div className="text-center animate-pulse">
                    <h2 className="text-2xl font-black mb-4 uppercase tracking-widest">Generating Your Report...</h2>
                    <p className="text-slate-400">Syncing assessment data across systems.</p>
                </div>
            </div>
        );
    }

    const { competencyScore, performanceScore, potentialScore, isHiPo, radarData } = calculateResults({ scores: assessment.scores });
    const archetype = calculateArchetype(assessment.scores);

    if (!archetype) return null;

    return (
        <div className="min-h-screen bg-slate-900 text-white animate-in fade-in relative">
            {/* Navigation */}
            <div className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center relative z-10 print:hidden">
                <button
                    onClick={() => onNavigate("home")}
                    className="flex items-center gap-2 text-indigo-400 hover:text-white transition-colors uppercase tracking-widest text-xs font-bold px-6 py-3 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/5"
                >
                    <span>←</span> Return Home
                </button>
                <div className="flex gap-4">
                    <button
                        onClick={() => window.print()}
                        className="px-8 py-3 rounded-full bg-white text-slate-900 font-bold uppercase tracking-widest text-xs shadow-xl shadow-white/10 hover:scale-105 active:scale-95 transition-all"
                    >
                        Download Full Report
                    </button>
                    <button
                        onClick={onReset}
                        className="px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-widest text-xs shadow-xl transition-all"
                    >
                        New Assessment
                    </button>
                </div>
            </div>

            {/* Split-Screen Layout */}
            <div className="max-w-7xl mx-auto px-6 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 relative z-10 mt-6 lg:min-h-[75vh] items-center">
                {/* Left Column: Archetype Identity */}
                <div className="space-y-8 animate-in slide-in-from-left-8 duration-700 ease-out">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-200">
                            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                            <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-black">Identity Confirmed</span>
                        </div>
                        {isHiPo && (
                            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                                <span className="material-symbols-outlined text-sm">stars</span>
                                <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-black">High Potential Leader</span>
                            </div>
                        )}
                    </div>
                    <div>
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-indigo-300 drop-shadow-sm pb-2">
                            {archetype.name}
                        </h1>
                        <p className="text-xl sm:text-2xl text-indigo-300 mt-6 font-medium italic border-l-4 border-indigo-500 pl-6 py-2 leading-relaxed">
                            "{archetype.tagline}"
                        </p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-8">
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-center">
                            <h4 className="text-[9px] uppercase font-black tracking-widest text-slate-400 mb-2">Competency Index</h4>
                            <div className="text-3xl font-black text-indigo-400">{competencyScore}%</div>
                        </div>
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-center">
                            <h4 className="text-[9px] uppercase font-black tracking-widest text-slate-400 mb-2">Performance Rating</h4>
                            <div className="text-3xl font-black text-emerald-400">{performanceScore}%</div>
                        </div>
                        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-center">
                            <h4 className="text-[9px] uppercase font-black tracking-widest text-slate-400 mb-2">Leadership Potential</h4>
                            <div className="text-3xl font-black text-amber-400">{potentialScore}%</div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-6 mt-8 pt-8 border-t border-white/10">
                        <div className="bg-white/5 backdrop-blur-md rounded-[2rem] p-8 border border-white/10 hover:border-indigo-500/30 transition-colors">
                            <h3 className="text-xs uppercase font-black tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <span className="text-indigo-400">❖</span> Assessor Evaluation Summary
                            </h3>
                            <p className="text-slate-300 leading-relaxed font-medium">{archetype.feedback}</p>
                        </div>
                        <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-500/10 backdrop-blur-md rounded-[2rem] p-8 border border-indigo-500/20 hover:border-indigo-400/50 transition-colors">
                            <h3 className="text-xs uppercase font-black tracking-widest text-indigo-300 mb-4 flex items-center gap-2">
                                <span className="text-indigo-400">⟡</span> Recommended Action Path
                            </h3>
                            <p className="text-indigo-100/90 leading-relaxed font-medium">{archetype.developmentPath}</p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Data Matrix */}
                <div className="relative animate-in zoom-in-95 duration-1000 ease-out delay-150">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none scale-150"></div>
                    <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-[3rem] p-8 sm:p-12 border border-slate-700/50 shadow-2xl relative">
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-indigo-500 rounded-tl-[3rem] translate-x-4 translate-y-4 opacity-50"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-indigo-500 rounded-br-[3rem] -translate-x-4 -translate-y-4 opacity-50"></div>
                        <div className="flex justify-between items-center mb-10">
                            <h3 className="text-xs uppercase font-black tracking-widest text-slate-400">Biometric Profile</h3>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-900/50 px-4 py-2 rounded-full border border-white/5">
                                <span className="w-2 h-2 border border-slate-400 border-dashed rounded-full"></span>
                                Avg Benchmark
                            </div>
                        </div>
                        <div className="flex justify-center -mr-8 min-h-[400px]">
                            <RadarChart data={radarData} width={450} height={450} showBenchmark={true} />
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/5 h-64 overflow-y-auto pr-2 custom-scrollbar">
                            {radarData.map((d, i) => (
                                <div key={i} className="bg-white/5 p-4 rounded-2xl flex justify-between items-center group hover:bg-white/10 transition-colors">
                                    <span className="text-[10px] sm:text-xs uppercase tracking-wider font-bold text-slate-400 group-hover:text-slate-200 truncate pr-2" title={d.axis}>{d.axis}</span>
                                    <span className="text-lg font-black text-indigo-400">{d.value.toFixed(1)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Print styles */}
            <style>{`
        @media print {
          body { margin: 0; padding: 0; background-color: white !important; color: black !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          h1 { color: #1e1b4b !important; }
          .text-slate-300, .text-indigo-100\\/90, .text-slate-400 { color: #334155 !important; }
          .text-indigo-300, .text-indigo-400 { color: #4338ca !important; }
          .bg-slate-900, .bg-\\[\\#0f172a\\]\\/80 { background-color: #f8fafc !important; }
          .bg-white\\/5 { background-color: #f1f5f9 !important; border: 1px solid #e2e8f0; }
          .border-white\\/5, .border-white\\/10 { border-color: #e2e8f0 !important; }
          .custom-scrollbar { overflow: visible !important; height: auto !important; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.5); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,0.8); }
      `}</style>
        </div>
    );
};
