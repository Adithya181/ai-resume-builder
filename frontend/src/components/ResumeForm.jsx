import { useState } from 'react';

const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-sm";
const labelClass = "block text-gray-600 font-semibold mb-1.5 text-sm";
const sectionClass = "mb-8";
const sectionTitleClass = "text-base font-bold text-gray-800 mb-4 flex items-center gap-2 pb-2 border-b border-gray-100";

export default function ResumeForm({ resumeData, setResumeData }) {
  const [activeTab, setActiveTab] = useState('personal');

  const update = (field, value) => setResumeData(prev => ({ ...prev, [field]: value }));
  const updatePersonal = (field, value) => setResumeData(prev => ({
    ...prev, personalInfo: { ...prev.personalInfo, [field]: value }
  }));

  const tabs = [
    { id: 'personal', label: '👤 Personal' },
    { id: 'experience', label: '💼 Experience' },
    { id: 'education', label: '🎓 Education' },
    { id: 'skills', label: '🛠️ Skills' },
    { id: 'projects', label: '🚀 Projects' },
  ];

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Personal Info */}
      {activeTab === 'personal' && (
        <div className={sectionClass}>
          <h3 className={sectionTitleClass}>👤 Personal Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelClass}>Full Name</label>
              <input className={inputClass} placeholder="John Doe"
                value={resumeData.personalInfo.name}
                onChange={e => updatePersonal('name', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input className={inputClass} placeholder="john@email.com"
                value={resumeData.personalInfo.email}
                onChange={e => updatePersonal('email', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input className={inputClass} placeholder="+91 9999999999"
                value={resumeData.personalInfo.phone}
                onChange={e => updatePersonal('phone', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input className={inputClass} placeholder="Hyderabad, India"
                value={resumeData.personalInfo.location}
                onChange={e => updatePersonal('location', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>LinkedIn</label>
              <input className={inputClass} placeholder="linkedin.com/in/johndoe"
                value={resumeData.personalInfo.linkedin}
                onChange={e => updatePersonal('linkedin', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>GitHub</label>
              <input className={inputClass} placeholder="github.com/johndoe"
                value={resumeData.personalInfo.github}
                onChange={e => updatePersonal('github', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>Professional Summary</label>
              <textarea className={inputClass} rows={4} placeholder="Write a brief summary about yourself..."
                value={resumeData.summary}
                onChange={e => update('summary', e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {/* Experience */}
      {activeTab === 'experience' && (
        <div className={sectionClass}>
          <h3 className={sectionTitleClass}>💼 Work Experience</h3>
          {resumeData.experience.map((exp, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-gray-600">Experience {i + 1}</span>
                {resumeData.experience.length > 1 && (
                  <button onClick={() => update('experience', resumeData.experience.filter((_, j) => j !== i))}
                    className="text-red-400 hover:text-red-600 text-xs font-medium">✕ Remove</button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Company</label>
                  <input className={inputClass} placeholder="Google"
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
                  <label className={labelClass}>Description</label>
                  <textarea className={inputClass} rows={3} placeholder="Describe your responsibilities and achievements..."
                    value={exp.description}
                    onChange={e => { const arr = [...resumeData.experience]; arr[i].description = e.target.value; update('experience', arr); }} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => update('experience', [...resumeData.experience, { company: '', position: '', startDate: '', endDate: '', description: '' }])}
            className="w-full border-2 border-dashed border-blue-300 text-blue-500 py-3 rounded-xl hover:bg-blue-50 transition text-sm font-semibold">
            ➕ Add Experience
          </button>
        </div>
      )}

      {/* Education */}
      {activeTab === 'education' && (
        <div className={sectionClass}>
          <h3 className={sectionTitleClass}>�� Education</h3>
          {resumeData.education.map((edu, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-gray-600">Education {i + 1}</span>
                {resumeData.education.length > 1 && (
                  <button onClick={() => update('education', resumeData.education.filter((_, j) => j !== i))}
                    className="text-red-400 hover:text-red-600 text-xs font-medium">✕ Remove</button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className={labelClass}>School / University</label>
                  <input className={inputClass} placeholder="MIT"
                    value={edu.school}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].school = e.target.value; update('education', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Degree</label>
                  <input className={inputClass} placeholder="B.Tech"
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
                  <label className={labelClass}>End Year</label>
                  <input className={inputClass} placeholder="2024"
                    value={edu.endDate}
                    onChange={e => { const arr = [...resumeData.education]; arr[i].endDate = e.target.value; update('education', arr); }} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => update('education', [...resumeData.education, { school: '', degree: '', field: '', startDate: '', endDate: '' }])}
            className="w-full border-2 border-dashed border-blue-300 text-blue-500 py-3 rounded-xl hover:bg-blue-50 transition text-sm font-semibold">
            ➕ Add Education
          </button>
        </div>
      )}

      {/* Skills */}
      {activeTab === 'skills' && (
        <div className={sectionClass}>
          <h3 className={sectionTitleClass}>🛠️ Skills</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {resumeData.skills.map((skill, i) => (
              <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2">
                {skill}
                <button onClick={() => update('skills', resumeData.skills.filter((_, j) => j !== i))}
                  className="text-blue-400 hover:text-blue-700 font-bold">✕</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input id="skillInput" className={inputClass} placeholder="Type a skill and press Add (e.g. React, Node.js)"
              onKeyDown={e => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  update('skills', [...resumeData.skills, e.target.value.trim()]);
                  e.target.value = '';
                }
              }} />
            <button onClick={() => {
              const input = document.getElementById('skillInput');
              if (input.value.trim()) {
                update('skills', [...resumeData.skills, input.value.trim()]);
                input.value = '';
              }
            }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition whitespace-nowrap">
              ➕ Add
            </button>
          </div>
          <p className="text-gray-400 text-xs mt-2">💡 Tip: Press Enter or click Add to add a skill</p>
        </div>
      )}

      {/* Projects */}
      {activeTab === 'projects' && (
        <div className={sectionClass}>
          <h3 className={sectionTitleClass}>🚀 Projects</h3>
          {resumeData.projects.map((proj, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-gray-600">Project {i + 1}</span>
                {resumeData.projects.length > 1 && (
                  <button onClick={() => update('projects', resumeData.projects.filter((_, j) => j !== i))}
                    className="text-red-400 hover:text-red-600 text-xs font-medium">✕ Remove</button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Project Name</label>
                  <input className={inputClass} placeholder="AI Resume Builder"
                    value={proj.name}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].name = e.target.value; update('projects', arr); }} />
                </div>
                <div>
                  <label className={labelClass}>Live Link</label>
                  <input className={inputClass} placeholder="https://myproject.com"
                    value={proj.link}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].link = e.target.value; update('projects', arr); }} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Technologies Used</label>
                  <input className={inputClass} placeholder="React, Node.js, MongoDB"
                    value={proj.technologies}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].technologies = e.target.value; update('projects', arr); }} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Description</label>
                  <textarea className={inputClass} rows={3} placeholder="Describe what your project does..."
                    value={proj.description}
                    onChange={e => { const arr = [...resumeData.projects]; arr[i].description = e.target.value; update('projects', arr); }} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => update('projects', [...resumeData.projects, { name: '', description: '', technologies: '', link: '' }])}
            className="w-full border-2 border-dashed border-blue-300 text-blue-500 py-3 rounded-xl hover:bg-blue-50 transition text-sm font-semibold">
            ➕ Add Project
          </button>
        </div>
      )}
    </div>
  );
}
