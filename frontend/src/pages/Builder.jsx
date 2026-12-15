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
  skills: [],
  projects: [{ name: '', description: '', technologies: '', link: '' }],
  template: 'modern'
};

const normalizeResume = (data = {}) => ({
  ...emptyResume,
  ...data,
  personalInfo: { ...emptyResume.personalInfo, ...(data.personalInfo || {}) },
  experience: Array.isArray(data.experience) && data.experience.length > 0 ? data.experience : emptyResume.experience,
  education: Array.isArray(data.education) && data.education.length > 0 ? data.education : emptyResume.education,
  skills: Array.isArray(data.skills) ? data.skills : [],
  projects: Array.isArray(data.projects) && data.projects.length > 0 ? data.projects : emptyResume.projects,
  template: data.template || 'modern'
});

const sampleJD = `Senior Full Stack Software Engineer (React / Node.js)
We are looking for a Software Engineer to design, build, and maintain high-performance web APIs and React frontends.
Requirements:
- 3+ years experience with React 18+, Node.js, and TypeScript.
- Strong knowledge of REST APIs, GraphQL, and component architecture.
- Experience with database optimization (MongoDB / PostgreSQL) and state management.
- Unit testing experience with Jest or Cypress.`;

export default function Builder() {
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = new URLSearchParams(location.search).get('new');
  const printRef = useRef();

  const [resumeData, setResumeData] = useState(emptyResume);
  const [resumeId, setResumeId] = useState(null);
  const [resumeLoaded, setResumeLoaded] = useState(!id || Boolean(isNew));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // AI Suite State
  const [showAIModal, setShowAIModal] = useState(false);
  const [activeAITab, setActiveAITab] = useState('audit'); // 'audit' | 'jd' | 'bullet' | 'cover'
  const [aiError, setAiError] = useState('');

  // 1. Audit State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAuditResult, setAiAuditResult] = useState(null);

  // 2. JD Matcher State
  const [jdInput, setJdInput] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jdLoading, setJdLoading] = useState(false);
  const [jdResult, setJdResult] = useState(null);

  // 3. Bullet Rewriter State
  const [selectedBulletTarget, setSelectedBulletTarget] = useState({ type: 'experience', index: 0 });
  const [bulletInput, setBulletInput] = useState('');
  const [bulletRole, setBulletRole] = useState('');
  const [bulletLoading, setBulletLoading] = useState(false);
  const [bulletOptions, setBulletOptions] = useState(null);

  // 4. Cover Letter State
  const [coverRole, setCoverRole] = useState('');
  const [coverCompany, setCoverCompany] = useState('');
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverResult, setCoverResult] = useState(null);

  useEffect(() => {
    setAiAuditResult(null);
    setJdResult(null);
    setBulletOptions(null);
    setCoverResult(null);

    if (isNew) {
      setResumeData(emptyResume);
      setResumeId(null);
      setResumeLoaded(true);
      return;
    }
    if (id) {
      let cancelled = false;
      setResumeId(id);
      setResumeLoaded(false);
      const loadResume = async () => {
        try {
          const res = await apiClient.get(`/api/resume/${id}`);
          if (!cancelled && res.data) {
            setResumeData(normalizeResume(res.data));
            setResumeId(res.data._id);
          }
        } catch (err) {
          console.error('Failed to load resume:', err);
          if (!cancelled) {
            showToast('⚠️ Failed to load resume.');
          }
        } finally {
          if (!cancelled) {
            setResumeLoaded(true);
          }
        }
      };
      loadResume();
      return () => { cancelled = true; };
    } else {
      setResumeLoaded(true);
    }
  }, [id, isNew]);

  // Check URL param ?ai=... to auto-open modal after resume data has loaded
  useEffect(() => {
    if (!resumeLoaded) return;
    const aiParam = new URLSearchParams(location.search).get('ai');
    if (aiParam && ['audit', 'jd', 'bullet', 'cover'].includes(aiParam)) {
      switchAITab(aiParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, resumeLoaded]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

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
      showToast('💾 Resume saved successfully!');
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Save failed:', err);
      showToast(err.response?.data?.message ? `⚠️ ${err.response.data.message}` : '⚠️ Failed to save resume. Please try again.');
    }
    setSaving(false);
  };

  // 1-Click add missing skill into current resume
  const handleAddMissingSkill = (skill) => {
    if (!skill) return;
    setResumeData(prev => {
      const currentSkills = prev.skills || [];
      if (currentSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        return prev;
      }
      return { ...prev, skills: [...currentSkills, skill] };
    });
    showToast(`✨ Added "${skill}" to your resume skills!`);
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

  const handleRunJDMatch = async () => {
    const role = targetRole || resumeData.experience?.[0]?.position || 'Software Engineer';
    if (!targetRole) setTargetRole(role);

    if (!jdInput.trim()) {
      setAiError('Please enter or paste a Job Description to match against your resume.');
      return;
    }

    setJdLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/match-jd', {
        resumeData,
        jobDescription: jdInput,
        targetRole: role
      });
      setJdResult(res.data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Job Description matching failed.');
    }
    setJdLoading(false);
  };

  const handleRunBulletRewrite = async () => {
    const textToRewrite = bulletInput.trim();
    if (!textToRewrite) {
      setAiError('Please enter a bullet point or select one from your resume.');
      return;
    }

    setBulletLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/rewrite-bullet', {
        bulletText: textToRewrite,
        roleContext: bulletRole || targetRole || resumeData.experience?.[0]?.position || 'Software Engineer'
      });
      setBulletOptions(res.data);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Bullet point rewrite failed.');
    }
    setBulletLoading(false);
  };

  const handleRunCoverLetter = async () => {
    const role = coverRole || targetRole || resumeData.experience?.[0]?.position || 'Software Engineer';
    const company = coverCompany || 'Target Hiring Team';
    if (!coverRole) setCoverRole(role);
    if (!coverCompany) setCoverCompany(company);

    setCoverLoading(true);
    setAiError('');
    try {
      const res = await apiClient.post('/api/ai/cover-letter', {
        resumeData,
        jobTitle: role,
        companyName: company,
        jobDescription: jdInput || ''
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

    const defaultRole = resumeData.experience?.[0]?.position || 'Software Engineer';

    if (tabId === 'audit') {
      if (!aiAuditResult && !aiLoading) handleRunAudit();
    } else if (tabId === 'jd') {
      if (!targetRole) setTargetRole(defaultRole);
    } else if (tabId === 'bullet') {
      if (!bulletInput) {
        const firstExp = resumeData.experience?.[0];
        if (firstExp?.description) {
          setBulletInput(firstExp.description);
          setBulletRole(firstExp.position || defaultRole);
          setSelectedBulletTarget({ type: 'experience', index: 0 });
        }
      }
    } else if (tabId === 'cover') {
      if (!coverRole) setCoverRole(targetRole || defaultRole);
      if (!coverCompany) setCoverCompany('Target Company');
    }
  };

  // Trigger AI directly from inside ResumeForm
  const handleOpenAIFromForm = (tab, prefill) => {
    setActiveAITab(tab);
    setShowAIModal(true);
    setAiError('');

    if (tab === 'bullet' && prefill) {
      setSelectedBulletTarget({ type: prefill.type || 'experience', index: prefill.index || 0 });
      setBulletInput(prefill.text || '');
      setBulletRole(prefill.role || resumeData.experience?.[0]?.position || 'Software Engineer');
      setBulletOptions(null);
    } else if (tab === 'jd') {
      if (!targetRole) setTargetRole(resumeData.experience?.[0]?.position || 'Software Engineer');
    }
  };

  // Helper to apply rewritten bullet into target experience or project
  const applyBulletToResume = (rewrittenText, mode = 'append') => {
    const target = selectedBulletTarget || { type: 'experience', index: 0 };
    setResumeData(prev => {
      if (target.type === 'project') {
        const updatedProjects = (prev.projects || []).map((proj, idx) => {
          if (idx !== target.index) return proj;
          const current = proj.description || '';
          return {
            ...proj,
            description: mode === 'replace' ? rewrittenText : (current ? `${current}\n• ${rewrittenText}` : rewrittenText)
          };
        });
        return { ...prev, projects: updatedProjects };
      } else {
        const currentExp = prev.experience || [];
        if (currentExp.length === 0) {
          return { ...prev, experience: [{ company: 'Company', position: 'Developer', description: rewrittenText }] };
        }
        const targetIdx = currentExp[target.index] ? target.index : 0;
        const updatedExp = currentExp.map((exp, idx) => {
          if (idx !== targetIdx) return exp;
          const current = exp.description || '';
          return {
            ...exp,
            description: mode === 'replace' ? rewrittenText : (current ? `${current}\n• ${rewrittenText}` : rewrittenText)
          };
        });
        return { ...prev, experience: updatedExp };
      }
    });
    showToast(`✅ Applied bullet to ${target.type === 'project' ? 'Project' : 'Experience'} #${(target.index || 0) + 1}!`);
  };

  // Download Cover Letter as text file
  const handleDownloadCoverLetter = () => {
    if (!coverResult?.coverLetterText) return;
    const blob = new Blob([coverResult.coverLetterText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${resumeData.personalInfo?.name || 'Candidate'}_Cover_Letter.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('💾 Cover letter downloaded!');
  };

  // Insert opening paragraph of cover letter into resume summary
  const handleInsertCoverIntoSummary = () => {
    if (!coverResult?.coverLetterText) return;
    const paras = coverResult.coverLetterText.split('\n\n').filter(p => !p.startsWith('Dear') && !p.startsWith('Sincerely'));
    if (paras.length > 0) {
      setResumeData(prev => ({ ...prev, summary: paras[0] }));
      showToast('✨ Opening statement inserted into Resume Summary!');
    }
  };

  // High Fidelity PDF Download / Print
  const handleExportPDF = () => {
    if (!printRef.current) return;
    const content = printRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('⚠️ Pop-up blocked. Please allow pop-ups to export PDF.');
      return;
    }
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

  const resumeDisplayName = resumeData.personalInfo?.name ? `${resumeData.personalInfo.name}'s Resume` : 'Untitled Resume';

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold border border-slate-700 animate-bounce">
          {toastMessage}
        </div>
      )}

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
              📄 {resumeDisplayName}
            </span>
            <span className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full text-[10px] font-semibold">
              {resumeData.skills?.length || 0} Skills • {resumeData.experience?.length || 0} Roles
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
        {/* Quick AI Feature Action Bar - fully linked to active resume */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 mb-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🤖</span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold">Resumify AI Copilot Suite</h3>
                <span className="bg-indigo-500/30 text-indigo-300 text-[10px] px-2 py-0.5 rounded-full font-mono">
                  Linked to {resumeDisplayName}
                </span>
              </div>
              <p className="text-[11px] text-slate-300">Run ATS health checks, match custom job descriptions, rewrite bullet points with STAR, and synthesize cover letters directly for this resume.</p>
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
            <ResumeForm 
              resumeData={resumeData} 
              setResumeData={setResumeData} 
              onOpenAIModal={handleOpenAIFromForm}
            />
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
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resumify AI Copilot Suite</h3>
                    <span className="bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                      Active: {resumeDisplayName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">All tools below analyze and update this specific resume</p>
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
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs">Evaluating: {resumeDisplayName}</h4>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                        {resumeData.skills?.length || 0} recorded skills • {resumeData.experience?.length || 0} work positions • {resumeData.projects?.length || 0} projects
                      </p>
                    </div>
                    <button 
                      onClick={handleRunAudit} 
                      disabled={aiLoading}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl transition shadow-md whitespace-nowrap"
                    >
                      {aiLoading ? 'Analyzing...' : '🔄 Re-Run ATS Audit'}
                    </button>
                  </div>

                  {aiLoading ? (
                    <div className="text-center py-12 space-y-3">
                      <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-indigo-600 dark:text-indigo-400 font-semibold">Running ATS Inspection on your resume data...</p>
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

                      {/* Missing Keywords with 1-click Add */}
                      {aiAuditResult.missingKeywords?.length > 0 && (
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold text-slate-900 dark:text-white">Recommended Keywords to Add to Your Resume:</h4>
                            <span className="text-[10px] text-slate-500">Click "+ Add" to inject directly into Skills</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {aiAuditResult.missingKeywords.map((kw, i) => (
                              <span key={i} className="inline-flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 px-3 py-1 rounded-xl font-medium">
                                <span>+ {kw}</span>
                                <button
                                  type="button"
                                  onClick={() => handleAddMissingSkill(kw)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] px-1.5 py-0.5 rounded font-bold transition ml-1"
                                  title="Add to resume skills"
                                >
                                  + Add
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Section Suggestions */}
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white mb-3">Actionable Improvement Suggestions for This Resume:</h4>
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
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs">Matching against: {resumeDisplayName}</h4>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                        Current skills in resume: {(resumeData.skills || []).slice(0, 6).join(', ') || 'No skills added yet'}...
                      </p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => {
                        setJdInput(sampleJD);
                        setTargetRole('Senior Full Stack Software Engineer');
                      }}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-[11px] whitespace-nowrap"
                    >
                      ✨ Load Sample Tech JD
                    </button>
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">Target Job Role</label>
                    <input 
                      type="text"
                      placeholder="e.g. Senior Full Stack Engineer, Frontend Developer, Data Engineer"
                      value={targetRole}
                      onChange={e => setTargetRole(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">Target Job Description (JD)</label>
                    <textarea 
                      rows={5}
                      placeholder="Paste the full job posting requirements or job description text here..."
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
                    {jdLoading ? 'Comparing Resume against JD...' : '🎯 Calculate Job Match %'}
                  </button>

                  {jdLoading && (
                    <div className="text-center py-6 text-indigo-600 dark:text-indigo-400 font-medium">
                      <span>⏳ Analyzing skill overlaps and keyword density against your resume...</span>
                    </div>
                  )}

                  {jdResult && (
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-5 mt-6">
                      
                      {/* Match Score & Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{jdResult.matchPercentage}%</span>
                            <div>
                              <h4 className="font-bold text-slate-900 dark:text-white text-sm">Resume-to-Job Alignment</h4>
                              <p className="text-slate-600 dark:text-slate-400 text-xs">{jdResult.keywordMatchDetails}</p>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                          <div 
                            className={`h-2.5 rounded-full transition-all duration-500 ${
                              jdResult.matchPercentage >= 75 ? 'bg-emerald-500' : jdResult.matchPercentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${jdResult.matchPercentage}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Matching and Missing Skills with 1-click Inject */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                          <h5 className="font-bold text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1.5">
                            <span>✓</span> Matching Skills in Your Resume ({jdResult.matchingSkills?.length || 0}):
                          </h5>
                          <div className="flex flex-wrap gap-1.5">
                            {jdResult.matchingSkills?.length > 0 ? (
                              jdResult.matchingSkills.map((s, i) => (
                                <span key={i} className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2.5 py-1 rounded-lg font-medium text-xs">
                                  ✓ {s}
                                </span>
                              ))
                            ) : (
                              <p className="text-slate-500 text-xs italic">No direct keyword overlap found yet.</p>
                            )}
                          </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                          <div className="flex justify-between items-center mb-2">
                            <h5 className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                              <span>✗</span> Missing Skills from JD ({jdResult.missingSkills?.length || 0}):
                            </h5>
                            <span className="text-[10px] text-slate-500">Click "+ Add" to insert</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {jdResult.missingSkills?.length > 0 ? (
                              jdResult.missingSkills.map((s, i) => (
                                <span key={i} className="inline-flex items-center gap-1 bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 px-2.5 py-1 rounded-lg font-medium text-xs">
                                  <span>✗ {s}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleAddMissingSkill(s)}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-1.5 py-0.5 text-[10px] font-bold transition ml-1"
                                    title="Add this skill to your resume"
                                  >
                                    + Add
                                  </button>
                                </span>
                              ))
                            ) : (
                              <p className="text-emerald-600 text-xs font-semibold">🎉 All required key skills are present in your resume!</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Tailored Recommendations */}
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
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs">Transform Bullets from: {resumeDisplayName}</h4>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                        Select an experience or project entry to rewrite with quantifiable metrics using STAR methodology.
                      </p>
                    </div>
                  </div>

                  {/* Selector for Resume Experience/Projects */}
                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">
                      Select Section from Your Resume to Optimize
                    </label>
                    <select
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-indigo-500"
                      value={`${selectedBulletTarget.type}-${selectedBulletTarget.index}`}
                      onChange={e => {
                        const [type, idxStr] = e.target.value.split('-');
                        const idx = parseInt(idxStr, 10);
                        setSelectedBulletTarget({ type, index: idx });
                        if (type === 'project') {
                          const proj = resumeData.projects?.[idx];
                          setBulletInput(proj?.description || '');
                          setBulletRole(proj?.name || 'Technical Project');
                        } else {
                          const exp = resumeData.experience?.[idx];
                          setBulletInput(exp?.description || '');
                          setBulletRole(exp?.position || 'Software Developer');
                        }
                        setBulletOptions(null);
                      }}
                    >
                      {(resumeData.experience || []).map((exp, i) => (
                        <option key={`exp-${i}`} value={`experience-${i}`}>
                          💼 Work Position #{i + 1}: {exp.position || 'Developer'} at {exp.company || 'Company'}
                        </option>
                      ))}
                      {(resumeData.projects || []).map((proj, i) => (
                        <option key={`proj-${i}`} value={`project-${i}`}>
                          🚀 Project #{i + 1}: {proj.name || 'Featured Project'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-900 dark:text-white">Raw Bullet Point / Text to Enhance</label>
                    <textarea 
                      rows={3}
                      placeholder="e.g. Worked on development features, handled backend APIs, and fixed customer-reported bugs."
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
                    {bulletLoading ? 'Rewriting with STAR Method...' : '⚡ Generate Impactful STAR Options'}
                  </button>

                  {bulletLoading && (
                    <div className="text-center py-6 text-indigo-600 dark:text-indigo-400 font-medium">
                      <span>⚡ Injecting action verbs, metrics, and architecture impact...</span>
                    </div>
                  )}

                  {bulletOptions?.options && (
                    <div className="space-y-3 mt-6">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-slate-900 dark:text-white">Choose a Rewritten Bullet Point:</h4>
                        <span className="text-[10px] text-slate-500">
                          Target: {selectedBulletTarget.type === 'project' ? 'Project' : 'Experience'} #{selectedBulletTarget.index + 1}
                        </span>
                      </div>
                      {bulletOptions.options.map((opt, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-2">
                          <span className="bg-purple-500/20 text-purple-700 dark:text-purple-400 font-semibold px-2.5 py-0.5 rounded-full text-[10px]">
                            {opt.style}
                          </span>
                          <p className="text-slate-900 dark:text-white font-medium text-xs leading-relaxed">{opt.rewritten}</p>
                          <div className="flex gap-2 pt-1 flex-wrap">
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(opt.rewritten);
                                showToast('📋 Bullet copied to clipboard!');
                              }}
                              className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 text-[10px] font-semibold px-3 py-1.5 rounded-lg transition"
                            >
                              📋 Copy Text
                            </button>
                            <button 
                              onClick={() => applyBulletToResume(opt.rewritten, 'replace')}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition shadow-sm"
                            >
                              🔄 Replace in Entry #{selectedBulletTarget.index + 1}
                            </button>
                            <button 
                              onClick={() => applyBulletToResume(opt.rewritten, 'append')}
                              className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition shadow-sm"
                            >
                              ➕ Append to Entry #{selectedBulletTarget.index + 1}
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
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs">Synthesizing Cover Letter for: {resumeDisplayName}</h4>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                        Will reference candidate's actual projects, work positions, and core skills.
                      </p>
                    </div>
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
                        placeholder="e.g. Google, Stripe, Microsoft"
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
                    {coverLoading ? 'Synthesizing Cover Letter...' : '✉️ Generate Personalized Cover Letter'}
                  </button>

                  {coverLoading && (
                    <div className="text-center py-6 text-indigo-600 dark:text-indigo-400 font-medium">
                      <span>✉️ Writing tailored 3-paragraph letter linking your experience to {coverCompany || 'Target Company'}...</span>
                    </div>
                  )}

                  {coverResult?.coverLetterText && (
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4 mt-6">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">Generated Cover Letter:</span>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(coverResult.coverLetterText);
                              showToast('📋 Cover Letter copied to clipboard!');
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold transition shadow-sm"
                          >
                            📋 Copy Letter
                          </button>
                          <button 
                            onClick={handleDownloadCoverLetter}
                            className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition"
                          >
                            💾 Download .txt
                          </button>
                          <button 
                            onClick={handleInsertCoverIntoSummary}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold transition"
                            title="Insert the opening hook of this letter into your Resume's Summary"
                          >
                            ✨ Use in Summary
                          </button>
                        </div>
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

