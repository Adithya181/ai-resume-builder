import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
          🤖 Powered by Groq AI
        </div>
        <h1 className="text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
          Build Your Perfect
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600"> Resume</span>
          <br />in Minutes
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Create professional resumes with AI-powered suggestions, beautiful templates, and instant PDF download. Land your dream job faster!
        </p>
        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate(token ? '/dashboard' : '/signup')}
            className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition shadow-lg hover:shadow-blue-200">
            🚀 Get Started Free
          </button>
          <button onClick={() => navigate('/login')}
            className="bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition shadow-lg border border-gray-200">
            Login →
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Everything you need to land your dream job</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: '🤖', title: 'AI Suggestions', desc: 'Get personalized improvement tips powered by Groq AI to make your resume stand out' },
            { icon: '🎨', title: '3 Pro Templates', desc: 'Choose from Modern, Classic, and Professional templates designed by experts' },
            { icon: '⚡', title: 'Live Preview', desc: 'See your resume update in real time as you type — no refresh needed' },
            { icon: '📄', title: 'PDF Download', desc: 'Download your resume as a clean, ATS-friendly PDF in one click' },
            { icon: '💾', title: 'Auto Save', desc: 'Your resume is automatically saved to the cloud so you never lose progress' },
            { icon: '📊', title: 'Resume Score', desc: 'Get an AI-powered score out of 100 and know exactly how to improve' },
          ].map((f, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
              <p className="text-4xl mb-4">{f.icon}</p>
              <h3 className="text-lg font-bold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', icon: '👤', title: 'Sign Up', desc: 'Create your free account in seconds' },
              { step: '2', icon: '📝', title: 'Fill Details', desc: 'Add your experience, skills and projects' },
              { step: '3', icon: '🤖', title: 'Get AI Tips', desc: 'Let AI analyze and improve your resume' },
              { step: '4', icon: '⬇️', title: 'Download', desc: 'Download as PDF and apply for jobs!' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">{s.step}</div>
                <p className="text-3xl mb-3">{s.icon}</p>
                <h3 className="font-bold text-gray-800 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-6xl mx-auto px-6 py-16 text-center">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to build your resume?</h2>
          <p className="text-blue-100 mb-8 text-lg">Join thousands of job seekers who landed their dream jobs</p>
          <button onClick={() => navigate(token ? '/dashboard' : '/signup')}
            className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition">
            🚀 Start Building for Free
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
        <p>Built with ❤️ by Adithya | AI Resume Builder 2026</p>
      </footer>
    </div>
  );
}
