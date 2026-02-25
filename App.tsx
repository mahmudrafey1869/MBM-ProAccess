
import React, { useState, useEffect } from 'react';
import { SECTIONS, LIKERT_SCALE, EMPLOYEES_LIST } from './constants';
import { Employee, AssessmentData, ComparativeAssessmentData } from './types';
import { calculateArchetype } from './archetypes';
import { EmployeeSearch } from './components/EmployeeSearch';
import { RadarChart } from './components/RadarChart';
import { LikertCards } from './components/LikertCards';

type View = 'home' | 'individual-setup' | 'manual' | 'individual-form' | 'individual-results' | 'history' | 'comparative-setup' | 'comparative-drag' | 'comparative-results';



// --- Helper Functions Moved Outside Component to fix TDZ and avoid recreation ---
const calculateResults = (data: Partial<AssessmentData>) => {
  let totalScore = 0;
  let maxScore = 0;
  const sectionAverages = SECTIONS.map(s => {
    const scores = data.scores?.[s.id] || [];
    const sum = Array.isArray(scores) ? scores.reduce((a, b) => a + b, 0) : 0;
    const avg = Array.isArray(scores) && scores.length > 0 ? sum / scores.length : 0;
    totalScore += sum;
    maxScore += s.questions.length * 5;
    return { axis: s.title, value: avg, id: s.id };
  });
  return {
    percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
    totalScore,
    radarData: sectionAverages
  };
};

const getScoreForRank = (rank: number, total: number) => {
  if (total <= 1) return 5;
  return 5 - ((rank - 1) * (4 / (total - 1)));
};

