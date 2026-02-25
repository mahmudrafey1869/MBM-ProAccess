
import React, { useState, useEffect, useRef } from 'react';
import { EMPLOYEES_LIST } from '../../data/sections';
import { Employee } from '../../types';

interface Props {
  onSelect: (employee: Employee) => void;
  label: string;
  placeholder?: string;
  excludeIds?: string[];
}

export const EmployeeSearch: React.FC<Props> = ({ onSelect, label, placeholder, excludeIds = [] }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Employee[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Show all matching employees even with 1 character for better UX
    if (query.length < 1) {
      setResults([]);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = EMPLOYEES_LIST.filter(e =>
      (e.Name.toLowerCase().includes(lowerQuery) ||
        e["Associate ID"].toLowerCase().includes(lowerQuery) ||
        e.Designation.toLowerCase().includes(lowerQuery)) &&
      !excludeIds.includes(e["Associate ID"])
    );
    // Increase limit to 20 to ensure user can see most candidates
    setResults(filtered.slice(0, 20));
  }, [query, excludeIds.join(',')]);

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-sm font-semibold text-slate-700 mb-1">{label}</label>
      <input
        type="text"
        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
        placeholder={placeholder || "Type to search by name, ID or role..."}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
      />
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl max-h-80 overflow-y-auto">
          {results.map((e) => (
            <button
              key={e["Associate ID"]}
              className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors border-b border-slate-50 last:border-0"
              onClick={() => {
                onSelect(e);
                setQuery(e.Name);
                setIsOpen(false);
              }}
            >
              <div className="font-bold text-slate-900">{e.Name}</div>
              <div className="text-xs text-slate-500 uppercase font-medium">
                {e.Designation} <span className="text-slate-300 mx-1">|</span> {e["Associate ID"]}
              </div>
              <div className="text-[10px] text-slate-400 uppercase mt-0.5">
                {e.Department}
              </div>
            </button>
          ))}
        </div>
      )}
      {isOpen && query.length > 0 && results.length === 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl p-4 text-center text-slate-400 text-sm">
          No employees found matching "{query}"
        </div>
      )}
    </div>
  );
};
