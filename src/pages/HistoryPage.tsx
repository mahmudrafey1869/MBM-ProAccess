/**
 * HistoryPage — Assessment Archive & Search
 */

import React, { useState } from "react";
import type { View, AssessmentData, ComparativeAssessmentData } from "../types";
import { SECTIONS, EMPLOYEES_LIST } from "../data/sections";
import { RadarChart } from "../components/assessment/RadarChart";
import { calculateResults } from "../lib/scoring";

interface Props {
    assessments: AssessmentData[];
    comparatives: ComparativeAssessmentData[];
    onNavigate: (view: View) => void;
    setActiveResultId: (id: string) => void;
}

export const HistoryPage: React.FC<Props> = ({
    assessments,
    comparatives,
    onNavigate,
    setActiveResultId,
}) => {
    const [searchEmployee, setSearchEmployee] = useState("");
    const [searchAssessor, setSearchAssessor] = useState("");

    const filteredIndividual = assessments.filter(
        (a) =>
            (searchAssessor === "" || a.assessorName.toLowerCase().includes(searchAssessor.toLowerCase())) &&
            (searchEmployee === "" || a.employeeName.toLowerCase().includes(searchEmployee.toLowerCase()))
    );

    const filteredComparative = comparatives.filter(
        (c) =>
            (searchAssessor === "" || c.assessorName.toLowerCase().includes(searchAssessor.toLowerCase())) &&
            (searchEmployee === "" || c.employees.some((e) => e.name.toLowerCase().includes(searchEmployee.toLowerCase())))
    );

    // Aggregate view for searched employee
    let aggregateView = null;
    if (searchEmployee.length >= 2) {
        const match = EMPLOYEES_LIST.find((e) => e.Name.toLowerCase().includes(searchEmployee.toLowerCase()));
        if (match) {
            const employeeAssessments = assessments.filter((a) => a.employeeId === match["Associate ID"]);
            if (employeeAssessments.length > 1) {
                const avgScores: Record<number, number[]> = {};
                SECTIONS.forEach((section) => {
                    const sums: number[] = Array(section.questions.length).fill(0);
                    employeeAssessments.forEach((a) => {
                        const sectionScores = a.scores[section.id] || [];
                        sectionScores.forEach((val, idx) => (sums[idx] += val));
                    });
                    avgScores[section.id] = sums.map((s) => s / employeeAssessments.length);
                });
                const { competencyScore, performanceScore, potentialScore, radarData } = calculateResults({ scores: avgScores });
                aggregateView = (
                    <div className="mb-12 bg-indigo-50 p-10 rounded-[3rem] border-2 border-indigo-100 flex flex-col lg:flex-row items-center gap-10">
                        <div className="text-center lg:text-left">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Aggregate Talent Profile</span>
                            <h4 className="text-3xl font-black text-indigo-900 mt-2">{match.Name}</h4>
                            <p className="text-indigo-400 text-sm mt-1">Calculated from {employeeAssessments.length} unique assessor reviews</p>
                            <div className="flex gap-6 mt-6">
                                <div>
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Competency</div>
                                    <div className="text-4xl font-black text-indigo-600">{competencyScore}%</div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Performance</div>
                                    <div className="text-4xl font-black text-emerald-600">{performanceScore}%</div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Potential</div>
                                    <div className="text-4xl font-black text-amber-600">{potentialScore}%</div>
                                </div>
                            </div>
                        </div>
                        <div className="flex-grow flex justify-center">
                            <RadarChart data={radarData} width={380} height={380} />
                        </div>
                    </div>
                );
            }
        }
    }

    return (
        <div className="max-w-6xl mx-auto py-12 px-4 animate-in fade-in">
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Archive</h2>
                <button onClick={() => onNavigate("home")} className="px-8 py-3 border-2 border-slate-200 text-slate-400 font-black text-xs uppercase tracking-widest rounded-2xl">Back</button>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-12">
                <input type="text" placeholder="SEARCH CANDIDATE..." className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl outline-none font-bold text-sm shadow-sm focus:border-indigo-500" value={searchEmployee} onChange={(e) => setSearchEmployee(e.target.value)} />
                <input type="text" placeholder="SEARCH ASSESSOR..." className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl outline-none font-bold text-sm shadow-sm focus:border-indigo-500" value={searchAssessor} onChange={(e) => setSearchAssessor(e.target.value)} />
            </div>

            {aggregateView}

            <div className="space-y-6">
                {filteredComparative.map((c) => (
                    <div key={c.id} className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-xl border border-indigo-800 group overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10 text-5xl font-black italic pointer-events-none">COMPARATIVE</div>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative">
                            <div className="flex-grow">
                                <div className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Group Benchmarking Session</div>
                                <h3 className="text-2xl font-black mb-4">{c.employees.length} Candidates Reviewed</h3>
                                <div className="flex flex-wrap gap-2">{c.employees.map((emp) => (<span key={emp.id} className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-bold border border-white/10">{emp.name}</span>))}</div>
                            </div>
                            <div className="flex flex-col items-end gap-3 shrink-0">
                                <button onClick={() => { setActiveResultId(c.id); onNavigate("comparative-results"); }} className="bg-white text-indigo-900 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50">View Analysis</button>
                            </div>
                        </div>
                    </div>
                ))}

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                                <th className="px-10 py-6">Executive Candidate</th>
                                <th className="px-10 py-6">Index</th>
                                <th className="px-10 py-6 text-right">Data</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredIndividual.map((a) => {
                                const { competencyScore, performanceScore, potentialScore, isHiPo } = calculateResults(a);
                                return (
                                    <tr key={a.id} className="hover:bg-indigo-50/20 transition-colors">
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-3">
                                                <div className="font-black text-slate-900">{a.employeeName}</div>
                                                {isHiPo && (
                                                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase tracking-widest rounded flex items-center gap-1 shadow-sm">
                                                        <span className="material-symbols-outlined text-[10px]">stars</span> HiPo
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Assessor: {a.assessorName}</div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex gap-2">
                                                <span className="px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest bg-indigo-50 text-indigo-700">C: {competencyScore}%</span>
                                                <span className="px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest bg-emerald-50 text-emerald-700">P: {performanceScore}%</span>
                                                <span className="px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest bg-amber-50 text-amber-700">Po: {potentialScore}%</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-right"><button onClick={() => { setActiveResultId(a.id); onNavigate("individual-results"); }} className="text-slate-900 font-black text-[10px] uppercase border-b-2 border-slate-900 hover:text-indigo-600 hover:border-indigo-600">Report</button></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
