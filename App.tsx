
import React, { useState, useEffect } from 'react';
import { SECTIONS, LIKERT_SCALE, EMPLOYEES_LIST } from './constants';
import { Employee, AssessmentData, ComparativeAssessmentData } from './types';
import { calculateArchetype } from './archetypes';
import { EmployeeSearch } from './components/EmployeeSearch';
import { RadarChart } from './components/RadarChart';

type View = 'home' | 'individual-setup' | 'manual' | 'individual-form' | 'individual-results' | 'history' | 'comparative-setup' | 'comparative-drag' | 'comparative-results';



export default function App() {
  const [view, setView] = useState<View>('home');
  const [assessments, setAssessments] = useState<AssessmentData[]>([]);
  const [compAssessments, setCompAssessments] = useState<ComparativeAssessmentData[]>([]);

  useEffect(() => {
    fetch('/api/assessments')
      .then(res => res.json())
      .then(data => setAssessments(data))
      .catch(err => console.error('Failed to fetch individual assessments', err));

    fetch('/api/comparative')
      .then(res => res.json())
      .then(data => setCompAssessments(data))
      .catch(err => console.error('Failed to fetch comparative assessments', err));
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



  const saveIndividualAssessment = () => {
    if (!assessor || !targetEmployee) return;
    const newAssessment: AssessmentData = {
      id: crypto.randomUUID(),
      assessorId: assessor["Associate ID"],
      assessorName: assessor.Name,
      employeeId: targetEmployee["Associate ID"],
      employeeName: targetEmployee.Name,
      scores: currentIndividualScores,
      timestamp: Date.now(),
      type: 'individual'
    };
    setAssessments(prev => [newAssessment, ...prev]);
    setActiveResultId(newAssessment.id);
    setView('individual-results');

    fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAssessment)
    }).catch(err => console.error('Error saving individual assessment', err));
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

  const calculateResults = (data: Partial<AssessmentData>) => {
    let totalScore = 0;
    let maxScore = 0;
    const sectionAverages = SECTIONS.map(s => {
      const scores = data.scores?.[s.id] || [];
      const sum = scores.reduce((a, b) => a + b, 0);
      const avg = scores.length > 0 ? sum / scores.length : 0;
      totalScore += sum;
      maxScore += (scores.length || 1) * 5;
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
    <div className="max-w-6xl mx-auto px-4 py-16">
      <header className="mb-16 text-center">
        <div className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black uppercase tracking-[0.2em] mb-4">Enterprise Edition</div>
        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight">MBM ProAccess</h1>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto leading-relaxed">Executive talent benchmarking & assessment platform.</p>
      </header>
      <div className="grid md:grid-cols-3 gap-8">
        {[
          { id: 'individual-setup', title: 'Individual', subtitle: 'Detailed Review', desc: '10-dimension evaluation of a specific candidate.', icon: '👤' },
          { id: 'comparative-setup', title: 'Comparative', subtitle: 'Relative Ranking', desc: 'Benchmark multiple candidates together.', icon: '📊' },
          { id: 'history', title: 'Archive', subtitle: 'History & Analytics', desc: 'Access stored records and cross-assessor data.', icon: '📜' }
        ].map(card => (
          <button key={card.id} onClick={() => setView(card.id as View)} className="group relative bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-2xl transition-all text-left flex flex-col h-full overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl font-black">{card.icon}</div>
            <div className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">{card.subtitle}</div>
            <h3 className="text-2xl font-black text-slate-900 mb-4">{card.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{card.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );

  // FIX: Added the missing renderIndividualForm function
  const renderIndividualForm = () => {
    const isComplete = SECTIONS.every(s =>
      currentIndividualScores[s.id] && currentIndividualScores[s.id].length === s.questions.length
    );

    const handleScoreChange = (sectionId: number, questionIndex: number, value: number) => {
      setCurrentIndividualScores(prev => {
        const sectionScores = [...(prev[sectionId] || [])];
        // Ensure array is padded if some scores were skipped
        while (sectionScores.length < SECTIONS.find(s => s.id === sectionId)!.questions.length) {
          sectionScores.push(0);
        }
        sectionScores[questionIndex] = value;
        return { ...prev, [sectionId]: sectionScores };
      });
    };

    return (
      <div className="max-w-4xl mx-auto py-12 px-4 animate-in fade-in">
        {renderBackButton('individual-setup')}
        <div className="mb-10">
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Assessment Form</h2>
          <p className="text-slate-500 mt-2 font-bold uppercase text-xs tracking-widest">
            Assessing <span className="text-indigo-600">{targetEmployee?.Name}</span>
          </p>
        </div>

        <div className="space-y-12">
          {SECTIONS.map((section) => (
            <section key={section.id} className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-10 border-b border-slate-50 bg-slate-50/30">
                <h3 className="text-2xl font-black text-slate-900 mb-2">{section.title}</h3>
                <p className="text-slate-500 text-sm italic">{section.description}</p>
              </div>
              <div className="p-10 space-y-10">
                {section.questions.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-6">
                    <p className="text-slate-700 font-bold">{q}</p>
                    <div className="grid grid-cols-5 gap-3">
                      {LIKERT_SCALE.map((scale, sIdx) => (
                        <div key={scale.value} className="flex flex-col h-full">
                          <button
                            onClick={() => handleScoreChange(section.id, qIdx, scale.value)}
                            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all h-20 ${currentIndividualScores[section.id]?.[qIdx] === scale.value
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg'
                              : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-200'
                              }`}
                          >
                            <span className="text-xl font-black mb-1">{scale.value}</span>
                            <span className="text-[8px] font-black uppercase tracking-widest text-center leading-tight">
                              {scale.label}
                            </span>
                          </button>
                          {section.examples && section.examples[qIdx] && (
                            <div className={`mt-3 p-3 rounded-xl text-[10px] leading-relaxed italic transition-colors h-24 overflow-y-auto ${currentIndividualScores[section.id]?.[qIdx] === scale.value
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                              : 'bg-slate-50 text-slate-500 border border-transparent'
                              }`}>
                              {section.examples[qIdx][sIdx]}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl flex justify-between items-center">
          <div className="text-sm font-bold text-slate-400">
            {isComplete ? 'All dimensions evaluated' : 'Please complete all dimensions to finalize'}
          </div>
          <button
            disabled={!isComplete}
            onClick={saveIndividualAssessment}
            className={`px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${isComplete ? 'bg-slate-900 text-white shadow-2xl hover:bg-indigo-600' : 'bg-slate-100 text-slate-300 cursor-not-allowed'
              }`}
          >
            Finalize Report
          </button>
        </div>
      </div>
    );
  };

  const renderIndividualResults = () => {
    const res = assessments.find(a => a.id === activeResultId) || assessments[0];
    if (!res) return null;
    const { percentage, radarData } = calculateResults(res);
    const archetype = calculateArchetype(res.scores);

    return (
      <div className="max-w-5xl mx-auto py-12 px-4 animate-in zoom-in-95">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900">Assessment Insight</h2>
            <p className="text-slate-400 text-sm">Employee: {res.employeeName}</p>
          </div>
          <button onClick={() => setView('home')} className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Return Home</button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-indigo-900 text-white p-12 rounded-[3rem] shadow-2xl flex flex-col items-center justify-center text-center">
            <h3 className="text-xs font-black text-indigo-300 mb-4 uppercase tracking-[0.4em]">Index Score</h3>
            <div className="text-[10rem] font-black leading-none mb-6 tabular-nums">{percentage}%</div>
          </div>
          <div className="bg-white p-6 rounded-[3rem] shadow-sm border border-slate-100 flex items-center justify-center">
            <RadarChart data={radarData} width={400} height={400} />
          </div>
        </div>

        <div className="bg-slate-900 text-white rounded-[2.5rem] shadow-2xl overflow-hidden mb-12">
          <div className="p-10 border-b border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl font-black pointer-events-none">⭐</div>
            <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Leadership Archetype</h3>
            <h2 className="text-4xl font-black mb-3">{archetype.name}</h2>
            <p className="text-lg text-slate-300 italic font-serif">"{archetype.tagline}"</p>
          </div>
          <div className="p-10 grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-sm font-black text-indigo-300 uppercase tracking-widest mb-3">Narrative Feedback</h4>
              <p className="text-slate-300 leading-relaxed text-sm">{archetype.feedback}</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h4 className="text-sm font-black text-emerald-400 uppercase tracking-widest mb-3">Development Path</h4>
              <p className="text-slate-300 leading-relaxed text-sm">{archetype.developmentPath}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <div className="px-10 py-6 border-b border-slate-50 bg-slate-50/50">
            <h3 className="font-black text-sm uppercase tracking-widest">Dimension Scoring Detail</h3>
          </div>
          <div className="p-10 grid gap-6 sm:grid-cols-2">
            {radarData.map(d => (
              <div key={d.axis} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-sm font-bold text-slate-600">{d.axis}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-black text-indigo-600">{d.value.toFixed(1)}</span>
                  <span className="text-xs text-slate-400 font-bold">/ 5.0</span>
                </div>
              </div>
            ))}
          </div>
        </div>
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
          <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => setView('home')}>
            <div className="w-11 h-11 bg-slate-900 rounded-[1rem] flex items-center justify-center text-white font-black text-lg group-hover:rotate-12 transition-transform shadow-lg">PA</div>
            <span className="font-black text-slate-900 tracking-tighter text-2xl">PRO<span className="text-indigo-600">ACCESS</span></span>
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
