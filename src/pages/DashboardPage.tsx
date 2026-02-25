/**
 * DashboardPage — Leadership Analytics Dashboard
 *
 * Full-screen analytics view with sidebar navigation, filter ribbon,
 * KPI cards with benchmark growth, competency bars, and department table.
 * Includes a togglable dummy-data mode for demonstration.
 */

import React, { useState, useMemo } from "react";
import type { AssessmentData, View } from "../types";
import { EMPLOYEES_LIST } from "../data/sections";
import {
    useAdvancedAnalytics,
    type DashboardFilters,
    type AnalyticsResult,
} from "../hooks/useAdvancedAnalytics";

interface Props {
    assessments: AssessmentData[];
    onNavigate: (view: View) => void;
}

// ─── Realistic Dummy Payload ─────────────────────────────────────────────────

const DUMMY: AnalyticsResult = {
    totalAssessments: 1240,
    leadershipIndex: 78,
    leadershipGrowth: 5.2,
    performanceIndex: 82,
    performanceGrowth: 3.4,
    hipoPercentage: 24,
    hipoGrowth: 3.1,
    strengths: [
        { id: 1, title: "Outcome Ownership", score: 84, growth: 4.1 },
        { id: 3, title: "Decisiveness", score: 79, growth: 2.3 },
        { id: 7, title: "Communication", score: 76, growth: 1.8 },
    ],
    gaps: [
        { id: 10, title: "Learning Agility", score: 38, growth: -2.1 },
        { id: 2, title: "Anticipation", score: 45, growth: 0.8 },
        { id: 9, title: "Succession Planning", score: 51, growth: -1.2 },
    ],
    departments: [
        { name: "Technology & Innovation", count: 342, avgIndex: 84, trend: 4.2 },
        { name: "Sales & Global Marketing", count: 418, avgIndex: 79, trend: 8.1 },
        { name: "Finance & Risk Mgmt", count: 120, avgIndex: 81, trend: 2.0 },
        { name: "Operations & Supply Chain", count: 215, avgIndex: 76, trend: -1.0 },
        { name: "Human Resources", count: 145, avgIndex: 72, trend: 5.5 },
    ],
};

// ─── Format Helpers ──────────────────────────────────────────────────────────

const GrowthBadge: React.FC<{ value: number }> = ({ value }) => {
    const pos = value >= 0;
    return (
        <span className={`text-xs font-bold ${pos ? "text-emerald-600" : "text-red-500"}`}>
            {pos ? "+" : ""}
            {value.toFixed(1)}%
        </span>
    );
};

const barColor = (score: number) =>
    score >= 70 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-red-500";

// ─── Component ───────────────────────────────────────────────────────────────

