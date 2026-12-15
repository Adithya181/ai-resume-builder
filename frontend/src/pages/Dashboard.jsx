import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/axios';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => { 
    loadResumes(); 
  }, []);

  const loadResumes = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/resume');
      setResumes(res.data);
    } catch (err) { 
      console.error('Failed to load resumes:', err); 
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await apiClient.delete(`/api/resume/${id}`);
      setResumes(resumes.filter(r => r._id !== id));
    } catch (err) { 
      console.error('Delete failed:', err); 
    }
  };

  const filteredResumes = resumes.filter(r => {
    const name = r.personalInfo?.name || '';
    const skills = (r.skills || []).join(' ');
    const query = searchTerm.toLowerCase();
    return name.toLowerCase().includes(query) || skills.toLowerCase().includes(query);
  });

  const templateBadges = {
    modern: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    classic: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
    professional: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Welcome Header */}
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Welcome back, {user.name || 'Developer'}!
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-1">
                Manage, optimize, and evaluate your resumes against tech job descriptions.
              </p>
            </div>
            
            <button 
              onClick={() => navigate('/builder?new=true')}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold px-6 py-3 rounded-xl text-xs transition shadow-lg shadow-indigo-500/25 flex items-center gap-2"
            >
              <span>✨</span> Create New Resume
            </button>
          </div>
        </div>

        {/* Statistics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Resumes', value: resumes.length, icon: '📄', color: 'text-indigo-600 dark:text-indigo-400' },
            { label: 'Active Template', value: resumes[0]?.template || 'Modern', icon: '🎨', color: 'text-purple-600 dark:text-purple-400' },
            { label: 'Total Skills Recorded', value: resumes.reduce((acc, r) => acc + (r.skills?.length || 0), 0), icon: '⚡', color: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Last Modified', value: resumes[0] ? new Date(resumes[0].updatedAt).toLocaleDateString() : 'N/A', icon: '🕒', color: 'text-amber-600 dark:text-amber-400' },
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 backdrop-blur-md shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <span className="text-2xl">{stat.icon}</span>
                <span className={`text-xl font-extrabold ${stat.color} capitalize`}>{stat.value}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-xs font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Search & Actions Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/60 p-4 rounded-2xl shadow-sm">
          <div className="relative w-full sm:w-96">
            <span className="absolute left-3.5 top-2.5 text-slate-500 text-xs">🔍</span>
            <input 
              type="text"
              placeholder="Search resumes by candidate name or skills..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-slate-900 dark:text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
            Showing {filteredResumes.length} of {resumes.length} document(s)
          </span>
        </div>

        {/* Resumes Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-slate-100 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-48 animate-pulse flex flex-col justify-between">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredResumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResumes.map(resume => (
              <div key={resume._id} className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden transition-all duration-300 shadow-xl flex flex-col justify-between group">
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border ${templateBadges[resume.template] || templateBadges.modern}`}>
                      {resume.template || 'Modern'} Template
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(resume.updatedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                      {resume.personalInfo?.name || 'Untitled Resume'}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                      {resume.personalInfo?.email || 'No email specified'}
                    </p>
                  </div>

                  {/* Skills Pills Preview */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(resume.skills || []).slice(0, 4).map((skill, idx) => (
                      <span key={idx} className="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-[10px] px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))}
                    {(resume.skills || []).length > 4 && (
                      <span className="text-slate-500 text-[10px] self-center">
                        +{(resume.skills || []).length - 4} more
                      </span>
                    )}
                  </div>

                  {/* AI Quick Tools for this Resume */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">AI Suite:</span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => navigate(`/builder/${resume._id}?ai=audit`)}
                        className="bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                        title="Run ATS Audit on this resume"
                      >
                        <span>📊</span> ATS
                      </button>
                      <button
                        onClick={() => navigate(`/builder/${resume._id}?ai=jd`)}
                        className="bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                        title="Match this resume against target Job Description"
                      >
                        <span>🎯</span> JD Match
                      </button>
                      <button
                        onClick={() => navigate(`/builder/${resume._id}?ai=cover`)}
                        className="bg-pink-50 dark:bg-pink-950/60 hover:bg-pink-100 dark:hover:bg-pink-900/60 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-800 px-2 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
                        title="Generate cover letter based on this resume"
                      >
                        <span>✉️</span> Letter
                      </button>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800/80 p-4 flex gap-3">
                  <button 
                    onClick={() => navigate(`/builder/${resume._id}`)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <span>✏️</span> Open in Builder
                  </button>
                  <button 
                    onClick={() => handleDelete(resume._id)}
                    className="bg-slate-200 dark:bg-slate-800 hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-400 text-slate-600 dark:text-slate-400 px-3.5 py-2 rounded-xl text-xs transition"
                    title="Delete Resume"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}

            {/* Create New Tile */}
            <div 
              onClick={() => navigate('/builder?new=true')}
              className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500/60 bg-white dark:bg-slate-900/30 hover:bg-slate-50 dark:hover:bg-slate-900/60 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 min-h-[220px] group shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform">
                ➕
              </div>
              <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Create New Resume
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Start fresh with AI optimization</p>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center shadow-xl">
            <span className="text-4xl">📄</span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-3">No Resumes Found</h3>
            <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 mb-6 max-w-sm mx-auto">
              {searchTerm ? 'No resumes match your search query.' : 'Create your first AI-optimized resume to start applying for top tech roles.'}
            </p>
            <button 
              onClick={() => navigate('/builder?new=true')}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold px-6 py-3 rounded-xl text-xs transition shadow-lg shadow-indigo-500/25 inline-flex items-center gap-2"
            >
              🚀 Create Resume Now
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
