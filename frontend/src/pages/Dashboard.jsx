import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadResumes(); }, []);

  const loadResumes = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:4000/api/resume', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResumes(res.data);
    } catch (err) { console.log('No resumes found'); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:4000/api/resume/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResumes(resumes.filter(r => r._id !== id));
    } catch (err) { console.error('Delete failed'); }
  };

  const templateColors = {
    modern: 'from-blue-500 to-blue-600',
    classic: 'from-gray-600 to-gray-700',
    professional: 'from-purple-500 to-purple-600'
  };

  const templateIcons = {
    modern: '🎨',
    classic: '📄',
    professional: '💼'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 text-white mb-8 shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-extrabold mb-1">👋 Welcome back, {user.name}!</h1>
              <p className="text-blue-100">Ready to build your perfect resume today?</p>
            </div>
            <button onClick={() => navigate('/builder?new=true')}
              className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition shadow-md hidden md:block">
              ➕ New Resume
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Resumes', value: resumes.length, icon: '📄', color: 'blue' },
            { label: 'Latest Template', value: resumes[0]?.template || 'None', icon: '🎨', color: 'purple' },
            { label: 'Total Skills', value: resumes.reduce((acc, r) => acc + (r.skills?.length || 0), 0), icon: '🛠️', color: 'green' },
            { label: 'Last Updated', value: resumes[0] ? new Date(resumes[0].updatedAt).toLocaleDateString() : 'N/A', icon: '📅', color: 'orange' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <p className="text-3xl mb-2">{stat.icon}</p>
              <p className="text-2xl font-bold text-gray-800 capitalize">{stat.value}</p>
              <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Resumes Section */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">📄 Your Resumes</h2>
          <button onClick={() => navigate('/builder?new=true')}
            className="bg-blue-600 text-white px-5 py-2 rounded-xl font-semibold hover:bg-blue-700 transition text-sm">
            ➕ New Resume
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">⏳</p>
            <p className="text-gray-400">Loading your resumes...</p>
          </div>
        ) : resumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map(resume => (
              <div key={resume._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition group">
                {/* Card Header */}
                <div className={`bg-gradient-to-r ${templateColors[resume.template] || 'from-blue-500 to-blue-600'} p-6 text-white`}>
                  <p className="text-4xl mb-2">{templateIcons[resume.template] || '📄'}</p>
                  <h3 className="text-lg font-bold truncate">{resume.personalInfo?.name || 'Untitled Resume'}</h3>
                  <p className="text-blue-100 text-xs mt-1 capitalize">{resume.template} template</p>
                </div>
                {/* Card Body */}
                <div className="p-5">
                  <div className="space-y-2 mb-4">
                    {resume.personalInfo?.email && (
                      <p className="text-gray-500 text-xs flex items-center gap-2">
                        <span>📧</span> {resume.personalInfo.email}
                      </p>
                    )}
                    {resume.personalInfo?.location && (
                      <p className="text-gray-500 text-xs flex items-center gap-2">
                        <span>📍</span> {resume.personalInfo.location}
                      </p>
                    )}
                    <p className="text-gray-500 text-xs flex items-center gap-2">
                      <span>🛠️</span> {resume.skills?.length || 0} skills added
                    </p>
                    <p className="text-gray-400 text-xs flex items-center gap-2">
                      <span>🕒</span> Updated {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => navigate(`/builder/${resume._id}`)}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition">
                      ✏️ Edit
                    </button>
                    <button onClick={() => handleDelete(resume._id)}
                      className="bg-red-50 text-red-500 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-100 transition">
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Create New Card */}
            <div onClick={() => navigate('/builder?new=true')}
              className="bg-white rounded-2xl shadow-sm border-2 border-dashed border-gray-200 p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition group min-h-48">
              <p className="text-5xl mb-3 group-hover:scale-110 transition">➕</p>
              <p className="text-gray-500 font-semibold group-hover:text-blue-600">Create New Resume</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100">
            <p className="text-6xl mb-4">📄</p>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No resumes yet!</h2>
            <p className="text-gray-500 mb-8">Create your first AI-powered resume and land your dream job</p>
            <button onClick={() => navigate('/builder?new=true')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition shadow-lg">
              🚀 Create My First Resume
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
