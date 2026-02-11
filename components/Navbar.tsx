
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const location = useLocation();

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-600 flex items-center gap-2">
          <i className="fas fa-briefcase"></i>
          <span>TalentMatch AI</span>
        </Link>
        <div className="flex items-center space-x-8">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link to="/admin" className={`font-medium ${location.pathname === '/admin' ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>Admin Panel</Link>
              ) : (
                <>
                  <Link to="/dashboard" className={`font-medium ${location.pathname === '/dashboard' ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>Dashboard</Link>
                  <Link to="/upload" className={`font-medium ${location.pathname === '/upload' ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>Analyze Resume</Link>
                </>
              )}
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-slate-400">Hello, {user.name}</span>
                <button 
                  onClick={onLogout}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
