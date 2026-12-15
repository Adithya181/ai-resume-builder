import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const rawToken = localStorage.getItem('token');
  const token = rawToken && rawToken !== 'null' && rawToken !== 'undefined' ? rawToken : null;
  let user = {};
  try {
    user = JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    user = {};
  }

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Brand Logo - clean without tagline */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center">
              <span className="text-xl">⚡</span>
            </div>
          </div>
          <span className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight group-hover:text-indigo-500 transition-colors">
            Resumify<span className="text-indigo-600 dark:text-indigo-400">.AI</span>
          </span>
        </Link>

        {/* Navigation Actions & Theme Switcher */}
        <div className="flex items-center gap-3">
          
          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-1.5 text-xs font-semibold shadow-sm border border-slate-200 dark:border-slate-700"
            title={`Switch to ${theme === 'dark' ? 'Bright (Light)' : 'Dark'} Mode`}
          >
            <span>{theme === 'dark' ? '☀️ Bright Mode' : '🌙 Dark Mode'}</span>
          </button>

          {token ? (
            <>
              <div className="hidden sm:flex items-center gap-2 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 px-3 py-1.5 rounded-full text-xs text-slate-700 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
                <span className="font-medium">{user.name || 'User'}</span>
              </div>
              
              <Link 
                to="/dashboard" 
                className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all duration-200 ${
                  location.pathname === '/dashboard' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                    : 'text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Dashboard
              </Link>
              
              <Link 
                to="/builder?new=true" 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-md shadow-indigo-500/20 flex items-center gap-1.5"
              >
                <span>✨</span> New Resume
              </Link>
              
              <button 
                onClick={logout} 
                className="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold px-3 py-2 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white text-xs font-semibold px-4 py-2 transition"
              >
                Sign In
              </Link>
              <Link 
                to="/signup" 
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-md shadow-indigo-500/20"
              >
                Get Started Free
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
