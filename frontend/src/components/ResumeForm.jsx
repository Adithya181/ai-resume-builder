import { useState } from 'react';
import apiClient from '../api/axios';

const inputClass = "w-full bg-slate-100 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition text-xs";
const labelClass = "block text-slate-700 dark:text-slate-300 font-semibold mb-1.5 text-[11px] uppercase tracking-wider";
const sectionClass = "space-y-4";
const sectionTitleClass = "text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800/80";

export default function ResumeForm({ resumeData, setResumeData, onOpenAIModal }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const update = (field, value) => setResumeData(prev => ({ ...prev, [field]: value }));
  const updatePersonal = (field, value) => setResumeData(prev => ({
    ...prev, personalInfo: { ...prev.personalInfo, [field]: value }
  }));

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const res = await apiClient.post('/api/ai/generate-summary', {
        resumeData,
        targetRole: resumeData.experience?.[0]?.position || 'Software Engineer'
      });
      if (res.data?.summary) {
        update('summary', res.data.summary);
      }
    } catch (err) {
      console.error('Summary generation error:', err);
      setSummaryError(err.response?.data?.message || 'Failed to generate summary. Please try again.');
    }
    setSummaryLoading(false);
  };

  const tabs = [
    { id: 'personal', label: '👤 Personal' },
    { id: 'experience', label: '💼 Experience' },
    { id: 'education', label: '🎓 Education' },
    { id: 'skills', label: '🛠️ Skills' },
    { id: 'projects', label: '🚀 Projects' },
  ];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-950/80 p-1.5 rounded-2xl border border-slate-300 dark:border-slate-800/80 overflow-x-auto">
        {tabs.map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Personal Info */}
      {activeTab === 'personal' && (
        <div className={sectionClass}>
          <div className={sectionTitleClass}>
            <span>👤 Personal Information</span>
            <span className="text-[10px] text-slate-500 font-normal">Contact & Social Details</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelClass}>Full Name</label>
              <input className={inputClass} placeholder="e.g. Alex Mercer"
                value={resumeData.personalInfo.name}
                onChange={e => updatePersonal('name', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Email Address</label>
              <input className={inputClass} placeholder="alex@domain.com"
                value={resumeData.personalInfo.email}
                onChange={e => updatePersonal('email', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input className={inputClass} placeholder="+1 (555) 019-2834"
                value={resumeData.personalInfo.phone}
                onChange={e => updatePersonal('phone', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input className={inputClass} placeholder="San Francisco, CA"
                value={resumeData.personalInfo.location}
                onChange={e => updatePersonal('location', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>LinkedIn Profile</label>
              <input className={inputClass} placeholder="linkedin.com/in/alexmercer"
                value={resumeData.personalInfo.linkedin}
                onChange={e => updatePersonal('linkedin', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>GitHub Profile</label>
              <input className={inputClass} placeholder="github.com/alexmercer"
                value={resumeData.personalInfo.github}
                onChange={e => updatePersonal('github', e.target.value)} />
            </div>
            <div className="col-span-2">
              <div className="flex justify-between items-center mb-1.5">
                <label className={labelClass}>Professional Summary</label>
                <button
                  type="button"
                  onClick={handleGenerateSummary}
                  disabled={summaryLoading}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800"
                  title="Generate or polish professional summary based on your resume experience and skills"
                >
                  <span>✨</span> {summaryLoading ? 'Synthesizing...' : 'AI Generate / Polish'}
                </button>
              </div>
              <textarea className={inputClass} rows={4} placeholder="Results-driven Software Engineer with 3+ years experience building scalable Web APIs and modern React applications..."
                value={resumeData.summary}
                onChange={e => update('summary', e.target.value)} />
              {summaryError && (
                <p className="text-rose-600 dark:text-rose-400 text-[11px] mt-1">⚠️ {summaryError}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Experience */}
      {activeTab === 'experience' && (
        <div className={sectionClass}>
          <div className={sectionTitleClass}>
            <span>💼 Work Experience</span>
            <span className="text-[10px] text-slate-500 font-normal">Roles & Key Accomplishments</span>
          </div>
          {resumeData.experience.map((exp, i) => (
            <div key={i} className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-800/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Position #{i + 1}</span>
                {resumeData.experience.length > 1 && (
                  <button onClick={() => update('experience', resumeData.experience.filter((_, j) => j !== i))}
                    className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 text-xs font-semibold transition">✕ Remove</button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Company</label>
                  <input className={inputClass} placeholder="Stripe"
                    value={exp.company}
                    onChange={e => { const arr = [...resumeData.experience]; arr[i].company = e.target.value; update('experience', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Position</label>
                  <input className={inputClass} placeholder="Software Engineer"
                    value={exp.position}
                    onChange={e => { const arr = [...resumeData.experience]; arr[i].position = e.target.value; update('experience', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Start Date</label>
                  <input className={inputClass} placeholder="Jan 2023"
                    value={exp.startDate}
                    onChange={e => { const arr = [...resumeData.experience]; arr[i].startDate = e.target.value; update('experience', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>End Date</label>
                  <input className={inputClass} placeholder="Present"
                    value={exp.endDate}
                    onChange={e => { const arr = [...resumeData.experience]; arr[i].endDate = e.target.value; update('experience', arr); }} />
                </div>
                <div className="col-span-2">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={labelClass}>Bullet Points & Achievements</label>
                    {onOpenAIModal && (
                      <button
                        type="button"
                        onClick={() => onOpenAIModal('bullet', {
                          type: 'experience',
                          index: i,
                          text: exp.description || '',
                          role: exp.position || 'Software Developer'
                        })}
                        className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 flex items-center gap-1 transition bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-lg border border-purple-200 dark:border-purple-800"
                        title="Rewrite this experience bullet point with quantifiable impact using STAR methodology"
                      >
                        <span>⚡</span> AI STAR Rewrite
                      </button>
                    )}
                  </div>
                  <textarea className={inputClass} rows={3} placeholder="• Engineered real-time payments microservice using Node.js handling 10k req/sec..."
                    value={exp.description}
                    onChange={e => { const arr = [...resumeData.experience]; arr[i].description = e.target.value; update('experience', arr); }} />
                </div>
              </div>
            </div>
          ))}
          <button 
            onClick={() => update('experience', [...resumeData.experience, { company: '', position: '', startDate: '', endDate: '', description: '' }])}
            className="w-full border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 text-indigo-600 dark:text-indigo-400 py-3 rounded-2xl hover:bg-indigo-50/50 dark:hover:bg-slate-900/60 transition text-xs font-semibold flex items-center justify-center gap-2"
          >
            <span>➕</span> Add Experience Entry
          </button>
        </div>
      )}

      {/* Education */}
      {activeTab === 'education' && (
        <div className={sectionClass}>
          <div className={sectionTitleClass}>
            <span>🎓 Education</span>
            <span className="text-[10px] text-slate-500 font-normal">Degrees & Certifications</span>
          </div>
          {resumeData.education.map((edu, i) => (
            <div key={i} className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-800/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400">Education #{i + 1}</span>
                {resumeData.education.length > 1 && (
                  <button onClick={() => update('education', resumeData.education.filter((_, j) => j !== i))}
                    className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 text-xs font-semibold transition">✕ Remove</button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className={labelClass}>University / Institution</label>
                  <input className={inputClass} placeholder="Stanford University"
                    value={edu.school}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].school = e.target.value; update('education', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Degree</label>
                  <input className={inputClass} placeholder="B.S."
                    value={edu.degree}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].degree = e.target.value; update('education', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Field of Study</label>
                  <input className={inputClass} placeholder="Computer Science"
                    value={edu.field}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].field = e.target.value; update('education', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Start Year</label>
                  <input className={inputClass} placeholder="2020"
                    value={edu.startDate}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].startDate = e.target.value; update('education', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Graduation Year</label>
                  <input className={inputClass} placeholder="2024"
                    value={edu.endDate}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].endDate = e.target.value; update('education', arr); }} />
                </div>
              </div>
            </div>
          ))}
          <button 
            onClick={() => update('education', [...resumeData.education, { school: '', degree: '', field: '', startDate: '', endDate: '' }])}
            className="w-full border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-purple-500 text-purple-600 dark:text-purple-400 py-3 rounded-2xl hover:bg-purple-50/50 dark:hover:bg-slate-900/60 transition text-xs font-semibold flex items-center justify-center gap-2"
          >
            <span>➕</span> Add Education Entry
          </button>
        </div>
      )}

      {/* Skills */}
      {activeTab === 'skills' && (
        <div className={sectionClass}>
          <div className={sectionTitleClass}>
            <span>🛠️ Technical Skills</span>
            {onOpenAIModal && (
              <button
                type="button"
                onClick={() => onOpenAIModal('jd')}
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>🎯</span> Match Skills with Target JD
              </button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {resumeData.skills.map((skill, i) => (
              <span key={i} className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-xl text-xs font-medium flex items-center gap-2">
                {skill}
                <button onClick={() => update('skills', resumeData.skills.filter((_, j) => j !== i))}
                  className="text-indigo-600 dark:text-indigo-400 hover:text-rose-600 dark:hover:text-rose-400 font-bold transition">✕</button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input 
              id="skillInput" 
              className={inputClass} 
              placeholder="Type a technical skill and press Enter (e.g. React, Node.js, TypeScript, REST APIs)"
              onKeyDown={e => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  e.preventDefault();
                  update('skills', [...resumeData.skills, e.target.value.trim()]);
                  e.target.value = '';
                }
              }} 
            />
            <button 
              type="button"
              onClick={() => {
                const input = document.getElementById('skillInput');
                if (input.value.trim()) {
                  update('skills', [...resumeData.skills, input.value.trim()]);
                  input.value = '';
                }
              }} 
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap"
            >
              Add Skill
            </button>
          </div>
          <p className="text-slate-500 text-[11px]">💡 Tip: Press Enter to quickly append technical skills.</p>
        </div>
      )}

      {/* Projects */}
      {activeTab === 'projects' && (
        <div className={sectionClass}>
          <div className={sectionTitleClass}>
            <span>🚀 Technical Projects</span>
            <span className="text-[10px] text-slate-500 font-normal">Featured Engineering Works</span>
          </div>
          {resumeData.projects.map((proj, i) => (
            <div key={i} className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-800/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Project #{i + 1}</span>
                {resumeData.projects.length > 1 && (
                  <button onClick={() => update('projects', resumeData.projects.filter((_, j) => j !== i))}
                    className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 text-xs font-semibold transition">✕ Remove</button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Project Name</label>
                  <input className={inputClass} placeholder="AI Resume Builder"
                    value={proj.name}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].name = e.target.value; update('projects', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Live URL / Repo</label>
                  <input className={inputClass} placeholder="https://github.com/user/project"
                    value={proj.link}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].link = e.target.value; update('projects', arr); }} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Tech Stack Used</label>
                  <input className={inputClass} placeholder="React 19, Node.js, Groq API, MongoDB"
                    value={proj.technologies}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].technologies = e.target.value; update('projects', arr); }} />
                </div>
                <div className="col-span-2">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={labelClass}>Description & Architecture Highlights</label>
                    {onOpenAIModal && (
                      <button
                        type="button"
                        onClick={() => onOpenAIModal('bullet', {
                          type: 'project',
                          index: i,
                          text: proj.description || '',
                          role: proj.name || 'Software Project'
                        })}
                        className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 transition bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800"
                        title="Enhance project description with quantified impact using STAR methodology"
                      >
                        <span>⚡</span> AI STAR Enhance
                      </button>
                    )}
                  </div>
                  <textarea className={inputClass} rows={3} placeholder="Full-stack AI application generating automated resume scores with 99.8% uptime..."
                    value={proj.description}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].description = e.target.value; update('projects', arr); }} />
                </div>
              </div>
            </div>
          ))}
          <button 
            onClick={() => update('projects', [...resumeData.projects, { name: '', description: '', technologies: '', link: '' }])}
            className="w-full border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-emerald-500 text-emerald-600 dark:text-emerald-400 py-3 rounded-2xl hover:bg-emerald-50/50 dark:hover:bg-slate-900/60 transition text-xs font-semibold flex items-center justify-center gap-2"
          >
            <span>➕</span> Add Project Entry
          </button>
        </div>
      )}
    </div>
  );
}

