export interface ATSAnalysisResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  adaptedContent: string;
  coverLetter: string;
  suggestions: string[];
}

export interface AnalyzeJobRequest {
  baseResumeText: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  targetRole?: string;
}