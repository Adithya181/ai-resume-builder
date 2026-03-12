export default function Modern({ data }) {
  const { personalInfo, summary, experience, education, skills, projects } = data;
  return (
    <div style={{fontFamily:'Inter, Arial, sans-serif', fontSize:'12px', color:'#1e293b', background:'white', width:'100%', margin:'0 auto'}}>
      {/* Header */}
      <div style={{background:'linear-gradient(135deg, #1d4ed8 0%, #7c3aed 100%)', color:'white', padding:'32px 40px'}}>
        <h1 style={{fontSize:'26px', fontWeight:'800', margin:'0 0 6px 0', letterSpacing:'-0.5px'}}>{personalInfo.name || 'Your Name'}</h1>
        <div style={{display:'flex', flexWrap:'wrap', gap:'16px', fontSize:'11px', color:'#bfdbfe', marginTop:'10px'}}>
          {personalInfo.email && <span>📧 {personalInfo.email}</span>}
          {personalInfo.phone && <span>📞 {personalInfo.phone}</span>}
          {personalInfo.location && <span>📍 {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>💼 {personalInfo.linkedin}</span>}
          {personalInfo.github && <span>🐙 {personalInfo.github}</span>}
        </div>
      </div>

      <div style={{padding:'28px 40px'}}>
        {/* Summary */}
        {summary && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#1d4ed8', textTransform:'uppercase', letterSpacing:'2px', marginBottom:'8px', display:'flex', alignItems:'center', gap:'6px'}}>
              <span style={{display:'inline-block', width:'20px', height:'2px', background:'#1d4ed8'}}></span> Profile Summary
            </h2>
            <p style={{color:'#475569', lineHeight:'1.7', fontSize:'11.5px'}}>{summary}</p>
          </div>
        )}

        {/* Experience */}
        {experience.some(e => e.company) && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#1d4ed8', textTransform:'uppercase', letterSpacing:'2px', marginBottom:'12px', display:'flex', alignItems:'center', gap:'6px'}}>
              <span style={{display:'inline-block', width:'20px', height:'2px', background:'#1d4ed8'}}></span> Work Experience
            </h2>
            {experience.map((exp, i) => exp.company && (
              <div key={i} style={{marginBottom:'16px', paddingLeft:'14px', borderLeft:'3px solid #dbeafe'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                  <div>
                    <p style={{fontWeight:'700', color:'#0f172a', fontSize:'12.5px', margin:'0'}}>{exp.position}</p>
                    <p style={{color:'#1d4ed8', fontSize:'11px', margin:'3px 0', fontWeight:'600'}}>{exp.company}</p>
                  </div>
                  <span style={{background:'#eff6ff', color:'#1d4ed8', padding:'2px 10px', borderRadius:'20px', fontSize:'10px', fontWeight:'600', whiteSpace:'nowrap'}}>{exp.startDate} – {exp.endDate}</span>
                </div>
                <p style={{color:'#64748b', fontSize:'11px', marginTop:'6px', lineHeight:'1.6'}}>{exp.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.some(e => e.school) && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#1d4ed8', textTransform:'uppercase', letterSpacing:'2px', marginBottom:'12px', display:'flex', alignItems:'center', gap:'6px'}}>
              <span style={{display:'inline-block', width:'20px', height:'2px', background:'#1d4ed8'}}></span> Education
            </h2>
            {education.map((edu, i) => edu.school && (
              <div key={i} style={{display:'flex', justifyContent:'space-between', marginBottom:'10px', paddingLeft:'14px', borderLeft:'3px solid #dbeafe'}}>
                <div>
                  <p style={{fontWeight:'700', color:'#0f172a', fontSize:'12px', margin:'0'}}>{edu.school}</p>
                  <p style={{color:'#64748b', fontSize:'11px', margin:'3px 0'}}>{edu.degree}{edu.field && ` in ${edu.field}`}</p>
                </div>
                <span style={{background:'#eff6ff', color:'#1d4ed8', padding:'2px 10px', borderRadius:'20px', fontSize:'10px', fontWeight:'600', whiteSpace:'nowrap'}}>{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#1d4ed8', textTransform:'uppercase', letterSpacing:'2px', marginBottom:'12px', display:'flex', alignItems:'center', gap:'6px'}}>
              <span style={{display:'inline-block', width:'20px', height:'2px', background:'#1d4ed8'}}></span> Skills
            </h2>
            <div style={{display:'flex', flexWrap:'wrap', gap:'8px'}}>
              {skills.map((skill, i) => (
                <span key={i} style={{background:'#eff6ff', color:'#1d4ed8', padding:'5px 14px', borderRadius:'20px', fontSize:'11px', fontWeight:'600', border:'1px solid #bfdbfe'}}>{skill}</span>
              ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {projects.some(p => p.name) && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#1d4ed8', textTransform:'uppercase', letterSpacing:'2px', marginBottom:'12px', display:'flex', alignItems:'center', gap:'6px'}}>
              <span style={{display:'inline-block', width:'20px', height:'2px', background:'#1d4ed8'}}></span> Projects
            </h2>
            {projects.map((proj, i) => proj.name && (
              <div key={i} style={{marginBottom:'14px', paddingLeft:'14px', borderLeft:'3px solid #dbeafe'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <p style={{fontWeight:'700', color:'#0f172a', fontSize:'12px', margin:'0'}}>{proj.name}</p>
                  {proj.link && <a href={proj.link} style={{color:'#1d4ed8', fontSize:'10px', fontWeight:'600'}}>🔗 View</a>}
                </div>
                {proj.technologies && <p style={{color:'#7c3aed', fontSize:'10px', margin:'3px 0', fontWeight:'600'}}>{proj.technologies}</p>}
                <p style={{color:'#64748b', fontSize:'11px', lineHeight:'1.6', marginTop:'4px'}}>{proj.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
