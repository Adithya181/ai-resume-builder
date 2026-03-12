export default function Classic({ data }) {
  const { personalInfo, summary, experience, education, skills, projects } = data;
  return (
    <div style={{fontFamily:'Georgia, serif', fontSize:'12px', color:'#1a1a1a', background:'white', width:'100%', margin:'0 auto', padding:'36px 44px'}}>
      {/* Header */}
      <div style={{textAlign:'center', borderBottom:'3px double #1a1a1a', paddingBottom:'16px', marginBottom:'20px'}}>
        <h1 style={{fontSize:'28px', fontWeight:'700', margin:'0 0 8px 0', letterSpacing:'2px', textTransform:'uppercase'}}>{personalInfo.name || 'Your Name'}</h1>
        <div style={{display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'16px', fontSize:'11px', color:'#444'}}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>• {personalInfo.phone}</span>}
          {personalInfo.location && <span>• {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
          {personalInfo.github && <span>• {personalInfo.github}</span>}
        </div>
      </div>

      {summary && (
        <div style={{marginBottom:'18px'}}>
          <h2 style={{fontSize:'12px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'1px solid #1a1a1a', paddingBottom:'4px', marginBottom:'8px'}}>Professional Summary</h2>
          <p style={{color:'#333', lineHeight:'1.7', fontStyle:'italic'}}>{summary}</p>
        </div>
      )}

      {experience.some(e => e.company) && (
        <div style={{marginBottom:'18px'}}>
          <h2 style={{fontSize:'12px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'1px solid #1a1a1a', paddingBottom:'4px', marginBottom:'12px'}}>Experience</h2>
          {experience.map((exp, i) => exp.company && (
            <div key={i} style={{marginBottom:'14px'}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <p style={{fontWeight:'700', fontSize:'12.5px', margin:'0'}}>{exp.position}</p>
                <p style={{color:'#555', fontSize:'11px'}}>{exp.startDate} – {exp.endDate}</p>
              </div>
              <p style={{color:'#555', fontStyle:'italic', fontSize:'11px', margin:'2px 0'}}>{exp.company}</p>
              <p style={{color:'#333', fontSize:'11px', lineHeight:'1.6', marginTop:'4px'}}>{exp.description}</p>
            </div>
          ))}
        </div>
      )}

      {education.some(e => e.school) && (
        <div style={{marginBottom:'18px'}}>
          <h2 style={{fontSize:'12px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'1px solid #1a1a1a', paddingBottom:'4px', marginBottom:'12px'}}>Education</h2>
          {education.map((edu, i) => edu.school && (
            <div key={i} style={{display:'flex', justifyContent:'space-between', marginBottom:'10px'}}>
              <div>
                <p style={{fontWeight:'700', fontSize:'12px', margin:'0'}}>{edu.school}</p>
                <p style={{color:'#555', fontStyle:'italic', fontSize:'11px', margin:'2px 0'}}>{edu.degree}{edu.field && ` in ${edu.field}`}</p>
              </div>
              <p style={{color:'#555', fontSize:'11px'}}>{edu.startDate} – {edu.endDate}</p>
            </div>
          ))}
        </div>
      )}

      {skills.length > 0 && (
        <div style={{marginBottom:'18px'}}>
          <h2 style={{fontSize:'12px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'1px solid #1a1a1a', paddingBottom:'4px', marginBottom:'10px'}}>Skills</h2>
          <p style={{color:'#333', fontSize:'11.5px', lineHeight:'1.8'}}>{skills.join(' • ')}</p>
        </div>
      )}

      {projects.some(p => p.name) && (
        <div style={{marginBottom:'18px'}}>
          <h2 style={{fontSize:'12px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'1px solid #1a1a1a', paddingBottom:'4px', marginBottom:'12px'}}>Projects</h2>
          {projects.map((proj, i) => proj.name && (
            <div key={i} style={{marginBottom:'12px'}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <p style={{fontWeight:'700', fontSize:'12px', margin:'0'}}>{proj.name}{proj.link && <a href={proj.link} style={{color:'#444', fontSize:'10px', marginLeft:'8px'}}>(Link)</a>}</p>
                <p style={{color:'#555', fontStyle:'italic', fontSize:'10px'}}>{proj.technologies}</p>
              </div>
              <p style={{color:'#333', fontSize:'11px', lineHeight:'1.6', marginTop:'4px'}}>{proj.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
