import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Builder from './pages/Builder';

const hasValidToken = () => {
  const token = localStorage.getItem('token');
  return Boolean(token && token !== 'null' && token !== 'undefined');
};

const PrivateRoute = ({ children }) => {
  return hasValidToken() ? children : <Navigate to="/login" />;
};

const RootRoute = () => {
  return hasValidToken() ? <Navigate to="/dashboard" /> : <Home />;
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
          <Navbar />
          <Routes>
            <Route path="/" element={<RootRoute />} />
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/builder" element={<PrivateRoute><Builder /></PrivateRoute>} />
            <Route path="/builder/:id" element={<PrivateRoute><Builder /></PrivateRoute>} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
