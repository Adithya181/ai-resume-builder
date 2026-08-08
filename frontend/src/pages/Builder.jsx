import { useState, useRef, useEffect } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/axios';
import ResumeForm from '../components/ResumeForm';
import ResumePreview from '../components/ResumePreview';

const emptyResume = {
  personalInfo: { name: '', email: '', phone: '', location: '', linkedin: '', github: '' },
  summary: '',
  experience: [{ company: '', position: '', startDate: '', endDate: '', description: '' }],
  education: [{ school: '', degree: '', field: '', startDate: '', endDate: '' }],
  skills: ['React', 'Node.js', 'JavaScript', 'REST APIs', 'MongoDB'],
  projects: [{ name: '', description: '', technologies: '', link: '' }],
  template: 'modern'
};

const sampleJD = `Senior Full Stack Software Engineer (React / Node.js)
We are looking for a Software Engineer to design, build, and maintain high-performance web APIs and React frontends.
Requirements:
- 3+ years experience with React 18+, Node.js, and TypeScript.
- Strong knowledge of REST APIs, GraphQL, and component architecture.
- Experience with database optimization (MongoDB / PostgreSQL) and state management.
- Unit testing experience with Jest or Cypress.`;

const sampleBullet = "Built REST APIs for user authentication and handled database operations in MongoDB.";

