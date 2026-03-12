export default function Professional({ data }) {
  const { personalInfo, summary, experience, education, skills, projects } = data;
  return (
    <div style={{fontFamily:'Arial, sans-serif', fontSize:'12px', color:'#1e293b', background:'white', width:'100%', margin:'0 auto', display:'flex', minHeight:'100%'}}>
      {/* Sidebar */}
      <div style={{width:'35%', background:'#0f172a', color:'white', padding:'32px 24px', flexShrink:0}}>
        {/* Name */}
        <div style={{marginBottom:'28px', paddingBottom:'20px', borderBottom:'1px solid #334155'}}>
          <h1 style={{fontSize:'20px', fontWeight:'800', margin:'0 0 4px 0', lineHeight:'1.3'}}>{personalInfo.name || 'Your Name'}</h1>
        </div>

        {/* Contact */}
        <div style={{marginBottom:'24px'}}>
          <h2 style={{fontSize:'9px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', color:'#94a3b8', marginBottom:'12px'}}>Contact</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
            {personalInfo.email && <p style={{fontSize:'10px', color:'#cbd5e1', margin:'0', wordBreak:'break-all'}}>📧 {personalInfo.email}</p>}
            {personalInfo.phone && <p style={{fontSize:'10px', color:'#cbd5e1', margin:'0'}}>📞 {personalInfo.phone}</p>}
            {personalInfo.location && <p style={{fontSize:'10px', color:'#cbd5e1', margin:'0'}}>📍 {personalInfo.location}</p>}
            {personalInfo.linkedin && <p style={{fontSize:'10px', color:'#cbd5e1', margin:'0', wordBreak:'break-all'}}>💼 {personalInfo.linkedin}</p>}
            {personalInfo.github && <p style={{fontSize:'10px', color:'#cbd5e1', margin:'0', wordBreak:'break-all'}}>🐙 {personalInfo.github}</p>}
          </div>
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div style={{marginBottom:'24px'}}>
            <h2 style={{fontSize:'9px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', color:'#94a3b8', marginBottom:'12px'}}>Skills</h2>
            <div style={{display:'flex', flexDirection:'column', gap:'6px'}}>
              {skills.map((skill, i) => (
                <div key={i}>
                  <p style={{fontSize:'11px', color:'#e2e8f0', margin:'0 0 3px 0'}}>{skill}</p>
                  <div style={{background:'#334155', borderRadius:'4px', height:'4px'}}>
                    <div style={{background:'linear-gradient(90deg, #3b82f6, #8b5cf6)', height:'4px', borderRadius:'4px', width:`${Math.min(70 + (i * 7) % 30, 100)}%`}}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.some(e => e.school) && (
          <div style={{marginBottom:'24px'}}>
            <h2 style={{fontSize:'9px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'2px', color:'#94a3b8', marginBottom:'12px'}}>Education</h2>
            {education.map((edu, i) => edu.school && (
              <div key={i} style={{marginBottom:'12px'}}>
                <p style={{fontWeight:'700', color:'#e2e8f0', fontSize:'11px', margin:'0'}}>{edu.school}</p>
                <p style={{color:'#94a3b8', fontSize:'10px', margin:'3px 0'}}>{edu.degree}{edu.field && ` in ${edu.field}`}</p>
                <p style={{color:'#64748b', fontSize:'10px', margin:'0'}}>{edu.startDate} – {edu.endDate}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div style={{flex:1, padding:'32px 28px'}}>
        {summary && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#0f172a', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #0f172a', paddingBottom:'6px', marginBottom:'10px'}}>About Me</h2>
            <p style={{color:'#475569', lineHeight:'1.7', fontSize:'11.5px'}}>{summary}</p>
          </div>
        )}

        {experience.some(e => e.company) && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#0f172a', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #0f172a', paddingBottom:'6px', marginBottom:'12px'}}>Experience</h2>
            {experience.map((exp, i) => exp.company && (
              <div key={i} style={{marginBottom:'16px', position:'relative', paddingLeft:'12px'}}>
                <div style={{position:'absolute', left:0, top:'5px', width:'6px', height:'6px', borderRadius:'50%', background:'#3b82f6'}}></div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                  <div>
                    <p style={{fontWeight:'700', color:'#0f172a', fontSize:'12.5px', margin:'0'}}>{exp.position}</p>
                    <p style={{color:'#3b82f6', fontSize:'11px', margin:'2px 0', fontWeight:'600'}}>{exp.company}</p>
                  </div>
                  <span style={{background:'#f1f5f9', color:'#475569', padding:'2px 8px', borderRadius:'4px', fontSize:'10px', fontWeight:'600', whiteSpace:'nowrap'}}>{exp.startDate} – {exp.endDate}</span>
                </div>
                <p style={{color:'#64748b', fontSize:'11px', marginTop:'5px', lineHeight:'1.6'}}>{exp.description}</p>
              </div>
            ))}
          </div>
        )}

        {projects.some(p => p.name) && (
          <div style={{marginBottom:'22px'}}>
            <h2 style={{fontSize:'10px', fontWeight:'700', color:'#0f172a', textTransform:'uppercase', letterSpacing:'2px', borderBottom:'2px solid #0f172a', paddingBottom:'6px', marginBottom:'12px'}}>Projects</h2>
            {projects.map((proj, i) => proj.name && (
              <div key={i} style={{marginBottom:'14px', paddingLeft:'12px', position:'relative'}}>
                <div style={{position:'absolute', left:0, top:'5px', width:'6px', height:'6px', borderRadius:'50%', background:'#8b5cf6'}}></div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <p style={{fontWeight:'700', color:'#0f172a', fontSize:'12px', margin:'0'}}>{proj.name}</p>
                  {proj.link && <a href={proj.link} style={{color:'#3b82f6', fontSize:'10px', fontWeight:'600'}}>🔗 View</a>}
                </div>
                {proj.technologies && <p style={{color:'#8b5cf6', fontSize:'10px', margin:'3px 0', fontWeight:'600'}}>{proj.technologies}</p>}
                <p style={{color:'#64748b', fontSize:'11px', lineHeight:'1.6', marginTop:'4px'}}>{proj.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
