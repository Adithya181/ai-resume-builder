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
      {/* Resume Preview */}
      <div id="resume-print" ref={printRef} className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        {resumeData.template === 'modern' && <Modern data={resumeData} />}
        {resumeData.template === 'classic' && <Classic data={resumeData} />}
        {resumeData.template === 'professional' && <Professional data={resumeData} />}
      </div>
    </div>
  );
}
