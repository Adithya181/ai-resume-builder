export default function ResumeForm({ resumeData, setResumeData }) {
  const update = (section, value) => setResumeData(prev => ({ ...prev, [section]: value }));
  const updatePersonal = (field, value) => setResumeData(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value } }));

  const addSkill = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      update('skills', [...resumeData.skills, e.target.value.trim()]);
      e.target.value = '';
    }
  };

  const removeSkill = (index) => {
    update('skills', resumeData.skills.filter((_, i) => i !== index));
  };

  const updateExperience = (index, field, value) => {
    const updated = [...resumeData.experience];
    updated[index][field] = value;
    update('experience', updated);
  };

  const updateEducation = (index, field, value) => {
    const updated = [...resumeData.education];
    updated[index][field] = value;
    update('education', updated);
  };

  const updateProject = (index, field, value) => {
    const updated = [...resumeData.projects];
    updated[index][field] = value;
    update('projects', updated);
  };

  return (
    <div className="space-y-6">
      {/* Personal Info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">👤 Personal Info</h2>
        <div className="grid grid-cols-2 gap-4">
          {['name', 'email', 'phone', 'location', 'linkedin', 'github'].map(field => (
            <input key={field} type="text" placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              value={resumeData.personalInfo[field]}
              onChange={e => updatePersonal(field, e.target.value)} />
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Summary</h2>
        <textarea placeholder="Write a brief summary about yourself..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 min-h-24"
          value={resumeData.summary}
          onChange={e => update('summary', e.target.value)} />
      </div>

      {/* Experience */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">💼 Experience</h2>
        {resumeData.experience.map((exp, i) => (
          <div key={i} className="space-y-3 mb-4 pb-4 border-b border-gray-100">
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Company" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={exp.company} onChange={e => updateExperience(i, 'company', e.target.value)} />
              <input type="text" placeholder="Position" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={exp.position} onChange={e => updateExperience(i, 'position', e.target.value)} />
              <input type="text" placeholder="Start Date" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={exp.startDate} onChange={e => updateExperience(i, 'startDate', e.target.value)} />
              <input type="text" placeholder="End Date" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={exp.endDate} onChange={e => updateExperience(i, 'endDate', e.target.value)} />
            </div>
            <textarea placeholder="Describe your responsibilities..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 min-h-20" value={exp.description} onChange={e => updateExperience(i, 'description', e.target.value)} />
          </div>
        ))}
        <button onClick={() => update('experience', [...resumeData.experience, { company: '', position: '', startDate: '', endDate: '', description: '' }])}
          className="text-blue-600 text-sm font-medium hover:underline">+ Add Experience</button>
      </div>

      {/* Education */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🎓 Education</h2>
        {resumeData.education.map((edu, i) => (
          <div key={i} className="space-y-3 mb-4">
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="School" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={edu.school} onChange={e => updateEducation(i, 'school', e.target.value)} />
              <input type="text" placeholder="Degree" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={edu.degree} onChange={e => updateEducation(i, 'degree', e.target.value)} />
              <input type="text" placeholder="Field of Study" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={edu.field} onChange={e => updateEducation(i, 'field', e.target.value)} />
              <input type="text" placeholder="Start Date" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={edu.startDate} onChange={e => updateEducation(i, 'startDate', e.target.value)} />
              <input type="text" placeholder="End Date" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={edu.endDate} onChange={e => updateEducation(i, 'endDate', e.target.value)} />
            </div>
          </div>
        ))}
        <button onClick={() => update('education', [...resumeData.education, { school: '', degree: '', field: '', startDate: '', endDate: '' }])}
          className="text-blue-600 text-sm font-medium hover:underline">+ Add Education</button>
      </div>

      {/* Skills */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🛠️ Skills</h2>
        <input type="text" placeholder="Type a skill and press Enter..." onKeyDown={addSkill}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 mb-3" />
        <div className="flex flex-wrap gap-2">
          {resumeData.skills.map((skill, i) => (
            <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              {skill}
              <button onClick={() => removeSkill(i)} className="text-blue-400 hover:text-red-500 font-bold">×</button>
            </span>
          ))}
        </div>
      </div>

      {/* Projects */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🚀 Projects</h2>
        {resumeData.projects.map((proj, i) => (
          <div key={i} className="space-y-3 mb-4 pb-4 border-b border-gray-100">
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Project Name" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={proj.name} onChange={e => updateProject(i, 'name', e.target.value)} />
              <input type="text" placeholder="Technologies Used" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" value={proj.technologies} onChange={e => updateProject(i, 'technologies', e.target.value)} />
              <input type="text" placeholder="Project Link" className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 col-span-2" value={proj.link} onChange={e => updateProject(i, 'link', e.target.value)} />
            </div>
            <textarea placeholder="Describe your project..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 min-h-20" value={proj.description} onChange={e => updateProject(i, 'description', e.target.value)} />
          </div>
        ))}
        <button onClick={() => update('projects', [...resumeData.projects, { name: '', description: '', technologies: '', link: '' }])}
          className="text-blue-600 text-sm font-medium hover:underline">+ Add Project</button>
      </div>
    </div>
  );
}
