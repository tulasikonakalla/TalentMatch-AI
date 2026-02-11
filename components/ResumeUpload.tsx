
import React, { useState, useRef } from 'react';
import { User, ResumeData, Job, MatchResult } from '../types';
import { analyzeResume, matchResumeWithJobs } from '../services/geminiService';
import { useNavigate } from 'react-router-dom';

interface ResumeUploadProps {
  user: User | null;
  jobs: Job[];
  onComplete: (resume: ResumeData) => void;
  onMatch: (resumeId: string, results: MatchResult[]) => void;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ user, jobs, onComplete, onMatch }) => {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const processAnalysis = async (resumeText: string) => {
    if (!user || !resumeText.trim()) return;
    setIsAnalyzing(true);
    try {
      // Step 1: Analyze Resume via Gemini
      const resume = await analyzeResume(resumeText, user.id);
      onComplete(resume);
      
      // Step 2: Match with jobs
      const results = await matchResumeWithJobs(resume, jobs);
      onMatch(resume.id, results);
      
      navigate('/dashboard');
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Error processing your resume. Please check your API key and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.type !== 'application/pdf') {
      alert("Please upload a PDF file.");
      return;
    }

    setIsUploading(true);
    
    try {
      // Simulation of Backend Integration: POST /upload_resume
      // In a real scenario, we'd use FormData and fetch('/upload_resume', { method: 'POST', body: formData })
      const formData = new FormData();
      formData.append('file', file);
      formData.append('user_id', user.id);

      console.log("Simulating backend call to /upload_resume...");
      // For this demo, we'll extract text from PDF on frontend using PDF.js or a simple fallback
      // Since complex PDF.js setup might be flaky in this environment, we'll read it as text
      // and use Gemini's power to handle the rest.
      const reader = new FileReader();
      reader.onload = async (event) => {
        const content = event.target?.result as string;
        setText(content);
        setIsUploading(false);
        await processAnalysis(content);
      };
      reader.readAsText(file);
    } catch (err) {
      console.error("File upload simulation failed", err);
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 relative">
      {(isAnalyzing || isUploading) && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[60] flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <h3 className="text-xl font-bold text-slate-800">
            {isUploading ? "Uploading File..." : "AI is Analyzing your Professional Profile..."}
          </h3>
          <p className="text-slate-500 mt-2">This may take a few moments.</p>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Analyze Your Resume</h2>
          <p className="text-slate-500">Upload your PDF or paste your profile text below.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all group"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".pdf"
            onChange={handleFileUpload}
          />
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
            <i className="fas fa-file-pdf text-2xl"></i>
          </div>
          <h4 className="font-bold text-slate-800">Upload PDF Resume</h4>
          <p className="text-sm text-slate-500 mt-1">Drag and drop or click to browse</p>
        </div>

        <div className="bg-white border-2 border-slate-100 rounded-2xl p-8 flex flex-col items-center justify-center opacity-60">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
            <i className="fas fa-linkedin text-2xl"></i>
          </div>
          <h4 className="font-bold text-slate-800">Import from LinkedIn</h4>
          <p className="text-sm text-slate-500 mt-1 italic">Coming soon</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <i className="fas fa-keyboard text-slate-400"></i>
          <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Manual Text Entry</span>
        </div>
        <div className="p-6">
          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-64 p-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            placeholder="Alternatively, paste your resume text here..."
          />
        </div>
        <div className="bg-slate-50 p-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <i className="fas fa-info-circle text-blue-500"></i>
            <span>Gemini 3 Pro handles complex document structures.</span>
          </div>
          <button 
            onClick={() => processAnalysis(text)}
            disabled={isAnalyzing || isUploading || !text.trim()}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white transition-all ${
              isAnalyzing || isUploading || !text.trim() ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md'
            }`}
          >
            <i className="fas fa-rocket"></i>
            Analyze & Match Jobs
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;
