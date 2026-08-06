import Modern from './Templates/Modern';
import Classic from './Templates/Classic';
import Professional from './Templates/Professional';

export default function ResumePreview({ resumeData, setResumeData, printRef }) {
  const templates = [
    { id: 'modern', label: '🎨 Modern Tech', icon: '⚡' },
    { id: 'classic', label: '📄 Classic Serif', icon: '🏛️' },
    { id: 'professional', label: '💼 Corporate Pro', icon: '👔' }
  ];

  return (
    <div className="space-y-4">
      {/* Template Switcher */}
      <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-800 rounded-2xl">
        {templates.map(t => (
          <button 
            key={t.id} 
            onClick={() => setResumeData(prev => ({ ...prev, template: t.id }))}
            className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
              resumeData.template === t.id 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900/60'
            }`}
          >
            <span className="mr-1">{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* A4 Paper Container */}
      <div 
        ref={printRef}
        className="resume-paper bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-all duration-300 min-h-[900px] w-full"
      >
        {resumeData.template === 'modern' && <Modern data={resumeData} />}
        {resumeData.template === 'classic' && <Classic data={resumeData} />}
        {resumeData.template === 'professional' && <Professional data={resumeData} />}
      </div>
    </div>
  );
}
