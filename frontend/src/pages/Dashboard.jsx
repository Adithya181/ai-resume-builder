export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">👋 Welcome, {user.name}!</h1>
        <p className="text-gray-500 mb-8">Build your AI-powered resume today</p>
        <a href="/builder" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700">
          🚀 Build My Resume
        </a>
      </div>
    </div>
  );
}
