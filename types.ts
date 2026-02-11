
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Skill {
  name: string;
  level: 'beginner' | 'intermediate' | 'expert' | 'unspecified';
}

export interface ResumeData {
  id: string;
  userId: string;
  rawText: string;
  extractedSkills: string[];
  experienceYears: number;
  summary: string;
  suggestedRoles: string[];
  parsedAt: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  location: string;
  postedAt: string;
}

export interface MatchResult {
  jobId: string;
  score: number;
  matchingSkills: string[];
  missingSkills: string[];
  analysis: string;
}

export interface AppState {
  currentUser: User | null;
  jobs: Job[];
  resumes: ResumeData[];
  matchResults: Record<string, MatchResult[]>;
}
