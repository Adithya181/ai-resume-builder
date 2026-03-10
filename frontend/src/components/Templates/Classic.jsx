export default function Classic({ data }) {
  const { personalInfo, summary, experience, education, skills, projects } = data;
  return (
    <div className="bg-white text-sm font-serif p-8" style={{minHeight:'297mm'}}>
      {/* Header */}
      <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
        <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-widest">{personalInfo.name || 'Your Name'}</h1>
        <div className="flex justify-center flex-wrap gap-4 mt-2 text-gray-600 text-xs">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
        </div>
      </div>
      {/* Summary */}
      {summary && <div className="mb-5">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b border-gray-400 pb-1 mb-2">Objective</h2>
        <p className="text-gray-700">{summary}</p>
      </div>}
      {/* Experience */}
      {experience.some(e => e.company) && <div className="mb-5">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b border-gray-400 pb-1 mb-3">Work Experience</h2>
        {experience.map((exp, i) => exp.company && (
          <div key={i} className="mb-4">
            <div className="flex justify-between">
              <p className="font-bold text-gray-800">{exp.position}, {exp.company}</p>
              <p className="text-gray-500 text-xs">{exp.startDate} - {exp.endDate}</p>
            </div>
            <p className="text-gray-600 text-xs mt-1">{exp.description}</p>
          </div>
        ))}
      </div>}
      {/* Education */}
      {education.some(e => e.school) && <div className="mb-5">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b border-gray-400 pb-1 mb-3">Education</h2>
        {education.map((edu, i) => edu.school && (
          <div key={i} className="mb-2 flex justify-between">
            <div>
              <p className="font-bold text-gray-800">{edu.school}</p>
              <p className="text-gray-600 text-xs">{edu.degree} {edu.field && `in ${edu.field}`}</p>
            </div>
            <p className="text-gray-500 text-xs">{edu.startDate} - {edu.endDate}</p>
          </div>
        ))}
      </div>}
      {/* Skills */}
      {skills.length > 0 && <div className="mb-5">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b border-gray-400 pb-1 mb-2">Skills</h2>
        <p className="text-gray-700">{skills.join(' • ')}</p>
      </div>}
      {/* Projects */}
      {projects.some(p => p.name) && <div className="mb-5">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest border-b border-gray-400 pb-1 mb-3">Projects</h2>
        {projects.map((proj, i) => proj.name && (
          <div key={i} className="mb-3">
            <p className="font-bold text-gray-800">{proj.name} {proj.link && <a href={proj.link} className="text-gray-500 text-xs font-normal">({proj.link})</a>}</p>
            <p className="text-gray-500 text-xs">{proj.technologies}</p>
            <p className="text-gray-600 text-xs mt-1">{proj.description}</p>
          </div>
        ))}
      </div>}
    </div>
  );
}
