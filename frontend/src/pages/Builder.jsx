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
  const printRef = useRef();
  const location = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = new URLSearchParams(location.search).get('new');

  useEffect(() => {
    if (isNew) { setResumeData(emptyResume); return; }
    if (id) {
      const loadResume = async () => {
        try {
          const token = localStorage.getItem('token');
          const res = await axios.get(`http://localhost:4000/api/resume/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.data) { setResumeData(res.data); setResumeId(res.data._id); }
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
        await axios.put(`http://localhost:4000/api/resume/${resumeId}`, resumeData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        const res = await axios.post('http://localhost:4000/api/resume', resumeData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setResumeId(res.data._id);
        navigate(`/builder/${res.data._id}`, { replace: true });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { console.error('Save failed:', err); }
    setSaving(false);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-gray-800">📄 Resume Builder</h1>
          <div className="flex gap-3">
            <button onClick={() => navigate('/dashboard')} className="bg-gray-100 text-gray-700 px-4 py-3 rounded-lg font-semibold hover:bg-gray-200">
              ← Dashboard
            </button>
            <button onClick={handleSave} disabled={saving} className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
              {saving ? '⏳ Saving...' : saved ? '✅ Saved!' : '💾 Save Resume'}
            </button>
            <button onClick={handleDownload} className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition">
              ⬇️ Download PDF
            </button>
          </div>
        </div>
        <p className="text-gray-500 mb-8">Fill in your details and see your resume update in real time!</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div><ResumeForm resumeData={resumeData} setResumeData={setResumeData} /></div>
          <div className="sticky top-8">
            <ResumePreview resumeData={resumeData} setResumeData={setResumeData} printRef={printRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
