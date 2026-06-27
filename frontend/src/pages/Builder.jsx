import { useState, useRef, useEffect } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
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

export default function Builder() {
  const [resumeData, setResumeData] = useState(emptyResume);
  const [resumeId, setResumeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [showAI, setShowAI] = useState(false);
  const printRef = useRef();
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = new URLSearchParams(location.search).get('new');

  useEffect(() => {
    // FIX: When `isNew` is set, reset to empty and clear any leftover resumeId
    if (isNew) {
      setResumeData(emptyResume);
      setResumeId(null);
      return;
    }
    if (id) {
      // FIX: Also set resumeId here so subsequent saves use PUT instead of POST
      setResumeId(id);
      const loadResume = async () => {
        try {
          const token = localStorage.getItem('token');
          const res = await axios.get(`/api/resume/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.data) {
            setResumeData(res.data);
            setResumeId(res.data._id);
          }
        } catch (err) { console.log('Resume not found'); }
      };
      loadResume();
    }
  }, [id, isNew]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      if (resumeId) {
        // Update existing resume
        await axios.put(`/api/resume/${resumeId}`, resumeData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Create new resume
        const res = await axios.post('/api/resume', resumeData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setResumeId(res.data._id);
        // FIX: Navigate to /builder/:id so the route exists and id param is set
        navigate(`/builder/${res.data._id}`, { replace: true });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { console.error('Save failed:', err); }
    setSaving(false);
  };

  const handleAI = async () => {
    setAiLoading(true);
    setShowAI(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/ai/suggest',
        { resumeData },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAiResult(res.data);
    } catch (err) { console.error('AI failed:', err); }
    setAiLoading(false);
  };

  const handleDownload = () => {
    const content = printRef.current.innerHTML;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${resumeData.personalInfo.name || 'Resume'}</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <style>
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { margin: 0; padding: 10mm; }
            @page { size: A4 portrait; margin: 0; }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);
    doc.close();
    iframe.contentWindow.focus();
    setTimeout(() => { iframe.contentWindow.print(); document.body.removeChild(iframe); }, 500);
  };

  const scoreColor = aiResult?.score >= 80 ? 'text-green-600' : aiResult?.score >= 60 ? 'text-yellow-600' : 'text-red-500';
  const scoreBar = aiResult?.score >= 80 ? 'bg-green-500' : aiResult?.score >= 60 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')}
              className="text-gray-500 hover:text-blue-600 flex items-center gap-2 text-sm font-medium transition">
              ← Dashboard
            </button>
            <div className="h-5 w-px bg-gray-200"></div>
            <h1 className="text-lg font-bold text-gray-800">
              {resumeData.personalInfo?.name ? `📄 ${resumeData.personalInfo.name}'s Resume` : '📄 Resume Builder'}
            </h1>
            {saved && <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-medium">✅ Saved!</span>}
          </div>
          <div className="flex gap-3">
            <button onClick={handleAI} disabled={aiLoading}
              className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-5 py-2 rounded-xl font-semibold hover:opacity-90 transition text-sm flex items-center gap-2 shadow-md">
              {aiLoading ? '⏳ Analyzing...' : '🤖 AI Score'}
            </button>
            <button onClick={handleSave} disabled={saving}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-2 rounded-xl font-semibold hover:opacity-90 transition text-sm flex items-center gap-2 shadow-md">
              {saving ? '⏳...' : '💾 Save'}
            </button>
            <button onClick={handleDownload}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-5 py-2 rounded-xl font-semibold hover:opacity-90 transition text-sm flex items-center gap-2 shadow-md">
              ⬇️ PDF
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* AI Panel */}
        {showAI && (
          <div className="bg-white rounded-2xl shadow-md border border-purple-100 mb-8 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-white font-bold text-lg">🤖 AI Resume Analysis</h2>
              <button onClick={() => setShowAI(false)} className="text-purple-200 hover:text-white text-xl transition">✕</button>
            </div>
            <div className="p-6">
              {aiLoading ? (
                <div className="text-center py-10">
                  <p className="text-5xl mb-4 animate-bounce">🤖</p>
                  <p className="text-purple-600 font-semibold">Analyzing your resume with AI...</p>
                  <p className="text-gray-400 text-sm mt-2">This takes a few seconds</p>
                </div>
              ) : aiResult ? (
                <div>
                  {/* Score */}
                  <div className="flex items-center gap-6 mb-8 bg-purple-50 rounded-2xl p-6">
                    <div className="text-center">
                      <p className={`text-6xl font-extrabold ${scoreColor}`}>{aiResult.score}</p>
                      <p className="text-gray-500 text-sm mt-1">Resume Score</p>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm text-gray-500 mb-2">
                        <span>Score</span>
                        <span>{aiResult.score}/100</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-4">
                        <div className={`${scoreBar} h-4 rounded-full transition-all duration-1000`}
                          style={{width: `${aiResult.score}%`}}></div>
                      </div>
                      <p className="text-sm mt-2 text-gray-500">
                        {aiResult.score >= 80 ? '🌟 Excellent resume!' : aiResult.score >= 60 ? '👍 Good, but can be improved' : '⚠️ Needs significant improvements'}
                      </p>
                    </div>
                  </div>
                  {/* Suggestions */}
                  <h3 className="font-bold text-gray-800 mb-4">💡 Improvement Suggestions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {aiResult.suggestions?.map((s, i) => (
                      <div key={i} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition">
                        <span className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-xs font-semibold capitalize">{s.type}</span>
                        <p className="text-red-500 text-sm font-medium mt-3">⚠️ {s.issue}</p>
                        <p className="text-green-600 text-sm mt-2">✅ {s.fix}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-red-500">❌ Failed to get suggestions. Try again!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Builder Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-6">✏️ Edit Your Details</h2>
            <ResumeForm resumeData={resumeData} setResumeData={setResumeData} />
          </div>
          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sticky top-24">
              <h2 className="text-lg font-bold text-gray-800 mb-4">👁️ Live Preview</h2>
              <ResumePreview resumeData={resumeData} setResumeData={setResumeData} printRef={printRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
