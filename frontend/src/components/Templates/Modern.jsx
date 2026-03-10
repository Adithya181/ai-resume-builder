export default function Modern({ data }) {
  const { personalInfo, summary, experience, education, skills, projects } = data;
  return (
    <div style={{fontFamily:'Arial, sans-serif', fontSize:'12px', color:'#333', background:'white', minHeight:'297mm', width:'210mm', margin:'0 auto'}}>
      {/* Header */}
      <div style={{background:'#2563eb', color:'white', padding:'30px 40px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'bold', margin:'0 0 10px 0'}}>{personalInfo.name || 'Your Name'}</h1>
        <div style={{display:'flex', flexWrap:'wrap', gap:'15px', fontSize:'11px', color:'#bfdbfe'}}>
          {personalInfo.email && <span>📧 {personalInfo.email}</span>}
          {personalInfo.phone && <span>📞 {personalInfo.phone}</span>}
          {personalInfo.location && <span>📍 {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>💼 {personalInfo.linkedin}</span>}
          {personalInfo.github && <span>🐙 {personalInfo.github}</span>}
        </div>
      </div>
      <div style={{padding:'30px 40px'}}>
        {/* Summary */}
        {summary && <div style={{marginBottom:'20px'}}>
          <h2 style={{fontSize:'11px', fontWeight:'bold', color:'#2563eb', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #bfdbfe', paddingBottom:'5px', marginBottom:'10px'}}>Profile</h2>
          <p style={{color:'#555', lineHeight:'1.6'}}>{summary}</p>
        </div>}
        {/* Experience */}
        {experience.some(e => e.company) && <div style={{marginBottom:'20px'}}>
          <h2 style={{fontSize:'11px', fontWeight:'bold', color:'#2563eb', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #bfdbfe', paddingBottom:'5px', marginBottom:'10px'}}>Experience</h2>
          {experience.map((exp, i) => exp.company && (
            <div key={i} style={{marginBottom:'15px'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                <div>
                  <p style={{fontWeight:'bold', color:'#1e293b', margin:'0'}}>{exp.position}</p>
                  <p style={{color:'#2563eb', fontSize:'11px', margin:'2px 0'}}>{exp.company}</p>
                </div>
                <p style={{color:'#94a3b8', fontSize:'11px'}}>{exp.startDate} - {exp.endDate}</p>
              </div>
              <p style={{color:'#555', fontSize:'11px', marginTop:'5px', lineHeight:'1.5'}}>{exp.description}</p>
            </div>
          ))}
        </div>}
        {/* Education */}
        {education.some(e => e.school) && <div style={{marginBottom:'20px'}}>
          <h2 style={{fontSize:'11px', fontWeight:'bold', color:'#2563eb', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #bfdbfe', paddingBottom:'5px', marginBottom:'10px'}}>Education</h2>
          {education.map((edu, i) => edu.school && (
            <div key={i} style={{display:'flex', justifyContent:'space-between', marginBottom:'10px'}}>
              <div>
                <p style={{fontWeight:'bold', color:'#1e293b', margin:'0'}}>{edu.school}</p>
                <p style={{color:'#555', fontSize:'11px', margin:'2px 0'}}>{edu.degree} {edu.field && `in ${edu.field}`}</p>
              </div>
              <p style={{color:'#94a3b8', fontSize:'11px'}}>{edu.startDate} - {edu.endDate}</p>
            </div>
          ))}
        </div>}
        {/* Skills */}
        {skills.length > 0 && <div style={{marginBottom:'20px'}}>
          <h2 style={{fontSize:'11px', fontWeight:'bold', color:'#2563eb', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #bfdbfe', paddingBottom:'5px', marginBottom:'10px'}}>Skills</h2>
          <div style={{display:'flex', flexWrap:'wrap', gap:'8px'}}>
            {skills.map((skill, i) => <span key={i} style={{background:'#eff6ff', color:'#2563eb', padding:'4px 12px', borderRadius:'20px', fontSize:'11px'}}>{skill}</span>)}
          </div>
        </div>}
        {/* Projects */}
        {projects.some(p => p.name) && <div style={{marginBottom:'20px'}}>
          <h2 style={{fontSize:'11px', fontWeight:'bold', color:'#2563eb', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #bfdbfe', paddingBottom:'5px', marginBottom:'10px'}}>Projects</h2>
          {projects.map((proj, i) => proj.name && (
            <div key={i} style={{marginBottom:'12px'}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <p style={{fontWeight:'bold', color:'#1e293b', margin:'0'}}>{proj.name}</p>
                {proj.link && <a href={proj.link} style={{color:'#2563eb', fontSize:'11px'}}>🔗 Link</a>}
              </div>
              <p style={{color:'#94a3b8', fontSize:'11px', margin:'2px 0'}}>{proj.technologies}</p>
              <p style={{color:'#555', fontSize:'11px', lineHeight:'1.5'}}>{proj.description}</p>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
}
