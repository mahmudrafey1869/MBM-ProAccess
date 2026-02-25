/**
 * ComparativeReportPage — Group Benchmarking Results
 */

import React from "react";
import type { View, Employee, ComparativeAssessmentData } from "../types";
import { SECTIONS } from "../data/sections";
import { RadarChart } from "../components/assessment/RadarChart";
import { calculateResults } from "../lib/scoring";
import { getScoreForRank } from "../lib/scoring";

interface Props {
    comparatives: ComparativeAssessmentData[];
    targetEmployees: Employee[];
    activeResultId: string | null;
    onNavigate: (view: View) => void;
    onReset: () => void;
}

export const ComparativeReportPage: React.FC<Props> = ({
    comparatives,
    activeResultId,
    onNavigate,
    onReset,
}) => {
    const comp = comparatives.find((c) => c.id === activeResultId) || comparatives[0];
    if (!comp) return null;

    const employeeReports = comp.employees.map((emp) => {
        const scores: Record<number, number[]> = {};
        const sectionRankings: Record<number, number> = {};
        SECTIONS.forEach((section) => {
            const ranking = comp.rankings[section.id] || [];
            const rankIndex = ranking.indexOf(emp.id);
            const rank = rankIndex === -1 ? ranking.length : rankIndex + 1;
            scores[section.id] = [getScoreForRank(rank, ranking.length)];
            sectionRankings[section.id] = rank;
        });
        return { ...emp, results: calculateResults({ scores }), rankings: sectionRankings };
    });

    const groupRadarData = SECTIONS.map((section) => {
        const avgValue = employeeReports.reduce((acc, curr) => acc + curr.results.radarData.find((r) => r.id === section.id)!.value, 0) / employeeReports.length;
        return { axis: section.title, value: avgValue };
    });

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 animate-in fade-in">
            <div className="flex justify-between items-center mb-16">
                <div>
                    <h2 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Benchmarking Report</h2>
                    <p className="text-slate-400 text-sm mt-2">Relative Ranking Session by {comp.assessorName}</p>
                </div>
                <button onClick={() => onNavigate("home")} className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Exit</button>
            </div>

            {/* Group Overview */}
            <div className="mb-16 bg-white p-12 rounded-[3.5rem] border-2 border-slate-100 flex flex-col lg:flex-row items-center gap-12 shadow-sm">
                <div className="lg:w-1/3 text-center lg:text-left">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Group Performance Overview</span>
                    <h3 className="text-3xl font-black text-slate-900 mt-2">Aggregated Radar</h3>
                    <p className="text-slate-400 text-sm mt-4 leading-relaxed">This chart represents the average relative position of all {comp.employees.length} candidates across the assessment dimensions.</p>
                </div>
                <div className="flex-grow flex justify-center">
                    <RadarChart data={groupRadarData} width={420} height={420} />
                </div>
            </div>

            {/* Individual Cards */}
            <div className="grid lg:grid-cols-2 gap-8 mb-16">
                {employeeReports.map((report) => (
                    <div key={report.id} className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col">
                        <div className="flex justify-between items-start mb-10">
                            <div>
                                <h4 className="text-xl font-black text-slate-900 leading-tight">{report.name}</h4>
                                <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{report.id}</span>
                            </div>
                            <div className="text-4xl font-black text-indigo-600">{report.results.percentage}%</div>
                        </div>
                        <div className="flex justify-center mb-8">
                            <RadarChart data={report.results.radarData} width={300} height={300} />
                        </div>
                        <div className="mt-auto grid grid-cols-2 gap-4">
                            {SECTIONS.map((section) => (
                                <div key={section.id} className="flex justify-between items-center bg-slate-50 px-4 py-2.5 rounded-xl">
                                    <span className="text-[10px] font-bold text-slate-500 truncate mr-2">{section.title}</span>
                                    <div className="flex items-center gap-1">
                                        <span className="text-xs font-black text-slate-900">#{report.rankings[section.id]}</span>
                                        <span className="text-[9px] text-slate-400 font-bold">Rank</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
