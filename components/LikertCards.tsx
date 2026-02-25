import React from 'react';

interface LikertCardsProps {
    name: string;
    value: number;
    onChange: (value: number) => void;
    examples: string[];
}

const LABELS = ['Very Low', 'Low', 'Average', 'High', 'Very High'];

export const LikertCards: React.FC<LikertCardsProps> = ({ name, value, onChange, examples }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {LABELS.map((label, idx) => {
                const score = idx + 1;
                const isSelected = value === score;
                const inputId = `score-${name}-${score}`;
                return (
                    <div key={score} className="relative h-full">
                        <input
                            type="radio"
                            className="hidden"
                            id={inputId}
                            name={name}
                            checked={isSelected}
                            onChange={() => onChange(score)}
                        />
                        <label
                            htmlFor={inputId}
                            className={`flex flex-col h-full border rounded-2xl p-4 cursor-pointer transition-all text-center min-h-[120px] justify-center ${isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/20 scale-[1.02]'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500/50'
                                }`}
                        >
                            <span className={`text-[10px] font-black uppercase mb-2 ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                                {label}
                            </span>
                            <span className={`text-[11px] leading-tight ${isSelected ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                {examples[idx]}
                            </span>
                        </label>
                    </div>
                );
            })}
        </div>
    );
};
