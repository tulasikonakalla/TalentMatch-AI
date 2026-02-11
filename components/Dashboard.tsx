
import React, { useState, useEffect } from 'react';
import { User, ResumeData, Job, MatchResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Link } from 'react-router-dom';

interface DashboardProps {
  user: User | null;
  resumes: ResumeData[];
  jobs: Job[];
  matchResults: Record<string, MatchResult[]>;
}

const Dashboard: React.FC<DashboardProps> = ({ user, resumes, jobs, matchResults }) => {
  const [isLoading, setIsLoading] = useState(true);
  const latestResume = resumes[resumes.length - 1];
  const results = latestResume ? (matchResults[latestResume.id] || []) : [];

  useEffect(() => {
    // Simulate loading state for dashboard data
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <div className="h-10 w-64 shimmer rounded-lg"></div>
            <div className="h-4 w-96 shimmer rounded-lg"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 h-[400px] shimmer rounded-2xl"></div>
          <div className="lg:col-span-2 space-y-8">
            <div className="h-64 shimmer rounded-2xl"></div>
            <div className="h-32 shimmer rounded-2xl"></div>
            <div className="h-32 shimmer rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!latestResume) {
    return (
      <div className="text-center py-20">
        <h2 className="text-3xl font-bold mb-4">Welcome to your Dashboard</h2>
        <p className="text-slate-500 mb-8">You haven't analyzed any resumes yet. Start now to see your potential matches.</p>
        <Link to="/upload" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">
          Upload Your First Resume
        </Link>
      </div>
    );
  }

  const chartData = results.map(r => {
    const job = jobs.find(j => j.id === r.jobId);
    return {
      name: job?.title || 'Unknown',
      score: r.score
    };
  }).sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Career Insights</h1>
          <p className="text-slate-500 mt-2">Analysis based on your profile uploaded on {new Date(latestResume.parsedAt).toLocaleDateString()}</p>
        </div>
        <Link to="/upload" className="bg-slate-100 text-slate-700 px-6 py-2 rounded-lg font-semibold hover:bg-slate-200 transition-all">
          Update Resume
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <i className="fas fa-user-tag text-blue-500"></i> Extracted Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {latestResume.extractedSkills.map((skill, idx) => (
                <span key={idx} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                  {skill}
                </span>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-slate-50">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Suggested Roles</h4>
              <ul className="space-y-2">
                {latestResume.suggestedRoles.map((role, idx) => (
                  <li key={idx} className="text-slate-700 font-medium flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                    {role}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-50">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Experience</h4>
              <p className="text-2xl font-bold text-slate-800">{latestResume.experienceYears} Years</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-xl text-white">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
              <i className="fas fa-lightbulb"></i> AI Optimization Tip
            </h3>
            <p className="text-sm opacity-90 mb-4">Adding metrics to your work experience (e.g. "Increased sales by 20%") can improve your match score by up to 15%.</p>
            <button className="bg-white text-blue-600 w-full py-2 rounded-lg font-bold text-sm hover:bg-slate-100 transition-colors">Learn More</button>
          </div>
        </div>

        {/* Matches and Charts */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold mb-6">Match Scores Comparison</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.score > 70 ? '#10b981' : entry.score > 40 ? '#3b82f6' : '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-bullseye text-blue-500"></i> Best Fit Jobs
            </h3>
            {results.sort((a, b) => b.score - a.score).map((result, idx) => {
              const job = jobs.find(j => j.id === result.jobId);
              if (!job) return null;
              return (
                <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 transition-all group overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-bold">
                        {job.company.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{job.title}</h4>
                        <p className="text-slate-500 text-sm">{job.company} • {job.location}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className={`text-2xl font-black ${result.score > 70 ? 'text-green-500' : result.score > 40 ? 'text-blue-500' : 'text-slate-400'}`}>
                        {result.score}%
                      </div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Match Score</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-50">
                    <div>
                      <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Matching Strengths</h5>
                      <div className="flex flex-wrap gap-1">
                        {result.matchingSkills.map((s, i) => (
                          <span key={i} className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 text-red-400">Skill Gaps</h5>
                      <div className="flex flex-wrap gap-1">
                        {result.missingSkills.map((s, i) => (
                          <span key={i} className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-[10px] font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Analysis Section */}
                  <div className="mt-6 bg-slate-50/80 p-4 rounded-xl border border-slate-100">
                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                      <i className="fas fa-robot text-blue-400"></i> AI Match Analysis
                    </h5>
                    <p className="text-sm text-slate-700 leading-relaxed italic">
                      {result.analysis}
                    </p>
                  </div>

                  <div className="mt-6 flex justify-between items-center">
                    <span className="text-xs text-slate-400">Posted {new Date(job.postedAt).toLocaleDateString()}</span>
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-700 transition-all transform hover:-translate-y-0.5">
                      Apply Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
