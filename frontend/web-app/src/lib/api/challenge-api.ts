import { ApiResponse } from '@securecode/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_CHALLENGE_API_URL || 'http://localhost:4003';

function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  const data: ApiResponse<T> = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'An error occurred');
  }

  return data.data!;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
  tags: string[];
  points: number;
  estimatedTime: number;
  technology: string;
  environment: string;
  starterCode: string;
  hints: Hint[];
  testCases: TestCase[];
  stats?: ChallengeStats;
}

export interface Hint {
  id: string;
  cost: number;
  content: string;
  unlocked?: boolean;
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  isHidden: boolean;
}

export interface ChallengeStats {
  totalAttempts: number;
  successfulSolves: number;
  completionRate: number;
  averageTime: number;
}

export interface Submission {
  id: string;
  challengeId: string;
  code: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  testResults: TestResult[];
  score: number;
  executionTime: number;
  submittedAt: string;
}

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  output?: string;
}

export interface UserProgress {
  challengeId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  attempts: number;
  completedAt?: string;
  bestScore: number;
  timeSpent: number;
}

export const challengeApi = {
  /**
   * List all challenges
   */
  async listChallenges(params?: {
    difficulty?: string;
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ challenges: Challenge[]; total: number }>(
      `/api/v1/challenges${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get challenge by ID
   */
  async getChallenge(id: string) {
    return request<Challenge>(`/api/v1/challenges/${id}`);
  },

  /**
   * Submit solution
   */
  async submitSolution(challengeId: string, code: string) {
    return request<Submission>(`/api/v1/submissions`, {
      method: 'POST',
      body: JSON.stringify({ challengeId, code }),
    });
  },

  /**
   * Get submission by ID
   */
  async getSubmission(id: string) {
    return request<Submission>(`/api/v1/submissions/${id}`);
  },

  /**
   * Get user's submissions for a challenge
   */
  async getChallengeSubmissions(challengeId: string) {
    return request<{ submissions: Submission[] }>(
      `/api/v1/submissions/challenge/${challengeId}`
    );
  },

  /**
   * Unlock hint
   */
  async unlockHint(hintId: string) {
    return request<{ hint: Hint; xpCost: number }>(
      `/api/v1/hints/${hintId}/unlock`,
      {
        method: 'POST',
      }
    );
  },

  /**
   * Get user progress for a challenge
   */
  async getChallengeProgress(challengeId: string) {
    return request<UserProgress>(`/api/v1/progress/challenge/${challengeId}`);
  },

  /**
   * Get user's overall progress
   */
  async getUserProgress() {
    return request<{ progress: UserProgress[] }>(`/api/v1/progress`);
  },
};
