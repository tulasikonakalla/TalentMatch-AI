
import React, { useState } from 'react';
import { User, Job } from '../types';

interface AdminDashboardProps {
  user: User | null;
  jobs: Job[];
  onAddJob: (job: Job) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, jobs, onAddJob }) => {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [showForm, setShowForm] = useState(false);

  if (!user || user.role !== 'admin') {
    return <div className="text-center py-20 text-red-500 font-bold">Access Denied. Admin only.</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob: Job = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      company,
      location,
      description,
      requiredSkills: skills.split(',').map(s => s.trim()),
      postedAt: new Date().toISOString()
    };
    onAddJob(newJob);
    setTitle('');
    setCompany('');
    setLocation('');
    setDescription('');
    setSkills('');
    setShowForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage job listings and view match statistics.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md"
        >
          {showForm ? 'Cancel' : 'Post New Job'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="text-xl font-bold mb-6">Create Job Listing</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Job Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Company</label>
                <input 
                  type="text" 
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Location</label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Required Skills (Comma separated)</label>
                <input 
                  type="text" 
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. React, Node.js, AWS"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 h-28"
                  required
                />
              </div>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="bg-blue-600 text-white px-10 py-3 rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all">
                Publish Job
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Total Jobs</p>
          <p className="text-4xl font-black text-slate-800">{jobs.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Total Applicants</p>
          <p className="text-4xl font-black text-slate-800">124</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Avg. Match Score</p>
          <p className="text-4xl font-black text-green-500">68%</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-sm font-bold text-slate-500">Job Title</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-500">Company</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-500">Skills</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-500">Posted At</th>
              <th className="px-6 py-4 text-sm font-bold text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job.id} className="border-b border-slate-50 hover:bg-slate-50 transition-all">
                <td className="px-6 py-4 font-semibold text-slate-800">{job.title}</td>
                <td className="px-6 py-4 text-slate-600">{job.company}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {job.requiredSkills.slice(0, 3).map((s, i) => (
                      <span key={i} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">
                        {s}
                      </span>
                    ))}
                    {job.requiredSkills.length > 3 && <span className="text-[10px] text-slate-400">+{job.requiredSkills.length - 3}</span>}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">{new Date(job.postedAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <button className="text-blue-600 hover:text-blue-800 font-bold text-sm">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
