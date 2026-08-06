import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      {/* Hero Section */}
      <div className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-300 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-8 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
            <span>Powered by Advanced AI & Real-Time Intelligence</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8 leading-[1.1]">
            Build <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">ATS-Beating Resumes</span> <br className="hidden sm:inline" />
            With Real-Time AI Intelligence
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-3xl mx-auto font-normal leading-relaxed">
            Score your resume against Job Descriptions, rewrite bullet points with quantifiable impact, synthesize cover letters, and export print-ready PDFs in seconds.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button 
              onClick={() => navigate(token ? '/dashboard' : '/signup')}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold px-8 py-4 rounded-2xl text-base hover:opacity-95 transition-all duration-300 shadow-xl shadow-indigo-500/25 hover:scale-[1.02]"
            >
              🚀 Build Your Resume Now
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white font-bold px-8 py-4 rounded-2xl text-base hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-300 backdrop-blur-md shadow-sm"
            >
              Sign In to Account →
            </button>
          </div>

          {/* Hero Feature Showcase Card */}
          <div className="max-w-5xl mx-auto rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden text-left">
            <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800/80 mb-6 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                <span className="ml-2 font-mono text-slate-600 dark:text-slate-400 font-semibold">Resumify AI Copilot Engine</span>
              </div>
              <span className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 px-3 py-1 rounded-full text-[11px] font-mono font-semibold">ATS Readability: 96/100</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="bg-slate-50 dark:bg-slate-950/80 rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80">
                <div className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs mb-2">🎯 JD KEYWORD MATCHING</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">88% Match</div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Targeting Senior Frontend Engineer at Tech Corp</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] px-2 py-0.5 rounded border border-emerald-500/20 font-medium">+ React 19</span>
                  <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] px-2 py-0.5 rounded border border-emerald-500/20 font-medium">+ TypeScript</span>
                  <span className="bg-rose-500/10 text-rose-700 dark:text-rose-300 text-[10px] px-2 py-0.5 rounded border border-rose-500/20 font-medium">Missing: GraphQL</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/80 rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80">
                <div className="text-indigo-600 dark:text-indigo-400 font-semibold text-xs mb-2">⚡ STAR BULLET REWRITER</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-through mb-2 font-mono">"Worked on backend APIs with Express"</p>
                <p className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold font-mono">"Architected RESTful Express microservices reducing API latency by 42%"</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/80 rounded-2xl p-5 border border-slate-200 dark:border-slate-800/80">
                <div className="text-purple-600 dark:text-purple-400 font-semibold text-xs mb-2">✉️ COVER LETTER SYNTHESIS</div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  "Tailored cover letter generated in 2 seconds aligning your key achievements directly with hiring requirements..."
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Features Grid Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
            Engineered for High-Growth Tech Roles
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
            Everything software engineers, product managers, and data analysts need to pass ATS screening.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: '🤖', 
              title: 'AI Resume Optimization', 
              desc: 'Leverages advanced AI models with tailored prompts for ATS scoring and structural suggestions.' 
            },
            { 
              icon: '🎯', 
              title: 'Job Description Matcher', 
              desc: 'Compare your resume directly against targeted tech job descriptions to identify missing key skills.' 
            },
            { 
              icon: '⚡', 
              title: 'STAR Bullet Enhancer', 
              desc: 'Convert weak bullet points into metric-driven statements with strong action verbs.' 
            },
            { 
              icon: '✉️', 
              title: 'Cover Letter Generator', 
              desc: 'Instantly draft custom cover letters tailored to your target company and role.' 
            },
            { 
              icon: '🎨', 
              title: 'Modern Live Preview', 
              desc: 'Real-time rendering side-by-side with your editor with dynamic template switching.' 
            },
            { 
              icon: '📄', 
              title: 'Clean PDF Export', 
              desc: 'Export high-definition A4 PDF documents formatted cleanly for corporate ATS systems.' 
            },
          ].map((feature, i) => (
            <div key={i} className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 hover:border-indigo-500/50 transition-all duration-300 backdrop-blur-md shadow-sm group">
              <div className="text-3xl mb-4 p-3 bg-slate-100 dark:bg-slate-950 rounded-xl w-fit border border-slate-200 dark:border-slate-800 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-10 text-center text-slate-500 dark:text-slate-400 text-xs">
        <p className="max-w-7xl mx-auto px-6">
          Resumify AI Resume Builder • Powerful ATS Optimization & Real-Time Intelligence
        </p>
      </footer>
    </div>
  );
}
