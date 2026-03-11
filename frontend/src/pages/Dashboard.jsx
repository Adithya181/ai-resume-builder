import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:4000/api/resume', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResumes(res.data);
    } catch (err) {
      console.log('No resumes found');
    }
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
    } catch (err) {
      console.error('Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Welcome */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">👋 Welcome, {user.name}!</h1>
              <p className="text-gray-500">Build and manage your AI-powered resumes</p>
            </div>
            <button onClick={() => navigate('/builder?new=true')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700">
              ➕ New Resume
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-blue-600">{resumes.length}</p>
            <p className="text-gray-500 text-sm mt-1">Resumes Created</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-green-600 capitalize">{resumes[0]?.template || '-'}</p>
            <p className="text-gray-500 text-sm mt-1">Latest Template</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-purple-600">{resumes[0]?.skills?.length || '0'}</p>
            <p className="text-gray-500 text-sm mt-1">Skills Added</p>
          </div>
        </div>

        {/* Resumes List */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : resumes.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800">📄 Your Resumes ({resumes.length})</h2>
            {resumes.map(resume => (
              <div key={resume._id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{resume.personalInfo?.name || 'Untitled Resume'}</h3>
                    <p className="text-gray-400 text-sm mt-1">Last updated: {new Date(resume.updatedAt).toLocaleDateString()}</p>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {resume.personalInfo?.email && <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs">{resume.personalInfo.email}</span>}
                      {resume.personalInfo?.location && <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs">{resume.personalInfo.location}</span>}
                      <span className="bg-purple-50 text-purple-600 px-3 py-1 rounded-full text-xs capitalize">{resume.template} template</span>
                      <span className="bg-yellow-50 text-yellow-600 px-3 py-1 rounded-full text-xs">{resume.skills?.length || 0} skills</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => navigate(`/builder/${resume._id}`)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
                      ✏️ Edit
                    </button>
                    <button onClick={() => handleDelete(resume._id)}
                      className="bg-red-50 text-red-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100">
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
            <p className="text-5xl mb-4">📄</p>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No resumes yet!</h2>
            <p className="text-gray-500 mb-6">Create your first AI-powered resume</p>
            <button onClick={() => navigate('/builder?new=true')}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700">
              🚀 Create Resume
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