export default function Builder() {
  const [resumeData, setResumeData] = useState(emptyResume);
  const [resumeId, setResumeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  
  // AI Suite State
  const [showAIModal, setShowAIModal] = useState(false);
  const [activeAITab, setActiveAITab] = useState('audit'); // 'audit' | 'jd' | 'bullet' | 'cover'
  const [aiError, setAiError] = useState('');

  // 1. Audit State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAuditResult, setAiAuditResult] = useState(null);

  // 2. JD Matcher State
  const [jdInput, setJdInput] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Software Engineer');
  const [jdLoading, setJdLoading] = useState(false);
  const [jdResult, setJdResult] = useState(null);

  // 3. Bullet Rewriter State
  const [bulletInput, setBulletInput] = useState('');
  const [bulletLoading, setBulletLoading] = useState(false);
  const [bulletOptions, setBulletOptions] = useState(null);

  // 4. Cover Letter State
  const [coverRole, setCoverRole] = useState('Full Stack Engineer');
  const [coverCompany, setCoverCompany] = useState('Tech Solutions Inc.');
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverResult, setCoverResult] = useState(null);

  const printRef = useRef();
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = new URLSearchParams(location.search).get('new');

  useEffect(() => {
    if (isNew) {
      setResumeData(emptyResume);
      setResumeId(null);
      return;
    }
    if (id) {
      setResumeId(id);
      const loadResume = async () => {
        try {
          const res = await apiClient.get(`/api/resume/${id}`);
          if (res.data) {
            setResumeData(res.data);
            setResumeId(res.data._id);
          }
        } catch (err) {
          console.error('Failed to load resume:', err);
        }
      };
      loadResume();
    }
  }, [id, isNew]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (resumeId) {
        await apiClient.put(`/api/resume/${resumeId}`, resumeData);
      } else {
        const res = await apiClient.post('/api/resume', resumeData);
        setResumeId(res.data._id);
        navigate(`/builder/${res.data._id}`, { replace: true });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Save failed:', err);
    }
    setSaving(false);
  };

  // AI Feature Handlers
  const handleRunAudit = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/suggest', { resumeData });
      setAiAuditResult(res.data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Audit analysis failed. Please try again.');
    }
    setAiLoading(false);
  };

  const handleRunJDMatch = async (overrideJD) => {
    const textToMatch = overrideJD || jdInput || sampleJD;
    if (!jdInput && !overrideJD) setJdInput(sampleJD);
    setJdLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/match-jd', {
        resumeData,
        jobDescription: textToMatch,
        targetRole: targetRole || 'Full Stack Software Engineer'
      });
      setJdResult(res.data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Job Description matching failed.');
    }
    setJdLoading(false);
  };

  const handleRunBulletRewrite = async (overrideBullet) => {
    const defaultBullet = resumeData.experience?.[0]?.description || sampleBullet;
    const textToRewrite = overrideBullet || bulletInput || defaultBullet;
    if (!bulletInput && !overrideBullet) setBulletInput(defaultBullet);
    setBulletLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/rewrite-bullet', {
        bulletText: textToRewrite,
        roleContext: targetRole || 'Software Engineer'
      });
      setBulletOptions(res.data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Bullet point rewrite failed.');
    }
    setBulletLoading(false);
  };

  const handleRunCoverLetter = async () => {
    const role = coverRole || resumeData.experience?.[0]?.position || 'Full Stack Engineer';
    const company = coverCompany || 'Tech Solutions Inc.';
    if (!coverRole) setCoverRole(role);
    if (!coverCompany) setCoverCompany(company);

    setCoverLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/cover-letter', {
        resumeData,
        jobTitle: role,
        companyName: company,
        jobDescription: jdInput || sampleJD
      });
      setCoverResult(res.data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Cover letter generation failed.');
    }
    setCoverLoading(false);
  };

  const switchAITab = (tabId) => {
    setActiveAITab(tabId);
    setShowAIModal(true);
    setAiError('');

    if (tabId === 'audit' && !aiAuditResult && !aiLoading) {
      handleRunAudit();
    } else if (tabId === 'jd') {
      const jd = jdInput || sampleJD;
      if (!jdInput) setJdInput(jd);
      if (!jdResult && !jdLoading) handleRunJDMatch(jd);
    } else if (tabId === 'bullet') {
      const bullet = bulletInput || resumeData.experience?.[0]?.description || sampleBullet;
      if (!bulletInput) setBulletInput(bullet);
      if (!bulletOptions && !bulletLoading) handleRunBulletRewrite(bullet);
    } else if (tabId === 'cover') {
      if (!coverResult && !coverLoading) handleRunCoverLetter();
    }
  };

  // Helper to insert rewritten bullet into experience[0]
  const applyBulletToResume = (rewrittenText) => {
    setResumeData(prev => {
      const updatedExp = [...prev.experience];
      if (updatedExp.length > 0) {
        const currentDesc = updatedExp[0].description || '';
        updatedExp[0].description = currentDesc ? `${currentDesc}\n• ${rewrittenText}` : `• ${rewrittenText}`;
      } else {
        updatedExp.push({ company: 'Company', position: 'Developer', description: `• ${rewrittenText}` });
      }
      return { ...prev, experience: updatedExp };
    });
    alert('✅ Bullet point added to your first work experience entry!');
  };

  // High Fidelity PDF Download / Print
  const handleExportPDF = () => {
    const content = printRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${resumeData.personalInfo?.name || 'Resume'}_CV</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
          <style>
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; font-family: 'Plus Jakarta Sans', sans-serif; }
            body { margin: 0; padding: 12mm 15mm; background: white; color: black; }
            @page { size: A4 portrait; margin: 0; }
          </style>
        </head>
        <body>
          <div class="resume-paper">${content}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 400);
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Top Navbar Header */}
      <div className="bg-white dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 sticky top-14 z-40 px-6 py-3.5 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/dashboard')}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 text-xs font-semibold transition"
            >
              ← Dashboard
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white tracking-wide truncate max-w-xs sm:max-w-md">
              {resumeData.personalInfo?.name ? `📄 ${resumeData.personalInfo.name}'s Resume` : '📄 Untitled Resume'}
            </span>
            {saved && (
              <span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-semibold animate-fade-in">
                ✓ Saved
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button 
              onClick={() => switchAITab('audit')}
              className="bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-500/20 flex items-center gap-1.5"
            >
              <span>🤖</span> AI Copilot Suite
            </button>
            <button 
              onClick={handleSave} 
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-md"
            >
              {saving ? 'Saving...' : '💾 Save'}
            </button>
            <button 
              onClick={handleExportPDF}
              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
            >
              <span>⬇️</span> PDF Export
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Quick AI Feature Action Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 mb-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🤖</span>
            <div>
              <h3 className="text-sm font-bold">Resumify AI Optimization Suite</h3>
              <p className="text-[11px] text-slate-300">Run automated ATS health checks, match job descriptions, rewrite bullet points, and generate cover letters.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <button 
              onClick={() => switchAITab('audit')}
              className="flex-1 lg:flex-none bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-md whitespace-nowrap flex items-center justify-center gap-1"
            >
              📊 ATS Audit & Score
            </button>
            <button 
              onClick={() => switchAITab('jd')}
              className="flex-1 lg:flex-none bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-md whitespace-nowrap flex items-center justify-center gap-1"
            >
              🎯 JD Keyword Matcher
            </button>
            <button 
              onClick={() => switchAITab('bullet')}
              className="flex-1 lg:flex-none bg-purple-600 hover:bg-purple-700 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-md whitespace-nowrap flex items-center justify-center gap-1"
            >
              ⚡ STAR Bullet Rewriter
            </button>
            <button 
              onClick={() => switchAITab('cover')}
              className="flex-1 lg:flex-none bg-pink-600 hover:bg-pink-700 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-md whitespace-nowrap flex items-center justify-center gap-1"
            >
              ✉️ Cover Letter Generator
            </button>
          </div>
        </div>

        {/* Main Split Screen Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Form Details Column */}
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl h-fit">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <span>✏️</span> Resume Details Editor
            </h2>
            <ResumeForm resumeData={resumeData} setResumeData={setResumeData} />
          </div>

          {/* Live Preview Column */}
          <div className="lg:sticky lg:top-36 h-fit">
            <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">👁️ Real-Time Live Preview</span>
                <span className="text-[10px] text-slate-500 font-normal">A4 Paper Layout</span>
              </h2>
              <ResumePreview resumeData={resumeData} setResumeData={setResumeData} printRef={printRef} />
            </div>
          </div>

        </div>
      </div>

      {/* AI Suite Overlay Modal */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-slate-100 dark:bg-slate-950 p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-lg shadow-md text-white">
                  🤖
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resumify AI Copilot Suite</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">ATS Audit, JD Matcher, STAR Rewriter & Cover Letter Generator</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAIModal(false)}
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center text-sm transition"
              >
                ✕
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-6 gap-2 pt-3 overflow-x-auto">
              {[
                { id: 'audit', label: '📊 ATS Audit & Score' },
                { id: 'jd', label: '🎯 JD Keyword Matcher' },
                { id: 'bullet', label: '⚡ STAR Bullet Rewriter' },
                { id: 'cover', label: '✉️ Cover Letter Generator' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => switchAITab(tab.id)}
                  className={`pb-3 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                    activeAITab === tab.id
                      ? 'border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Error Banner if any */}
            {aiError && (
              <div className="mx-6 mt-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-xl text-xs flex items-center justify-between">
                <span>⚠️ {aiError}</span>
                <button onClick={() => setAiError('')} className="font-bold">✕</button>
              </div>
            )}

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-slate-800 dark:text-slate-200">
              
              {/* TAB 1: ATS Audit & Suggestions */}
              {activeAITab === 'audit' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <p className="text-slate-600 dark:text-slate-400">Evaluate overall resume strength and ATS parsing compatibility.</p>
                    <button 
                      onClick={handleRunAudit} 
                      disabled={aiLoading}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl transition shadow-md"
                    >
                      {aiLoading ? 'Analyzing...' : '🔄 Re-Run Audit'}
                    </button>
                  </div>

                  {aiLoading ? (
                    <div className="text-center py-12 space-y-3">
                      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-indigo-600 dark:text-indigo-400 font-semibold">Running AI ATS Inspection...</p>
                    </div>
                  ) : aiAuditResult ? (
                    <div className="space-y-6">
                      {/* Score Metrics */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                          <div className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400 mb-1">{aiAuditResult.score || 85}</div>
                          <div className="text-slate-600 dark:text-slate-400 font-medium">Overall Score</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                          <div className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">{aiAuditResult.atsReadabilityScore || 90}</div>
                          <div className="text-slate-600 dark:text-slate-400 font-medium">ATS Readability</div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                          <div className="text-4xl font-extrabold text-purple-600 dark:text-purple-400 mb-1">{aiAuditResult.impactScore || 80}</div>
                          <div className="text-slate-600 dark:text-slate-400 font-medium">Action Impact</div>
                        </div>
                      </div>

                      {/* Overview Summary */}
                      {aiAuditResult.summaryOverview && (
                        <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-2xl text-indigo-800 dark:text-indigo-300">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-1">💡 Executive Summary:</span>
                          {aiAuditResult.summaryOverview}
                        </div>
                      )}

                      {/* Missing Keywords */}
                      {aiAuditResult.missingKeywords?.length > 0 && (
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white mb-2">Recommended Keywords to Add:</h4>
                          <div className="flex flex-wrap gap-2">
                            {aiAuditResult.missingKeywords.map((kw, i) => (
                              <span key={i} className="bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 px-3 py-1 rounded-xl font-medium">
                                + {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Section Suggestions */}
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white mb-3">Actionable Improvement Suggestions:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {aiAuditResult.suggestions?.map((item, i) => (
                            <div key={i} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 font-bold uppercase text-[10px] px-2.5 py-0.5 rounded-full">
                                  {item.type}
                                </span>
                                <span className="text-rose-600 dark:text-rose-400 font-mono text-[10px] uppercase font-bold">
                                  {item.severity || 'recommended'}
                                </span>
                              </div>
                              <p className="text-rose-600 dark:text-rose-400 font-medium">⚠️ {item.issue}</p>
                              <p className="text-emerald-700 dark:text-emerald-400 font-medium">✅ {item.fix}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* TAB 2: Job Description Matcher */}
              {activeAITab === 'jd' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400 text-xs">Compare your resume against a target job listing.</span>
                    <button 
                      onClick={() => setJdInput(sampleJD)}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-[11px]"
                    >
                      ✨ Load Sample Tech Job Description
                    </button>
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">Target Job Role</label>
                    <input 
                      type="text"
                      placeholder="e.g. Senior Full Stack Engineer"
                      value={targetRole}
                      onChange={e => setTargetRole(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">Paste Job Description</label>
                    <textarea 
                      rows={5}
                      placeholder="Paste the full job posting details here..."
                      value={jdInput}
                      onChange={e => setJdInput(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-4 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button 
                    onClick={handleRunJDMatch}
                    disabled={jdLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl transition shadow-md flex items-center gap-2"
                  >
                    {jdLoading ? 'Analyzing Match...' : '🎯 Calculate Job Match %'}
                  </button>

                  {jdLoading && (
                    <div className="text-center py-6 text-indigo-600 dark:text-indigo-400 font-medium">
                      <span>⏳ Analyzing skill overlaps and keyword density...</span>
                    </div>
                  )}

                  {jdResult && (
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4 mt-6">
                      <div className="flex items-center gap-4">
                        <div className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">{jdResult.matchPercentage}%</div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">Match Rating Score</h4>
                          <p className="text-slate-600 dark:text-slate-400">{jdResult.keywordMatchDetails}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div>
                          <h5 className="font-bold text-emerald-600 dark:text-emerald-400 mb-2">Matching Skills Found:</h5>
                          <div className="flex flex-wrap gap-1.5">
                            {jdResult.matchingSkills?.map((s, i) => (
                              <span key={i} className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2.5 py-1 rounded-lg font-medium">
                                ✓ {s}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h5 className="font-bold text-rose-600 dark:text-rose-400 mb-2">Missing Skills from JD:</h5>
                          <div className="flex flex-wrap gap-1.5">
                            {jdResult.missingSkills?.map((s, i) => (
                              <span key={i} className="bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 px-2.5 py-1 rounded-lg font-medium">
                                ✗ {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {jdResult.tailoredRecommendations?.length > 0 && (
                        <div className="pt-2">
                          <h5 className="font-bold text-indigo-600 dark:text-indigo-400 mb-1">Tailored Recommendations:</h5>
                          <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                            {jdResult.tailoredRecommendations.map((rec, i) => (
                              <li key={i}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: STAR Bullet Rewriter */}
              {activeAITab === 'bullet' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400 text-xs">Transform weak bullet points into metric-driven STAR achievements.</span>
                    <button 
                      onClick={() => setBulletInput(sampleBullet)}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-[11px]"
                    >
                      ✨ Load Sample Bullet
                    </button>
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">Enter Raw Bullet Point</label>
                    <textarea 
                      rows={3}
                      placeholder="e.g. Worked on development features and fixed backend bugs."
                      value={bulletInput}
                      onChange={e => setBulletInput(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-4 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button 
                    onClick={handleRunBulletRewrite}
                    disabled={bulletLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl transition shadow-md flex items-center gap-2"
                  >
                    {bulletLoading ? 'Rewriting with STAR Method...' : '⚡ Generate Impactful Bullet Options'}
                  </button>

                  {bulletLoading && (
                    <div className="text-center py-6 text-indigo-600 dark:text-indigo-400 font-medium">
                      <span>⚡ Optimizing action verbs and impact metrics...</span>
                    </div>
                  )}

                  {bulletOptions?.options && (
                    <div className="space-y-3 mt-6">
                      <h4 className="font-bold text-slate-900 dark:text-white">Select a Rewritten Bullet Point:</h4>
                      {bulletOptions.options.map((opt, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-2">
                          <span className="bg-purple-500/20 text-purple-700 dark:text-purple-400 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
                            {opt.style}
                          </span>
                          <p className="text-slate-900 dark:text-white font-medium text-xs">{opt.rewritten}</p>
                          <div className="flex gap-2 pt-1">
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(opt.rewritten);
                                alert('Copied bullet point to clipboard!');
                              }}
                              className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 text-[10px] font-semibold px-3 py-1.5 rounded-lg transition"
                            >
                              📋 Copy Text
                            </button>
                            <button 
                              onClick={() => applyBulletToResume(opt.rewritten)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition shadow-sm"
                            >
                              📥 Apply to Resume
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: Cover Letter Generator */}
              {activeAITab === 'cover' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-slate-400 text-xs">Synthesize a customized cover letter for targeted job applications.</span>
                    <button 
                      onClick={() => {
                        setCoverRole('Full Stack Engineer');
                        setCoverCompany('Stripe');
                      }}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-[11px]"
                    >
                      ✨ Auto-Fill Target Details
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold mb-1 text-slate-900 dark:text-white">Target Job Title</label>
                      <input 
                        type="text"
                        placeholder="e.g. Senior Full Stack Developer"
                        value={coverRole}
                        onChange={e => setCoverRole(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-slate-900 dark:text-white">Target Company Name</label>
                      <input 
                        type="text"
                        placeholder="e.g. Stripe"
                        value={coverCompany}
                        onChange={e => setCoverCompany(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={handleRunCoverLetter}
                    disabled={coverLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl transition shadow-md flex items-center gap-2"
                  >
                    {coverLoading ? 'Synthesizing Cover Letter...' : '✉️ Generate Cover Letter'}
                  </button>

                  {coverLoading && (
                    <div className="text-center py-6 text-indigo-600 dark:text-indigo-400 font-medium">
                      <span>✉️ Writing custom 3-paragraph cover letter...</span>
                    </div>
                  )}

                  {coverResult?.coverLetterText && (
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4 mt-6">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900 dark:text-white">Generated Cover Letter:</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(coverResult.coverLetterText);
                            alert('Copied Cover Letter to clipboard!');
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-[11px] font-semibold transition shadow-sm"
                        >
                          📋 Copy Letter
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-300 text-xs leading-relaxed bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                        {coverResult.coverLetterText}
                      </pre>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
