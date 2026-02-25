/**
 * HomePage — Landing Dashboard
 *
 * Shows hero section, core tool cards, quick stats, recent assessments table, and footer.
 */

import React from "react";
import type { View, AssessmentData } from "../types";
import { EMPLOYEES_LIST } from "../data/sections";
import { useDashboardStats } from "../hooks/useDashboardStats";
import { calculateResults } from "../lib/scoring";

interface Props {
    assessments: AssessmentData[];
    onNavigate: (view: View) => void;
}

export const HomePage: React.FC<Props> = ({ assessments, onNavigate }) => {
    const stats = useDashboardStats(assessments);
    const recentAssessments = assessments.slice(0, 5);

    return (
        <div className="max-w-7xl mx-auto px-4 py-12 space-y-20">
            {/* Hero Section */}
            <section className="relative bg-white rounded-[3rem] p-12 lg:p-16 border border-slate-100 shadow-sm overflow-hidden flex flex-col lg:flex-row items-center gap-12">
                <div className="flex-1 space-y-8 relative z-10">
                    <div className="space-y-4">
                        <span className="text-xs font-black text-indigo-600 uppercase tracking-[0.3em] mb-4 block">MBM Group HR Portal</span>
                        <h1 className="text-5xl lg:text-6xl font-black text-slate-900 leading-tight">
                            Welcome to MBM <br /><span className="text-indigo-600">ProAssess</span>
                        </h1>
                        <p className="text-slate-500 text-lg max-w-xl leading-relaxed">
                            Streamlining manager evaluations and professional performance reviews for MBM Group. Access your assessment tools and track leadership growth in one place.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <button onClick={() => onNavigate("individual-setup")} className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-200/50 flex items-center gap-2">
                            <span className="text-xl">⊕</span> New Assessment
                        </button>
                        <button className="px-10 py-5 bg-slate-50 text-slate-600 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-200">
                            View Documentation
                        </button>
                    </div>
                </div>
                <div className="flex-1 w-full max-w-md lg:max-w-xl">
                    <div className="aspect-[4/3] bg-indigo-50 rounded-[2.5rem] border border-indigo-100 flex items-center justify-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent"></div>
                        <div className="relative z-10 flex flex-col items-center gap-6 group-hover:scale-110 transition-transform duration-700">
                            <div className="w-24 h-24 bg-indigo-600 rounded-3xl flex items-center justify-center text-white text-4xl shadow-2xl shadow-indigo-600/40">📊</div>
                            <div className="flex gap-2">
                                <div className="w-12 h-2 bg-indigo-200 rounded-full"></div>
                                <div className="w-24 h-2 bg-indigo-300 rounded-full"></div>
                                <div className="w-16 h-2 bg-indigo-200 rounded-full"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Core Tools */}
            <section className="space-y-10">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs">▩</div>
                    <h2 className="text-3xl font-black text-slate-900">Core Assessment Tools</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {([
                        { id: "individual-setup" as View, title: "Individual Assessment", desc: "Start a comprehensive review for a single manager. Evaluate key performance indicators and soft skills.", icon: "👤", color: "bg-blue-50" },
                        { id: "comparative-setup" as View, title: "Comparative Assessment", desc: "Perform side-by-side performance analysis of multiple team leads to identify potential leaders.", icon: "📊", color: "bg-indigo-50" },
                        { id: "history" as View, title: "Assessment History", desc: "Access and export historical reports. Track progress over fiscal quarters and download PDF summaries.", icon: "📜", color: "bg-slate-50" },
                        { id: "dashboard" as View, title: "Leadership Analytics", desc: "View organization-wide leadership KPIs, competency gaps, and growth trends with customizable filters.", icon: "📈", color: "bg-emerald-50" },
                    ]).map((card) => (
                        <button key={card.id} onClick={() => onNavigate(card.id)} className="group bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 hover:shadow-2xl hover:border-indigo-200 transition-all text-left flex flex-col h-full">
                            <div className={`w-14 h-14 ${card.color} rounded-2xl flex items-center justify-center text-2xl mb-8 group-hover:scale-110 transition-transform`}>{card.icon}</div>
                            <h3 className="text-2xl font-black text-slate-900 mb-2">{card.title}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">{card.desc}</p>
                            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all">
                                Enter Module <span className="text-lg">→</span>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* Stats Dashboard */}
            <section className="space-y-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs">⊞</div>
                        <h2 className="text-3xl font-black text-slate-900">Quick Stats Dashboard</h2>
                    </div>
                    <button onClick={() => onNavigate("history")} className="text-indigo-600 font-bold text-sm hover:underline">Full Analytics Report</button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {([
                        { label: "Completed (This Month)", value: stats.completedThisMonth, change: "+12%", color: "text-emerald-500" },
                        { label: "Pending Reviews", value: stats.pendingReviews, detail: "In progress", color: "text-indigo-500" },
                        { label: "Avg. Performance Score", value: stats.avgScore, detail: "/ 100", color: "text-slate-900" },
                        { label: "Departments Covered", value: stats.departmentsCovered, detail: "Active units", color: "text-slate-900" },
                    ] as const).map((stat, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-4">{stat.label}</span>
                            <div className="flex items-end gap-3">
                                <span className="text-4xl font-black text-slate-900">{stat.value}</span>
                                {"change" in stat && <span className={`text-xs font-bold ${stat.color} mb-1.5`}>{stat.change}</span>}
                                {"detail" in stat && <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase">{stat.detail}</span>}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Recent Activity */}
            <section className="space-y-10">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs">≡</div>
                    <h2 className="text-3xl font-black text-slate-900">Recent Assessments</h2>
                </div>
                <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                                <th className="px-10 py-6">Manager Name</th>
                                <th className="px-10 py-6">Department</th>
                                <th className="px-10 py-6">Date</th>
                                <th className="px-10 py-6 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {recentAssessments.length > 0 ? (
                                recentAssessments.map((a) => (
                                    <tr key={a.id} className="hover:bg-indigo-50/20 transition-colors group cursor-pointer" onClick={() => onNavigate("individual-results")}>
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-3">
                                                <div className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{a.employeeName}</div>
                                                {calculateResults(a).isHiPo && (
                                                    <span className="px-2 py-0.5 bg-emerald-100/50 text-emerald-700 border border-emerald-200 text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1 shadow-sm">
                                                        <span className="material-symbols-outlined text-[10px]">stars</span> HiPo
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-slate-500 text-sm font-medium">
                                            {EMPLOYEES_LIST.find((e) => e["Associate ID"] === a.employeeId)?.Department || "Corporate"}
                                        </td>
                                        <td className="px-10 py-8 text-slate-400 text-sm">
                                            {new Date(a.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest bg-emerald-50 text-emerald-600 uppercase">Completed</span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-10 py-20 text-center text-slate-400 font-medium italic">
                                        No recent assessments found. Start a new one above.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Footer */}
            <footer className="pt-20 pb-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8 text-slate-400 text-xs font-bold uppercase tracking-widest">
                <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center text-[10px] text-white">PA</div>
                    © 2026 MBM Group. All rights reserved.
                </div>
                <div className="flex gap-8">
                    <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
                    <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
                </div>
            </footer>
        </div>
    );
};
