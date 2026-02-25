import React, { useRef, useState, useEffect } from 'react';

interface SliderProps {
    value: number;
    onChange: (value: number) => void;
}

const LABELS = [
    { val: 1, text: 'Very Low' },
    { val: 2, text: 'Low' },
    { val: 3, text: 'Average' },
    { val: 4, text: 'High' },
    { val: 5, text: 'Very High' }
];

export const Slider: React.FC<SliderProps> = ({ value, onChange }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    // Calculate percentage for background gradient fill (value 1 -> 0%, value 5 -> 100%)
    const percentage = ((value - 1) / 4) * 100;

    return (
        <div className="w-full max-w-2xl mx-auto py-6">
            <div
                className="relative h-6 flex items-center group cursor-pointer"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Track Background */}
                <div className="absolute w-full h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                    {/* Fill Progress */}
                    <div
                        className="absolute h-full left-0 top-0 rounded-full transition-all duration-300 ease-out bg-gradient-to-r from-slate-400 via-indigo-400 to-emerald-400"
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                {/* Native Range Input (Invisible, overlaid on top for native accessibility and mechanics) */}
                <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={value}
                    onChange={(e) => onChange(parseInt(e.target.value, 10))}
                    onMouseDown={() => setIsDragging(true)}
                    onMouseUp={() => setIsDragging(false)}
                    onMouseLeave={() => setIsDragging(false)}
                    onTouchStart={() => setIsDragging(true)}
                    onTouchEnd={() => setIsDragging(false)}
                    className="absolute w-full h-full opacity-0 cursor-pointer z-20"
                    aria-label="Assessment Score Slider"
                />

                {/* Custom Thumb */}
                <div
                    className={`absolute h-8 w-8 bg-white border-[3px] rounded-full shadow-lg z-10 flex items-center justify-center transition-all duration-200 pointer-events-none
            ${isHovered || isDragging ? 'scale-125 border-indigo-500 shadow-indigo-200/50' : 'border-slate-300'}
          `}
                    style={{
                        left: `calc(${percentage}% - 16px)`, // Offset by half thumb width to center
                    }}
                >
                    <div className={`w-2.5 h-2.5 rounded-full transition-colors ${isHovered || isDragging ? 'bg-indigo-500' : 'bg-slate-300'}`} />
                </div>
            </div>

            {/* Persistent Labels */}
            <div className="flex justify-between mt-6 px-2">
                {LABELS.map((item) => (
                    <div
                        key={item.val}
                        className={`flex flex-col items-center transition-all duration-300 ${value === item.val ? 'scale-110' : 'opacity-60 hover:opacity-100'}`}
                    >
                        <span className={`text-xl font-black mb-1 ${value === item.val ? 'text-indigo-600' : 'text-slate-400'}`}>
                            {item.val}
                        </span>
                        <span className={`text-[9px] font-black uppercase tracking-widest text-center ${value === item.val ? 'text-slate-900' : 'text-slate-400'}`}>
                            {item.text}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};