export const DashboardPage: React.FC<Props> = ({ assessments, onNavigate }) => {
    const [useDummy, setUseDummy] = useState(true);

    const [filters, setFilters] = useState<DashboardFilters>({
        dateRangeStart: null,
        dateRangeEnd: null,
        benchmarkDateStart: null,
        benchmarkDateEnd: null,
        department: null,
        designation: null,
    });

    const setFilter = (key: keyof DashboardFilters, val: any) =>
        setFilters((p) => ({ ...p, [key]: val || null }));

    const setDate = (
        type: "start" | "end" | "benchStart" | "benchEnd",
        raw: string
    ) => {
        const ts = raw ? new Date(raw).getTime() : null;
        const map = {
            start: "dateRangeStart",
            end: "dateRangeEnd",
            benchStart: "benchmarkDateStart",
            benchEnd: "benchmarkDateEnd",
        } as const;
        setFilter(map[type], ts);
    };

    const live = useAdvancedAnalytics(assessments, filters);
    const data = useDummy ? DUMMY : live;

    const departments = useMemo(
        () => Array.from(new Set(EMPLOYEES_LIST.map((e) => e.Department))).sort(),
        []
    );
    const designations = useMemo(
        () => Array.from(new Set(EMPLOYEES_LIST.map((e) => e.Designation))).sort(),
        []
    );

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
            {/* ───── SIDEBAR ───────────────────────────────────────────────── */}
            <aside className="w-60 shrink-0 border-r border-slate-200 bg-white flex flex-col">
                <div className="p-5">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm">
                            M
                        </div>
                        <div>
                            <h1 className="text-sm font-bold leading-tight">MBM Group</h1>
                            <p className="text-slate-400 text-[10px] font-semibold tracking-wider uppercase">
                                Leadership Analytics
                            </p>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-indigo-50 text-indigo-600 text-sm font-semibold">
                            <span className="material-symbols-outlined text-base">dashboard</span>
                            Dashboard
                        </button>
                        <button
                            onClick={() => onNavigate("home")}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 hover:bg-slate-100 text-sm font-medium transition-colors"
                        >
                            <span className="material-symbols-outlined text-base">home</span>
                            HR Portal
                        </button>
                        <button
                            onClick={() => onNavigate("history")}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 hover:bg-slate-100 text-sm font-medium transition-colors"
                        >
                            <span className="material-symbols-outlined text-base">
                                description
                            </span>
                            Assessment Logs
                        </button>
                        <button
                            onClick={() => onNavigate("individual-setup")}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 hover:bg-slate-100 text-sm font-medium transition-colors"
                        >
                            <span className="material-symbols-outlined text-base">
                                person_add
                            </span>
                            New Assessment
                        </button>
                    </nav>
                </div>

                {/* Sidebar Footer */}
                <div className="mt-auto p-5 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                            AD
                        </div>
                        <div>
                            <p className="text-xs font-bold">Admin</p>
                            <p className="text-[10px] text-slate-400">Executive Director</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ───── MAIN CONTENT ──────────────────────────────────────────── */}
            <main className="flex-1 overflow-y-auto">
                {/* Sticky Header */}
                <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between px-8 py-4">
                        <h2 className="text-xl font-bold text-slate-900">
                            Leadership Analytics with Talent Forecasting
                        </h2>

                        {/* Dummy Toggle */}
                        <label className="flex items-center gap-2 cursor-pointer bg-slate-100 px-3 py-1.5 rounded-full hover:bg-slate-200 transition-colors select-none">
                            <span
                                className={`text-[10px] font-bold tracking-widest uppercase ${useDummy ? "text-indigo-600" : "text-slate-400"
                                    }`}
                            >
                                Demo Data
                            </span>
                            <div
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${useDummy ? "bg-indigo-600" : "bg-slate-300"
                                    }`}
                            >
                                <span
                                    className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${useDummy ? "translate-x-5" : "translate-x-1"
                                        }`}
                                />
                            </div>
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={useDummy}
                                onChange={(e) => setUseDummy(e.target.checked)}
                            />
                        </label>
                    </div>

                    {/* Filter Ribbon */}
                    <div
                        className={`flex flex-wrap items-end gap-3 px-8 pb-4 transition-opacity ${useDummy ? "opacity-40 pointer-events-none grayscale" : ""
                            }`}
                    >
                        <Field label="Period Start">
                            <input
                                type="date"
                                className="text-xs bg-slate-100 border-none rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500"
                                onChange={(e) => setDate("start", e.target.value)}
                            />
                        </Field>
                        <Field label="Period End">
                            <input
                                type="date"
                                className="text-xs bg-slate-100 border-none rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500"
                                onChange={(e) => setDate("end", e.target.value)}
                            />
                        </Field>
                        <Divider />
                        <Field label="Benchmark Start" accent>
                            <input
                                type="date"
                                className="text-xs bg-indigo-50 text-indigo-700 border-indigo-100 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500"
                                onChange={(e) => setDate("benchStart", e.target.value)}
                            />
                        </Field>
                        <Field label="Benchmark End" accent>
                            <input
                                type="date"
                                className="text-xs bg-indigo-50 text-indigo-700 border-indigo-100 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500"
                                onChange={(e) => setDate("benchEnd", e.target.value)}
                            />
                        </Field>
                        <Divider />
                        <Field label="Department">
                            <select
                                className="text-xs bg-slate-100 border-none rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500"
                                onChange={(e) => setFilter("department", e.target.value)}
                            >
                                <option value="">All</option>
                                {departments.map((d) => (
                                    <option key={d} value={d}>
                                        {d}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Designation">
                            <select
                                className="text-xs bg-slate-100 border-none rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500"
                                onChange={(e) => setFilter("designation", e.target.value)}
                            >
                                <option value="">All</option>
                                {designations.map((d) => (
                                    <option key={d} value={d}>
                                        {d}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>
                </header>

                {/* Dashboard Body */}
                <div className="p-8 space-y-8">
                    {/* ── KPI Cards ──────────────────────────────────────────── */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <KpiCard
                            title="Avg Leadership Index"
                            icon="speed"
                            value={`${data.leadershipIndex.toFixed(0)}`}
                            suffix="/100"
                            growth={data.leadershipGrowth}
                            bar={data.leadershipIndex}
                            barClass="bg-indigo-600"
                        />
                        <KpiCard
                            title="Avg Performance Index"
                            icon="task_alt"
                            value={`${data.performanceIndex.toFixed(0)}`}
                            suffix="/100"
                            growth={data.performanceGrowth}
                            bar={data.performanceIndex}
                            barClass="bg-emerald-500"
                        />
                        <KpiCard
                            title="HiPo Density"
                            icon="stars"
                            value={`${data.hipoPercentage.toFixed(1)}%`}
                            growth={data.hipoGrowth}
                            subtitle="OF ASSESSED COHORT"
                        />
                        <KpiCard
                            title="Total Assessments"
                            icon="assignment"
                            value={`${data.totalAssessments.toLocaleString()}`}
                            subtitle="QUERY RESULT VOLUME"
                        />
                    </div>

                    {/* ── Strengths & Gaps ───────────────────────────────────── */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                        <CompetencyPanel
                            title="Immediate Competency Gaps"
                            subtitle="Lowest performing dimensions — priority training vectors"
                            badge="Bottom 3"
                            badgeClass="bg-red-50 text-red-600 border-red-100"
                            items={data.gaps}
                            barFn={() => "bg-red-500"}
                        />
                        <CompetencyPanel
                            title="Core Competency Strengths"
                            subtitle="Highest performing dimensions — stable organizational anchors"
                            badge="Top 3"
                            badgeClass="bg-emerald-50 text-emerald-600 border-emerald-100"
                            items={data.strengths}
                            barFn={barColor}
                        />
                    </div>

                    {/* ── Department Table ───────────────────────────────────── */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900">Department Performance Rollup</h3>
                            <p className="text-xs text-slate-500">
                                Cross-unit leadership index comparison
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        {["Business Unit", "Leader Count", "Avg. Index", "Trend"].map(
                                            (h) => (
                                                <th
                                                    key={h}
                                                    className="px-6 py-4 font-bold text-slate-500 text-[10px] tracking-wider uppercase"
                                                >
                                                    {h}
                                                </th>
                                            )
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {data.departments.map((d, i) => (
                                        <tr
                                            key={i}
                                            className="hover:bg-slate-50/80 transition-colors"
                                        >
                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {d.name}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">{d.count}</td>
                                            <td className="px-6 py-4 font-bold text-slate-900">
                                                {d.avgIndex.toFixed(1)}/100
                                            </td>
                                            <td className="px-6 py-4">
                                                <GrowthBadge value={d.trend} />
                                            </td>
                                        </tr>
                                    ))}
                                    {data.departments.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="px-6 py-12 text-center text-sm text-slate-400 italic"
                                            >
                                                No departmental data for these filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// ─── Sub-Components ──────────────────────────────────────────────────────────

const Field: React.FC<{ label: string; accent?: boolean; children: React.ReactNode }> = ({
    label,
    accent,
    children,
}) => (
    <div className="flex flex-col gap-0.5">
        <span
            className={`text-[9px] font-bold uppercase tracking-widest pl-1 ${accent ? "text-indigo-500" : "text-slate-400"
                }`}
        >
            {label}
        </span>
        {children}
    </div>
);

const Divider = () => <div className="h-8 w-px bg-slate-200 mx-1 self-end mb-1" />;

const KpiCard: React.FC<{
    title: string;
    icon: string;
    value: string;
    suffix?: string;
    growth?: number;
    bar?: number;
    barClass?: string;
    subtitle?: string;
}> = ({ title, icon, value, suffix, growth, bar, barClass, subtitle }) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-start mb-4">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <span className="material-symbols-outlined text-indigo-600 text-lg">{icon}</span>
        </div>
        <div className="flex items-end gap-2">
            <p className="text-3xl font-bold text-slate-900">
                {value}
                {suffix && <span className="text-lg text-slate-400">{suffix}</span>}
            </p>
            {growth !== undefined && <GrowthBadge value={growth} />}
        </div>
        {bar !== undefined && (
            <div className="mt-4 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                    className={`${barClass} h-full rounded-full transition-all duration-700`}
                    style={{ width: `${Math.min(bar, 100)}%` }}
                />
            </div>
        )}
        {subtitle && (
            <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-wider font-bold">
                {subtitle}
            </p>
        )}
    </div>
);

const CompetencyPanel: React.FC<{
    title: string;
    subtitle: string;
    badge: string;
    badgeClass: string;
    items: { id: number; title: string; score: number; growth: number }[];
    barFn: (score: number) => string;
}> = ({ title, subtitle, badge, badgeClass, items, barFn }) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h3 className="font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-500">{subtitle}</p>
            </div>
            <span
                className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${badgeClass}`}
            >
                {badge}
            </span>
        </div>
        <div className="space-y-5 flex-1 flex flex-col justify-center">
            {items.length > 0 ? (
                items.map((item) => (
                    <div key={item.id} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                            <span className="flex items-center gap-2">
                                {item.title} <GrowthBadge value={item.growth} />
                            </span>
                            <span className="font-bold">{item.score.toFixed(0)}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${barFn(item.score)}`}
                                style={{ width: `${Math.min(item.score, 100)}%` }}
                            />
                        </div>
                    </div>
                ))
            ) : (
                <p className="text-sm text-slate-400 italic text-center py-6">
                    No data available for this selection.
                </p>
            )}
        </div>
    </div>
);
