
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Link } from 'react-router-dom';
import { User, Job, ResumeData, MatchResult } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ResumeUpload from './components/ResumeUpload';
import AdminDashboard from './components/AdminDashboard';
import Navbar from './components/Navbar';

const INITIAL_JOBS: Job[] = [
  {
    id: '1',
    title: 'Senior Frontend Developer',
    company: 'TechCorp Solutions',
    description: 'Looking for a React expert with strong CSS and TypeScript skills.',
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
    location: 'Remote',
    postedAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Data Scientist',
    company: 'Insights Inc.',
    description: 'Passionate about AI and ML. Expertise in Python and SQL required.',
    requiredSkills: ['Python', 'SQL', 'TensorFlow', 'Pandas', 'Machine Learning'],
    location: 'San Francisco, CA',
    postedAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Product Designer',
    company: 'DesignFlow',
    description: 'UI/UX specialist with Figma experience.',
    requiredSkills: ['Figma', 'UI/UX Design', 'Prototyping', 'User Research'],
    location: 'New York, NY',
    postedAt: new Date().toISOString()
  }
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [jobs, setJobs] = useState<Job[]>(() => {
    const saved = localStorage.getItem('jobs');
    return saved ? JSON.parse(saved) : INITIAL_JOBS;
  });
  const [resumes, setResumes] = useState<ResumeData[]>(() => {
    const saved = localStorage.getItem('resumes');
    return saved ? JSON.parse(saved) : [];
  });
  const [matchResults, setMatchResults] = useState<Record<string, MatchResult[]>>(() => {
    const saved = localStorage.getItem('matchResults');
    return saved ? JSON.parse(saved) : {};
  });

  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(currentUser));
    localStorage.setItem('jobs', JSON.stringify(jobs));
    localStorage.setItem('resumes', JSON.stringify(resumes));
    localStorage.setItem('matchResults', JSON.stringify(matchResults));
  }, [currentUser, jobs, resumes, matchResults]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') navigate('/admin');
    else navigate('/dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/');
  };

  const addResume = (resume: ResumeData) => {
    setResumes(prev => [...prev, resume]);
  };

  const addJob = (job: Job) => {
    setJobs(prev => [...prev, job]);
  };

  const updateMatchResults = (resumeId: string, results: MatchResult[]) => {
    setMatchResults(prev => ({ ...prev, [resumeId]: results }));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={currentUser} onLogout={handleLogout} />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={
            <div className="text-center py-20">
              <h1 className="text-5xl font-extrabold text-slate-900 mb-6">
                Next-Gen <span className="text-blue-600">AI Resume Matching</span>
              </h1>
              <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
                Bridge the gap between talent and opportunity. Analyze your skills, optimize your profile, and find your perfect job match in seconds.
              </p>
              {!currentUser && (
                <Link to="/login" className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:bg-blue-700 transition-all">
                  Get Started Now
                </Link>
              )}
            </div>
          } />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/dashboard" element={
            <Dashboard 
              user={currentUser} 
              resumes={resumes.filter(r => r.userId === currentUser?.id)} 
              jobs={jobs}
              matchResults={matchResults}
            />
          } />
          <Route path="/upload" element={
            <ResumeUpload 
              user={currentUser} 
              onComplete={addResume} 
              jobs={jobs} 
              onMatch={updateMatchResults}
            />
          } />
          <Route path="/admin" element={
            <AdminDashboard 
              user={currentUser} 
              jobs={jobs} 
              onAddJob={addJob} 
            />
          } />
        </Routes>
      </main>
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-4">© 2025 TalentMatch AI. Powered by Gemini.</p>
          <div className="flex justify-center space-x-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
