/**
 * Navbar — Application Header & Navigation
 *
 * Displays:
 * - Logo / brand
 * - Progress bar during assessment form
 * - History link
 */

import React from "react";
import type { View } from "../../types";

interface Props {
    currentView: View;
    currentSectionIndex: number;
    onNavigate: (view: View) => void;
}

export const Navbar: React.FC<Props> = ({
    currentView,
    currentSectionIndex,
    onNavigate,
}) => {
    return (
        <nav className="sticky top-0 z-[60] w-full bg-white/70 backdrop-blur-2xl border-b border-slate-200/50 px-4">
            <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    {/* Logo */}
                    <div
                        className="flex items-center space-x-4 cursor-pointer group"
                        onClick={() => onNavigate("home")}
                    >
                        <div className="w-11 h-11 bg-slate-900 rounded-[1rem] flex items-center justify-center text-white font-black text-lg group-hover:rotate-12 transition-transform shadow-lg">
                            PA
                        </div>
                        <span className="font-black text-slate-900 tracking-tighter text-2xl">
                            PRO<span className="text-indigo-600">ACCESS</span>
                        </span>
                    </div>

                    {/* Progress indicator — only shown during assessment form */}
                    {currentView === "individual-form" && (
                        <>
                            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
                            <div className="hidden md:flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        Progress
                                    </span>
                                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                                        Step {currentSectionIndex + 1} of 10
                                    </span>
                                </div>
                                <div className="w-48 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                                    <div
                                        className="bg-indigo-600 h-full transition-all duration-500"
                                        style={{
                                            width: `${(currentSectionIndex + 1) * 10}%`,
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <button
                    onClick={() => onNavigate("history")}
                    className="text-[10px] font-black text-slate-500 hover:text-indigo-600 uppercase tracking-[0.2em]"
                >
                    Stored Archives
                </button>
            </div>
        </nav>
    );
};
