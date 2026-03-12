import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:4000/api/auth/login', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">📄 ResumeAI</Link>
          <h2 className="text-2xl font-bold text-gray-800 mt-4">Welcome back!</h2>
          <p className="text-gray-500 mt-1">Login to continue building your resume</p>
        </div>
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm flex items-center gap-2">⚠️ {error}</div>}
          <div className="mb-5">
            <label className="block text-gray-700 font-semibold mb-2 text-sm">Email Address</label>
            <input type="email" placeholder="john@example.com"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-sm"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2 text-sm">Password</label>
            <input type="password" placeholder="Your password"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-sm"
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>
          <button onClick={handleSubmit} disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition shadow-lg">
            {loading ? '⏳ Logging in...' : 'Login →'}
          </button>
          <p className="text-center text-gray-500 mt-6 text-sm">
            Don't have an account? <Link to="/signup" className="text-blue-600 font-semibold hover:underline">Sign Up Free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
