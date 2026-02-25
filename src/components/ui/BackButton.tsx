/**
 * BackButton — Reusable navigation component
 */

import React from "react";
import type { View } from "../../types";

interface Props {
    targetView: View;
    onNavigate: (view: View) => void;
}

const VIEW_LABELS: Record<string, string> = {
    home: "Dashboard",
    "individual-setup": "Setup",
    manual: "Manual",
    "comparative-setup": "Setup",
};

export const BackButton: React.FC<Props> = ({ targetView, onNavigate }) => (
    <button
        onClick={() => onNavigate(targetView)}
        className="flex items-center text-slate-500 hover:text-indigo-600 font-bold transition-all mb-8 group"
    >
        <span className="mr-2 group-hover:-translate-x-1 transition-transform">
            ←
        </span>
        <span className="text-sm uppercase tracking-widest">
            Back to {VIEW_LABELS[targetView] || "Back"}
        </span>
    </button>
);
