export interface AnalyzedPost {
  transcript: string;
  hook: string;
  caption: string;
  views: number;
  likes: number;
  comments: number;
  url: string;
  hashtags: string[];
  musicTitle: string | null;
  hasTranscript: boolean;
}

export interface ProfileAnalysis {
  username: string;
  topVideos: AnalyzedPost[];
  avgViews: number;
}

export interface HookResult {
  text: string;
  inspiration: string;
  inspiration_post: string;
  pattern: string;
  insight: string;
}

export interface GenerateResponse {
  idea_analysis: string;
  hooks: HookResult[];
}

export interface ScrapeProgress {
  step: string;
  handle: string;
  phase: "pulling" | "transcribing" | "saving" | "done" | "error";
}

export interface UserProfile {
  id: string;
  handle: string;
  description: string;
  competitors: string[];
  created_at: string;
  updated_at: string;
}

export interface Analysis {
  id: string;
  user_id: string;
  user_analysis: ProfileAnalysis | null;
  competitor_analyses: ProfileAnalysis[] | null;
  scraped_at: string;
}

export interface Idea {
  id: string;
  user_id: string;
  idea: string;
  created_at: string;
}
