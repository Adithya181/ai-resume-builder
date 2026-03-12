import Modern from './Templates/Modern';
import Classic from './Templates/Classic';
import Professional from './Templates/Professional';

export default function ResumePreview({ resumeData, setResumeData, printRef }) {
  const templates = ['modern', 'classic', 'professional'];

  return (
    <div>
      {/* Template Switcher */}
      <div className="flex gap-2 mb-4">
        {templates.map(t => (
          <button key={t} onClick={() => setResumeData(prev => ({ ...prev, template: t }))}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${resumeData.template === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-400'}`}>
            {t === 'modern' ? '🎨' : t === 'classic' ? '📄' : '💼'} {t}
          </button>
        ))}
      </div>

      {/* Resume Preview - full A4 size */}
      <div style={{width:'100%', minHeight:'842px', border:'1px solid #e2e8f0', borderRadius:'12px', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.08)', background:'white'}} ref={printRef}>
        {resumeData.template === 'modern' && <Modern data={resumeData} />}
        {resumeData.template === 'classic' && <Classic data={resumeData} />}
        {resumeData.template === 'professional' && <Professional data={resumeData} />}
      </div>
    </div>
  );
}