export default function App() {
  const [view, setView] = useState<View>('home');
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);

  const [assessments, setAssessments] = useState<AssessmentData[]>([]);
  const [compAssessments, setCompAssessments] = useState<ComparativeAssessmentData[]>([]);

  useEffect(() => {
    fetch('/api/assessments')
      .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch individual'))
      .then(data => setAssessments(Array.isArray(data) ? data : []))
      .catch(err => {
        console.error('Failed to fetch individual assessments', err);
        setAssessments([]); // Avoid null/undefined crashes
      });

    fetch('/api/comparative')
      .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch comparative'))
      .then(data => setCompAssessments(Array.isArray(data) ? data : []))
      .catch(err => {
        console.error('Failed to fetch comparative assessments', err);
        setCompAssessments([]); // Avoid null/undefined crashes
      });
  }, []);

  const [assessor, setAssessor] = useState<Employee | null>(null);
  const [targetEmployee, setTargetEmployee] = useState<Employee | null>(null);
  const [targetEmployees, setTargetEmployees] = useState<Employee[]>([]);
  const [currentIndividualScores, setCurrentIndividualScores] = useState<Record<number, number[]>>({});
  const [compStep, setCompStep] = useState(0);
  const [compRankings, setCompRankings] = useState<Record<number, string[]>>({});
  const [activeResultId, setActiveResultId] = useState<string | null>(null);

  const [historySearchAssessor, setHistorySearchAssessor] = useState('');
  const [historySearchEmployee, setHistorySearchEmployee] = useState('');

  // Dashboard Stats
  const stats = React.useMemo(() => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const completedThisMonth = assessments.filter(a => a.timestamp >= firstDayOfMonth).length;

    // Average Performance Score
    const totalPercentage = assessments.reduce((acc, a) => {
      const { percentage } = calculateResults(a);
      return acc + percentage;
    }, 0);
    const avgScore = assessments.length > 0 ? (totalPercentage / assessments.length).toFixed(1) : "0";

    // Departments Covered
    const assessedEmployeeIds = new Set(assessments.map(a => a.employeeId));
    const coveredDepts = new Set();
    EMPLOYEES_LIST.forEach(e => {
      if (assessedEmployeeIds.has(e["Associate ID"])) {
        coveredDepts.add(e.Department);
      }
    });

    return {
      completedThisMonth,
      pendingReviews: Math.max(0, 12 - completedThisMonth), // Mocked target or dynamic
      avgScore,
      departmentsCovered: coveredDepts.size
    };
  }, [assessments]);

  const recentAssessments = assessments.slice(0, 5);



  const saveIndividualAssessment = (providedData?: any) => {
    // If called by onClick, providedData will be an event object. Ignore it.
    const hasData = providedData && typeof providedData === 'object' && 'scores' in providedData;

    if (!assessor || !targetEmployee) return;
    const newAssessment: AssessmentData = hasData ? (providedData as AssessmentData) : {
      id: crypto.randomUUID(),
      assessorId: assessor["Associate ID"],
      assessorName: assessor.Name,
      employeeId: targetEmployee["Associate ID"],
      employeeName: targetEmployee.Name,
      scores: currentIndividualScores,
      timestamp: Date.now(),
      type: 'individual'
    };

    // Proactively set active ID first
    setActiveResultId(newAssessment.id);
    setAssessments(prev => [newAssessment, ...prev]);
    setView('individual-results');

    fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAssessment)
    }).catch(err => console.error('Error saving individual assessment', err));
  };

  const devFillAssessment = () => {
    if (!assessor || !targetEmployee) {
      alert("Please select assessor and candidate first!");
      return;
    }
    const scores: Record<number, number[]> = {};
    SECTIONS.forEach(s => {
      scores[s.id] = s.questions.map(() => 4 + Math.round(Math.random()));
    });

    const newAssessment: AssessmentData = {
      id: crypto.randomUUID(),
      assessorId: assessor["Associate ID"],
      assessorName: assessor.Name,
      employeeId: targetEmployee["Associate ID"],
      employeeName: targetEmployee.Name,
      scores: scores,
      timestamp: Date.now(),
      type: 'individual'
    };

    saveIndividualAssessment(newAssessment);
  };

  const saveComparativeAssessment = () => {
    if (!assessor || targetEmployees.length < 2) return;
    const newCompAssessment: ComparativeAssessmentData = {
      id: crypto.randomUUID(),
      assessorId: assessor["Associate ID"],
      assessorName: assessor.Name,
      employees: targetEmployees.map(e => ({ id: e["Associate ID"], name: e.Name })),
      rankings: compRankings,
      timestamp: Date.now()
    };
    setCompAssessments(prev => [newCompAssessment, ...prev]);
    setActiveResultId(newCompAssessment.id);
    setView('comparative-results');

    fetch('/api/comparative', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCompAssessment)
    }).catch(err => console.error('Error saving comparative assessment', err));
  };

  const resetApp = () => {
    setAssessor(null);
    setTargetEmployee(null);
    setCurrentIndividualScores({});
    setTargetEmployees([]);
    setCompStep(0);
    setCompRankings({});
    setCurrentSectionIdx(0);
    setView('home');
  };

  const renderBackButton = (target: View) => (
    <button onClick={() => setView(target)} className="flex items-center text-slate-500 hover:text-indigo-600 font-bold transition-all mb-8 group">
      <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
      <span className="text-sm uppercase tracking-widest">Back to {target === 'home' ? 'Dashboard' : target === 'individual-setup' ? 'Setup' : 'Manual'}</span>
    </button>
  );

  const renderManual = () => (
    <div className="max-w-4xl mx-auto px-4 py-16">
      {renderBackButton('individual-setup')}
      <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border border-slate-100">
        <h2 className="text-4xl font-black text-slate-900 mb-8 tracking-tight">Assessor's Grading Manual</h2>
        <div className="prose prose-slate max-w-none mb-12">
          <p className="text-lg text-slate-600 mb-6">This manual uses a 5-point Likert scale for all evaluations. While qualitative labels are used to describe behavior, each point carries an assigned numerical score from 1 to 5.</p>
          <div className="grid grid-cols-5 gap-4 mb-8">
            {[
              { score: 1, label: 'Very Low' },
              { score: 2, label: 'Low' },
              { score: 3, label: 'Average' },
              { score: 4, label: 'High' },
              { score: 5, label: 'Very High' }
            ].map(item => (
              <div key={item.score} className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100 hover:border-indigo-200 transition-colors">
                <div className="text-2xl font-black text-indigo-600 mb-1">{item.score}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</div>
              </div>
            ))}
          </div>
          <p className="text-slate-600 leading-relaxed mb-4">Please evaluate the individual based on observed evidence. Use the detailed examples provided in each section to ensure scoring consistency across all candidates.</p>
        </div>
        <button
          onClick={() => setView('individual-form')}
          className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-200/50"
        >
          I have read and understood - Begin Assessment
        </button>
      </div>
    </div>
  );

  const renderHome = () => (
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
            <button onClick={() => setView('individual-setup')} className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-200/50 flex items-center gap-2">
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
            {/* Abstract Graphic */}
            <div className="relative z-10 flex flex-col items-center gap-6 group-hover:scale-110 transition-transform duration-700">
              <div className="w-24 h-24 bg-indigo-600 rounded-3xl flex items-center justify-center text-white text-4xl shadow-2xl shadow-indigo-600/40">
                📊
              </div>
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
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { id: 'individual-setup', title: 'Individual Assessment', subtitle: 'Detailed Candidate Review', desc: 'Start a comprehensive review for a single manager. Evaluate key performance indicators and soft skills.', icon: '👤', color: 'bg-blue-50' },
            { id: 'comparative-setup', title: 'Comparative Assessment', subtitle: 'Relative Team Ranking', desc: 'Perform side-by-side performance analysis of multiple team leads to identify potential leaders.', icon: '📊', color: 'bg-indigo-50' },
            { id: 'history', title: 'Assessment History', subtitle: 'Archives & Analytics', desc: 'Access and export historical reports. Track progress over fiscal quarters and download PDF summaries.', icon: '📜', color: 'bg-slate-50' }
          ].map(card => (
            <button key={card.id} onClick={() => setView(card.id as View)} className="group bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 hover:shadow-2xl hover:border-indigo-200 transition-all text-left flex flex-col h-full">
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
          <button onClick={() => setView('history')} className="text-indigo-600 font-bold text-sm hover:underline">Full Analytics Report</button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Completed (This Month)', value: stats.completedThisMonth, change: '+12%', color: 'text-emerald-500' },
            { label: 'Pending Reviews', value: stats.pendingReviews, detail: 'In progress', color: 'text-indigo-500' },
            { label: 'Avg. Performance Score', value: stats.avgScore, detail: '/ 100', color: 'text-slate-900' },
            { label: 'Departments Covered', value: stats.departmentsCovered, detail: 'Active units', color: 'text-slate-900' }
          ].map((stat, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-4">{stat.label}</span>
              <div className="flex items-end gap-3">
                <span className="text-4xl font-black text-slate-900">{stat.value}</span>
                {stat.change && <span className={`text-xs font-bold ${stat.color} mb-1.5`}>{stat.change}</span>}
                {stat.detail && <span className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase">{stat.detail}</span>}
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
                recentAssessments.map(a => (
                  <tr key={a.id} className="hover:bg-indigo-50/20 transition-colors group cursor-pointer" onClick={() => { setActiveResultId(a.id); setView('individual-results'); }}>
                    <td className="px-10 py-8">
                      <div className="font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{a.employeeName}</div>
                    </td>
                    <td className="px-10 py-8 text-slate-500 text-sm font-medium">
                      {EMPLOYEES_LIST.find(e => e["Associate ID"] === a.employeeId)?.Department || "Corporate"}
                    </td>
                    <td className="px-10 py-8 text-slate-400 text-sm">
                      {new Date(a.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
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

  const renderIndividualForm = () => {
    const section = SECTIONS[currentSectionIdx];
    const isSectionComplete = currentIndividualScores[section.id] &&
      currentIndividualScores[section.id].length === section.questions.length &&
      currentIndividualScores[section.id].every(val => val > 0);

    const isAllComplete = SECTIONS.every(s =>
      currentIndividualScores[s.id] && currentIndividualScores[s.id].length === s.questions.length && currentIndividualScores[s.id].every(val => val > 0)
    );

    const handleScoreChange = (sectionId: number, questionIndex: number, value: number) => {
      setCurrentIndividualScores(prev => {
        const sectionScores = [...(prev[sectionId] || [])];
        while (sectionScores.length < SECTIONS.find(s => s.id === sectionId)!.questions.length) {
          sectionScores.push(0);
        }
        sectionScores[questionIndex] = value;
        return { ...prev, [sectionId]: sectionScores };
      });
    };

    const { percentage, radarData } = calculateResults({ scores: currentIndividualScores });

    return (
      <div className="max-w-[1600px] mx-auto py-8 px-8 animate-in fade-in">
        {renderBackButton('individual-setup')}

        {/* DEV BACKDOOR */}
        <button
          onClick={devFillAssessment}
          className="fixed bottom-8 right-8 z-[100] bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-black px-6 py-4 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          <span className="text-xl">🧪</span>
          <span className="text-xs uppercase tracking-widest">Dev: Auto-Fill</span>
        </button>

        {/* Assessee Info Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center gap-6 mb-8">
          <div className="flex items-center gap-4 border-r border-slate-100 dark:border-slate-800 pr-6">
            <div className="size-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
              {targetEmployee?.Name.charAt(0)}
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Assessee Name</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{targetEmployee?.Name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 border-r border-slate-100 dark:border-slate-800 pr-6">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Department</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{targetEmployee?.Department}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Designation</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{targetEmployee?.Designation}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start relative">
          {/* Main Content - Single Section View */}
          <div className="w-full lg:w-2/3 space-y-8">
            <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-10 shadow-sm min-h-[600px] flex flex-col">
              <div className="mb-10">
                <span className="inline-flex items-center px-3 py-1 rounded-md bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-4">
                  Dimension {currentSectionIdx + 1 < 10 ? `0${currentSectionIdx + 1}` : currentSectionIdx + 1}
                </span>
                <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{section.title}</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-2xl text-lg leading-relaxed">{section.description}</p>
              </div>

              <div className="space-y-12 flex-grow">
                {section.questions.map((q, qIdx) => {
                  const currentScore = currentIndividualScores[section.id]?.[qIdx] || 0;
                  return (
                    <div key={qIdx} className="space-y-6">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">{qIdx + 1}. {q}</h3>
                      <LikertCards
                        name={`q-${section.id}-${qIdx}`}
                        value={currentScore}
                        onChange={(val) => handleScoreChange(section.id, qIdx, val)}
                        examples={section.examples[qIdx]}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Navigation Bar */}
              <div className="flex items-center justify-between mt-16 pt-8 border-t border-slate-50 dark:border-slate-800/50">
                <button
                  onClick={() => setCurrentSectionIdx(prev => Math.max(0, prev - 1))}
                  disabled={currentSectionIdx === 0}
                  className={`flex items-center gap-2 px-8 py-4 font-bold text-sm border-2 rounded-2xl transition-all ${currentSectionIdx === 0
                    ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-900 dark:border-slate-800 dark:hover:text-white'
                    }`}
                >
                  <span className="text-lg">←</span> Previous Criteria
                </button>

                <div className="flex items-center gap-6">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest hidden xl:block">
                    {section.title} • {currentSectionIdx + 1}/10
                  </p>

                  {currentSectionIdx < SECTIONS.length - 1 ? (
                    <button
                      disabled={!isSectionComplete}
                      onClick={() => setCurrentSectionIdx(prev => prev + 1)}
                      className={`px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl flex items-center gap-3 ${isSectionComplete
                        ? 'bg-indigo-600 text-white shadow-indigo-200/50 hover:bg-indigo-700 hover:-translate-y-0.5'
                        : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                        }`}
                    >
                      Next Section <span className="text-lg">→</span>
                    </button>
                  ) : (
                    <button
                      disabled={!isAllComplete}
                      onClick={saveIndividualAssessment}
                      className={`px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl ${isAllComplete
                        ? 'bg-slate-900 text-white shadow-slate-200/50 hover:bg-indigo-600 hover:-translate-y-0.5'
                        : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                        }`}
                    >
                      Finalize Report
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Radar Sidebar */}
          <aside className="w-full lg:w-1/3 static lg:sticky lg:top-28 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm text-center">
              <div className="mb-8">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Live Profile</h4>
                <p className="text-lg font-bold text-slate-900 dark:text-white">Competency Visualization</p>
              </div>

              <div className="flex justify-center mb-8 relative">
                {/* Background decorative glow for the chart */}
                <div className="absolute inset-0 bg-indigo-500/5 blur-[40px] rounded-full pointer-events-none"></div>
                <RadarChart data={radarData} width={320} height={320} />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Average Score</span>
                  <span className="text-xl font-black text-indigo-600">{(percentage / 20).toFixed(1)} / 5.0</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <span className="block text-[9px] font-black text-slate-400 uppercase mb-1">Completion</span>
                    <span className="text-lg font-black text-slate-700 dark:text-slate-200">{percentage}%</span>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-indigo-600">
                    <span className="block text-[9px] font-black text-slate-400 uppercase mb-1">Status</span>
                    <span className="text-xs font-black uppercase tracking-tighter">{isAllComplete ? 'Ready' : 'In Progress'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-800">
                <p className="text-[10px] text-slate-400 leading-relaxed italic font-medium">
                  "Profile updates in real-time as you refine the executive assessment markers."
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  };

  const renderIndividualResults = () => {
    const res = assessments.find(a => a.id === activeResultId) || assessments[0];

    if (!res) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
          <div className="text-center animate-pulse">
            <h2 className="text-2xl font-black mb-4 uppercase tracking-widest">Generating Your Report...</h2>
            <p className="text-slate-400">Syncing assessment data across systems.</p>
          </div>
        </div>
      );
    }

    const { percentage, radarData } = calculateResults({ scores: res.scores });
    const currentArchetype = calculateArchetype(res.scores);

    if (!currentArchetype) return null;

    return (
      <div className="min-h-screen bg-slate-900 text-white animate-in fade-in relative">
        {/* Navigation Bar */}
        <div className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center relative z-10 print:hidden">
          <button
            onClick={() => setView('home')}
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
              onClick={() => resetApp()}
              className="px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-widest text-xs shadow-xl transition-all"
            >
              New Assessment
            </button>
          </div>
        </div>

        {/* Gamified Split-Screen Reveal */}
        <div className="max-w-7xl mx-auto px-6 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 relative z-10 mt-6 lg:min-h-[75vh] items-center">

          {/* Left Column: The Archetype Identity */}
          <div className="space-y-8 animate-in slide-in-from-left-8 duration-700 ease-out">
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-200">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-black">Identity Confirmed</span>
            </div>

            <div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-indigo-300 drop-shadow-sm pb-2">
                {currentArchetype.name}
              </h1>
              <p className="text-xl sm:text-2xl text-indigo-300 mt-6 font-medium italic border-l-4 border-indigo-500 pl-6 py-2 leading-relaxed">
                "{currentArchetype.tagline}"
              </p>
            </div>

            {/* Feedback Grid */}
            <div className="grid grid-cols-1 gap-6 mt-12 pt-8 border-t border-white/10">
              <div className="bg-white/5 backdrop-blur-md rounded-[2rem] p-8 border border-white/10 hover:border-indigo-500/30 transition-colors">
                <h3 className="text-xs uppercase font-black tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                  <span className="text-indigo-400">❖</span> Assessor Evaluation Summary
                </h3>
                <p className="text-slate-300 leading-relaxed font-medium">
                  {currentArchetype.feedback}
                </p>
              </div>
              <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-500/10 backdrop-blur-md rounded-[2rem] p-8 border border-indigo-500/20 hover:border-indigo-400/50 transition-colors">
                <h3 className="text-xs uppercase font-black tracking-widest text-indigo-300 mb-4 flex items-center gap-2">
                  <span className="text-indigo-400">⟡</span> Recommended Action Path
                </h3>
                <p className="text-indigo-100/90 leading-relaxed font-medium">
                  {currentArchetype.developmentPath}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: The Data Matrix */}
          <div className="relative animate-in zoom-in-95 duration-1000 ease-out delay-150">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none scale-150"></div>

            <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-[3rem] p-8 sm:p-12 border border-slate-700/50 shadow-2xl relative">

              {/* Decorative corner elements */}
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

              {/* Quantitative Breakdown Grid (shows all 10) */}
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

        {/* Print-specific styles hidden on screen */}
        <style>{`
            @media print {
               body { 
                  margin: 0; padding: 0; 
                  background-color: white !important; 
                  color: black !important;
                  -webkit-print-color-adjust: exact; 
                  print-color-adjust: exact;
               }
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

  const renderHistory = () => {
    const filteredInd = assessments.filter(a =>
      (historySearchAssessor === '' || a.assessorName.toLowerCase().includes(historySearchAssessor.toLowerCase())) &&
      (historySearchEmployee === '' || a.employeeName.toLowerCase().includes(historySearchEmployee.toLowerCase()))
    );

    const filteredComp = compAssessments.filter(c =>
      (historySearchAssessor === '' || c.assessorName.toLowerCase().includes(historySearchAssessor.toLowerCase())) &&
      (historySearchEmployee === '' || c.employees.some(e => e.name.toLowerCase().includes(historySearchEmployee.toLowerCase())))
    );

    // Aggregation Logic
    let aggregateView = null;
    if (historySearchEmployee.length >= 2) {
      const match = EMPLOYEES_LIST.find(e => e.Name.toLowerCase().includes(historySearchEmployee.toLowerCase()));
      if (match) {
        const empAssessments = assessments.filter(a => a.employeeId === match["Associate ID"]);
        if (empAssessments.length > 1) {
          const avgScores: Record<number, number[]> = {};
          SECTIONS.forEach(s => {
            const sums: number[] = Array(s.questions.length).fill(0);
            empAssessments.forEach(a => {
              const sScores = a.scores[s.id] || [];
              sScores.forEach((v, i) => sums[i] += v);
            });
            avgScores[s.id] = sums.map(s => s / empAssessments.length);
          });
          const { percentage, radarData } = calculateResults({ scores: avgScores });
          aggregateView = (
            <div className="mb-12 bg-indigo-50 p-10 rounded-[3rem] border-2 border-indigo-100 flex flex-col lg:flex-row items-center gap-10">
              <div className="text-center lg:text-left">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Aggregate Talent Profile</span>
                <h4 className="text-3xl font-black text-indigo-900 mt-2">{match.Name}</h4>
                <p className="text-indigo-400 text-sm mt-1">Calculated from {empAssessments.length} unique assessor reviews</p>
                <div className="text-7xl font-black text-indigo-600 mt-6">{percentage}%</div>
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
          <button onClick={() => setView('home')} className="px-8 py-3 border-2 border-slate-200 text-slate-400 font-black text-xs uppercase tracking-widest rounded-2xl">Back</button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <input type="text" placeholder="SEARCH CANDIDATE..." className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl outline-none font-bold text-sm shadow-sm focus:border-indigo-500" value={historySearchEmployee} onChange={(e) => setHistorySearchEmployee(e.target.value)} />
          <input type="text" placeholder="SEARCH ASSESSOR..." className="w-full px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl outline-none font-bold text-sm shadow-sm focus:border-indigo-500" value={historySearchAssessor} onChange={(e) => setHistorySearchAssessor(e.target.value)} />
        </div>

        {aggregateView}

        <div className="space-y-6">
          {filteredComp.map(c => (
            <div key={c.id} className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-xl border border-indigo-800 group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10 text-5xl font-black italic pointer-events-none">COMPARATIVE</div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative">
                <div className="flex-grow">
                  <div className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Group Benchmarking Session</div>
                  <h3 className="text-2xl font-black mb-4">{c.employees.length} Candidates Reviewed</h3>
                  <div className="flex flex-wrap gap-2">{c.employees.map(emp => (<span key={emp.id} className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-bold border border-white/10">{emp.name}</span>))}</div>
                </div>
                <div className="flex flex-col items-end gap-3 shrink-0">
                  <button onClick={() => { setActiveResultId(c.id); setView('comparative-results'); }} className="bg-white text-indigo-900 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50">View Analysis</button>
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
                {filteredInd.map(a => {
                  const { percentage } = calculateResults(a);
                  return (
                    <tr key={a.id} className="hover:bg-indigo-50/20 transition-colors">
                      <td className="px-10 py-8">
                        <div className="font-black text-slate-900">{a.employeeName}</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Assessor: {a.assessorName}</div>
                      </td>
                      <td className="px-10 py-8"><span className="px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest bg-indigo-50 text-indigo-700">{percentage}%</span></td>
                      <td className="px-10 py-8 text-right"><button onClick={() => { setActiveResultId(a.id); setView('individual-results'); }} className="text-slate-900 font-black text-[10px] uppercase border-b-2 border-slate-900 hover:text-indigo-600 hover:border-indigo-600">Report</button></td>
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

  const renderComparativeResults = () => {
    const comp = compAssessments.find(c => c.id === activeResultId) || compAssessments[0];
    if (!comp) return null;

    const employeeReports = comp.employees.map(emp => {
      const scores: Record<number, number[]> = {};
      const sectionRankings: Record<number, number> = {};
      SECTIONS.forEach(s => {
        const ranking = comp.rankings[s.id] || [];
        const rankIndex = ranking.indexOf(emp.id);
        const rank = rankIndex === -1 ? ranking.length : rankIndex + 1;
        scores[s.id] = [getScoreForRank(rank, ranking.length)];
        sectionRankings[s.id] = rank;
      });
      return { ...emp, results: calculateResults({ scores }), rankings: sectionRankings };
    });

    // Group Combined Radar Data
    const groupRadarData = SECTIONS.map(s => {
      const avgVal = employeeReports.reduce((acc, curr) => acc + curr.results.radarData.find(r => r.id === s.id)!.value, 0) / employeeReports.length;
      return { axis: s.title, value: avgVal };
    });

    return (
      <div className="max-w-7xl mx-auto py-12 px-4 animate-in fade-in">
        <div className="flex justify-between items-center mb-16">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Benchmarking Report</h2>
            <p className="text-slate-400 text-sm mt-2">Relative Ranking Session by {comp.assessorName}</p>
          </div>
          <button onClick={() => setView('home')} className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Exit</button>
        </div>

        {/* Combined Group Overview */}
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

        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {employeeReports.map(report => (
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
                {SECTIONS.map(s => (
                  <div key={s.id} className="flex justify-between items-center bg-slate-50 px-4 py-2.5 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-500 truncate mr-2">{s.title}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-black text-slate-900">#{report.rankings[s.id]}</span>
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



  const renderIndividualSetup = () => (
    <div className="max-w-4xl mx-auto px-4 py-16">
      {renderBackButton('home')}
      <div className="grid gap-8">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Assessor</div>
          <h3 className="text-2xl font-black text-slate-900 mb-6">Who are you?</h3>
          <EmployeeSearch onSelect={(e) => setAssessor(e)} placeholder="Search your name..." />
          {assessor && (
            <div className="mt-6 p-6 bg-slate-50 rounded-2xl border border-indigo-100 animate-in fade-in slide-in-from-top-2">
              <div className="font-black text-slate-900">{assessor.Name}</div>
              <div className="text-sm text-slate-500">{assessor.Designation} • {assessor.Department}</div>
            </div>
          )}
        </div>

        {assessor && (
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Candidate</div>
            <h3 className="text-2xl font-black text-slate-900 mb-6">Who are you assessing?</h3>
            <EmployeeSearch onSelect={(e) => setTargetEmployee(e)} placeholder="Search candidate name..." />
            {targetEmployee && (
              <div className="mt-6 p-6 bg-slate-50 rounded-2xl border border-indigo-100 animate-in fade-in slide-in-from-top-2">
                <div className="font-black text-slate-900">{targetEmployee.Name}</div>
                <div className="text-sm text-slate-500">{targetEmployee.Designation} • {targetEmployee.Department}</div>
              </div>
            )}
          </div>
        )}

        {assessor && targetEmployee && (
          <button
            onClick={() => setView('manual')}
            className="py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-widest hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-200/50 animate-in fade-in slide-in-from-top-6 duration-700"
          >
            Review Grading Manual
          </button>
        )}
      </div>
    </div>
  );

  const renderComparativeSetup = () => (
    <div className="max-w-2xl mx-auto py-12 px-4">
      {renderBackButton('home')}
      <div className="bg-white p-12 rounded-[3rem] shadow-xl border border-slate-100">
        <h2 className="text-3xl font-black text-slate-900 mb-2">Group Setup</h2>
        <div className="space-y-8 mt-10">
          <EmployeeSearch label="Lead Assessor" onSelect={setAssessor} />
          <div className="border-t border-slate-100 pt-8">
            <EmployeeSearch label="Candidate Selection (2-10)" placeholder="Add candidates..." excludeIds={targetEmployees.map(e => e["Associate ID"])} onSelect={(e) => setTargetEmployees(prev => [...prev, e].slice(0, 10))} />
          </div>
          <div className="space-y-3">
            {targetEmployees.map(e => (
              <div key={e["Associate ID"]} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group">
                <div className="font-black text-slate-900 text-sm">{e.Name}</div>
                <button onClick={() => setTargetEmployees(prev => prev.filter(x => x["Associate ID"] !== e["Associate ID"]))} className="text-slate-300 hover:text-red-500 transition-colors px-3 text-lg">✕</button>
              </div>
            ))}
          </div>
          {assessor && targetEmployees.length >= 2 && <button onClick={() => { setCompStep(0); setCompRankings({}); setActiveResultId(null); setView('comparative-drag'); }} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl">Start Relative Ranking</button>}
        </div>
      </div>
    </div>
  );

  const renderComparativeDrag = () => {
    const currentSection = SECTIONS[compStep];
    const sectionEmployees = compRankings[currentSection.id] ? compRankings[currentSection.id].map(id => targetEmployees.find(e => e["Associate ID"] === id)!) : targetEmployees;
    const handleMove = (index: number, direction: 'up' | 'down') => {
      const newOrder = [...sectionEmployees];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newOrder.length) return;
      [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
      setCompRankings(prev => ({ ...prev, [currentSection.id]: newOrder.map(e => e["Associate ID"]) }));
    };
    const nextStep = () => {
      if (!compRankings[currentSection.id]) setCompRankings(prev => ({ ...prev, [currentSection.id]: sectionEmployees.map(e => e["Associate ID"]) }));
      if (compStep < SECTIONS.length - 1) setCompStep(prev => prev + 1);
      else saveComparativeAssessment();
    };

    return (
      <div className="max-w-xl mx-auto py-12 px-4 animate-in fade-in">
        {renderBackButton('comparative-setup')}
        <header className="text-center mb-12">
          <div className="inline-block px-5 py-2 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-4">Dimension {compStep + 1} / 10</div>
          <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">{currentSection.title}</h2>
          <p className="text-slate-400 text-sm italic">Drag candidates to rank relative performance.</p>
        </header>
        <div className="space-y-4 mb-16">
          {sectionEmployees.map((e, idx) => (
            <div key={e["Associate ID"]} className="flex items-center bg-white p-6 rounded-[2rem] shadow-sm border-2 border-slate-50 group hover:border-indigo-400 transition-all cursor-default">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black mr-6 text-sm shadow-lg">#{idx + 1}</div>
              <div className="flex-grow font-black text-slate-900 text-lg leading-none">{e.Name}</div>
              <div className="flex items-center gap-2">
                <button disabled={idx === 0} onClick={() => handleMove(idx, 'up')} className="p-3 hover:bg-slate-50 rounded-2xl disabled:opacity-0 text-slate-300 hover:text-indigo-600 transition-all">▲</button>
                <button disabled={idx === sectionEmployees.length - 1} onClick={() => handleMove(idx, 'down')} className="p-3 hover:bg-slate-50 rounded-2xl disabled:opacity-0 text-slate-300 hover:text-indigo-600 transition-all">▼</button>
              </div>
            </div>
          ))}
        </div>
        <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-xl border-t border-slate-200 p-8 z-50">
          <div className="max-w-xl mx-auto flex gap-4">
            {compStep > 0 && <button onClick={() => setCompStep(prev => prev - 1)} className="flex-1 bg-white text-slate-600 py-5 rounded-2xl font-black text-xs uppercase border-2 border-slate-100">Back</button>}
            <button onClick={nextStep} className="flex-[2] bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase hover:bg-indigo-600 shadow-2xl transition-all">{compStep === SECTIONS.length - 1 ? 'Finalize Comparison' : 'Confirm & Proceed'}</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/30 font-sans text-slate-900">
      <nav className="sticky top-0 z-[60] w-full bg-white/70 backdrop-blur-2xl border-b border-slate-200/50 px-4">
        <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => setView('home')}>
              <div className="w-11 h-11 bg-slate-900 rounded-[1rem] flex items-center justify-center text-white font-black text-lg group-hover:rotate-12 transition-transform shadow-lg">PA</div>
              <span className="font-black text-slate-900 tracking-tighter text-2xl">PRO<span className="text-indigo-600">ACCESS</span></span>
            </div>

            {view === 'individual-form' && (
              <>
                <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
                <div className="hidden md:flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progress</span>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Step {currentSectionIdx + 1} of 10</span>
                  </div>
                  <div className="w-48 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                    <div className="bg-indigo-600 h-full transition-all duration-500" style={{ width: `${(currentSectionIdx + 1) * 10}%` }}></div>
                  </div>
                </div>
              </>
            )}
          </div>

          <button onClick={() => setView('history')} className="text-[10px] font-black text-slate-500 hover:text-indigo-600 uppercase tracking-[0.2em]">Stored Archives</button>
        </div>
      </nav>
      <main className="pb-32">
        {view === 'home' && renderHome()}
        {view === 'individual-setup' && renderIndividualSetup()}
        {view === 'manual' && renderManual()}
        {view === 'individual-form' && renderIndividualForm()}
        {view === 'individual-results' && renderIndividualResults()}
        {view === 'history' && renderHistory()}
        {view === 'comparative-setup' && renderComparativeSetup()}
        {view === 'comparative-drag' && renderComparativeDrag()}
        {view === 'comparative-results' && renderComparativeResults()}
      </main>
    </div>
  );
}
