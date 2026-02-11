
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData, MatchResult, Job } from "../types";

const API_KEY = process.env.API_KEY || '';

export const analyzeResume = async (text: string, userId: string): Promise<ResumeData> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following resume text and extract structured information. 
    Resume: ${text}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          extractedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          experienceYears: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          suggestedRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["extractedSkills", "experienceYears", "summary", "suggestedRoles"]
      }
    }
  });

  const parsed = JSON.parse(response.text);
  return {
    id: Math.random().toString(36).substr(2, 9),
    userId,
    rawText: text,
    extractedSkills: parsed.extractedSkills,
    experienceYears: parsed.experienceYears,
    summary: parsed.summary,
    suggestedRoles: parsed.suggestedRoles,
    parsedAt: new Date().toISOString(),
  };
};

export const matchResumeWithJobs = async (resume: ResumeData, jobs: Job[]): Promise<MatchResult[]> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const results: MatchResult[] = [];
  
  // To optimize, we match in batches or selectively. For this demo, we'll process top matches via a single LLM call for intelligence.
  const jobsContext = jobs.map(j => ({ id: j.id, title: j.title, skills: j.requiredSkills }));
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Compare the candidate's resume data with the provided list of jobs. 
    Candidate Skills: ${resume.extractedSkills.join(', ')}
    Experience: ${resume.experienceYears} years
    Jobs: ${JSON.stringify(jobsContext)}
    
    Calculate a match score (0-100) based on skill overlap and experience requirements.
    Identify matching skills and missing skills for each job.
    Provide a brief analysis for each.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            jobId: { type: Type.STRING },
            score: { type: Type.NUMBER },
            matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            analysis: { type: Type.STRING }
          },
          required: ["jobId", "score", "matchingSkills", "missingSkills", "analysis"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};
