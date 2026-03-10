export default function Professional({ data }) {
  const { personalInfo, summary, experience, education, skills, projects } = data;
  return (
    <div className="bg-white text-sm flex" style={{minHeight:'297mm'}}>
      {/* Left Sidebar */}
      <div className="bg-gray-800 text-white w-1/3 p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold">{personalInfo.name || 'Your Name'}</h1>
          <div className="mt-3 space-y-1 text-gray-300 text-xs">
            {personalInfo.email && <p>📧 {personalInfo.email}</p>}
            {personalInfo.phone && <p>📞 {personalInfo.phone}</p>}
            {personalInfo.location && <p>📍 {personalInfo.location}</p>}
            {personalInfo.linkedin && <p>💼 {personalInfo.linkedin}</p>}
            {personalInfo.github && <p>🐙 {personalInfo.github}</p>}
          </div>
        </div>
        {skills.length > 0 && <div>
          <h2 className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-3">Skills</h2>
          <div className="space-y-1">
            {skills.map((skill, i) => <div key={i} className="bg-gray-700 text-gray-200 px-2 py-1 rounded text-xs">{skill}</div>)}
          </div>
        </div>}
        {education.some(e => e.school) && <div>
          <h2 className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-3">Education</h2>
          {education.map((edu, i) => edu.school && (
            <div key={i} className="mb-3">
              <p className="font-semibold text-white text-xs">{edu.school}</p>
              <p className="text-gray-400 text-xs">{edu.degree}</p>
              <p className="text-gray-500 text-xs">{edu.startDate} - {edu.endDate}</p>
            </div>
          ))}
        </div>}
      </div>
      {/* Right Content */}
      <div className="flex-1 p-6 space-y-5">
        {summary && <div>
          <h2 className="text-gray-800 font-bold uppercase tracking-widest text-xs mb-2 border-b border-gray-200 pb-1">About Me</h2>
          <p className="text-gray-600">{summary}</p>
        </div>}
        {experience.some(e => e.company) && <div>
          <h2 className="text-gray-800 font-bold uppercase tracking-widest text-xs mb-3 border-b border-gray-200 pb-1">Experience</h2>
          {experience.map((exp, i) => exp.company && (
            <div key={i} className="mb-4">
              <div className="flex justify-between">
                <p className="font-bold text-gray-800">{exp.position}</p>
                <p className="text-gray-400 text-xs">{exp.startDate} - {exp.endDate}</p>
              </div>
              <p className="text-gray-500 text-xs">{exp.company}</p>
              <p className="text-gray-600 text-xs mt-1">{exp.description}</p>
            </div>
          ))}
        </div>}
        {projects.some(p => p.name) && <div>
          <h2 className="text-gray-800 font-bold uppercase tracking-widest text-xs mb-3 border-b border-gray-200 pb-1">Projects</h2>
          {projects.map((proj, i) => proj.name && (
            <div key={i} className="mb-3">
              <div className="flex justify-between">
                <p className="font-bold text-gray-800">{proj.name}</p>
                {proj.link && <a href={proj.link} className="text-blue-500 text-xs">🔗 Link</a>}
              </div>
              <p className="text-gray-400 text-xs">{proj.technologies}</p>
              <p className="text-gray-600 text-xs mt-1">{proj.description}</p>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}
