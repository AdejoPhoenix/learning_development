import { ApiResponse } from '@securecode/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:4004';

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

export type EventType =
  | 'login'
  | 'logout'
  | 'page_view'
  | 'challenge_started'
  | 'challenge_completed'
  | 'challenge_failed'
  | 'course_enrolled'
  | 'lesson_started'
  | 'lesson_completed'
  | 'video_watched'
  | 'badge_earned'
  | 'achievement_unlocked'
  | 'hint_unlocked'
  | 'search_performed';

export interface UserActivity {
  id: string;
  userId: string;
  eventType: EventType;
  eventCategory: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: any;
  sessionId?: string;
  durationSeconds?: number;
  timestamp: string;
}

export interface UserMetrics {
  id: string;
  userId: string;
  totalChallengesAttempted: number;
  totalChallengesCompleted: number;
  totalCoursesEnrolled: number;
  totalCoursesCompleted: number;
  totalLessonsCompleted: number;
  totalVideoWatched: number;
  totalTimeSpent: number;
  averageSessionDuration: number;
  totalSessions: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  userId: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds?: number;
  deviceType: string;
  browser: string;
  ipAddress: string;
  active: boolean;
}

export interface ActivitySummary {
  date: string;
  eventType: EventType;
  count: number;
}

export interface ChallengeMetrics {
  challengeId: string;
  totalAttempts: number;
  totalCompletions: number;
  successRate: number;
  averageAttempts: number;
  averageCompletionTime: number;
  uniqueUsers: number;
}

export interface UserProgressReport {
  userId: string;
  period: string;
  summary: {
    totalActivities: number;
    totalTimeSpent: number;
    challengesCompleted: number;
    lessonsCompleted: number;
    sessionsCount: number;
  };
  activities: UserActivity[];
  topChallenges: any[];
  topCourses: any[];
}

export interface PlatformMetrics {
  period: string;
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  totalSessions: number;
  averageSessionDuration: number;
  totalChallengesAttempted: number;
  totalChallengesCompleted: number;
  totalCoursesEnrolled: number;
  challengeSuccessRate: number;
}

export const analyticsApi = {
  /**
   * Track event
   */
  async trackEvent(data: {
    eventType: EventType;
    eventCategory: string;
    resourceType?: string;
    resourceId?: string;
    metadata?: any;
    durationSeconds?: number;
  }) {
    return request<{ activity: UserActivity }>(`/api/v1/events`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get user activities
   */
  async getUserActivities(params?: {
    eventType?: EventType;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ activities: UserActivity[]; total: number }>(
      `/api/v1/activities${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get activity summary
   */
  async getActivitySummary(params?: {
    startDate?: string;
    endDate?: string;
    groupBy?: 'day' | 'week' | 'month';
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ summary: ActivitySummary[] }>(
      `/api/v1/activities/summary${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get user metrics
   */
  async getUserMetrics() {
    return request<UserMetrics>(`/api/v1/metrics/user`);
  },

  /**
   * Get challenge metrics
   */
  async getChallengeMetrics(challengeId: string) {
    return request<ChallengeMetrics>(`/api/v1/metrics/challenges/${challengeId}`);
  },

  /**
   * Get all challenges metrics
   */
  async getAllChallengesMetrics(params?: {
    difficulty?: string;
    category?: string;
    limit?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ challenges: ChallengeMetrics[] }>(
      `/api/v1/metrics/challenges${query ? `?${query}` : ''}`
    );
  },

  /**
   * Start session
   */
  async startSession(data: { deviceType: string; browser: string }) {
    return request<{ session: Session }>(`/api/v1/sessions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * End session
   */
  async endSession(sessionId: string) {
    return request<{ session: Session }>(`/api/v1/sessions/${sessionId}/end`, {
      method: 'POST',
    });
  },

  /**
   * Get user sessions
   */
  async getUserSessions(params?: {
    active?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ sessions: Session[]; total: number }>(
      `/api/v1/sessions${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get user progress report
   */
  async getUserProgressReport(params?: {
    startDate?: string;
    endDate?: string;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<UserProgressReport>(
      `/api/v1/reports/user-progress${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get platform metrics report
   */
  async getPlatformMetrics(params?: {
    startDate?: string;
    endDate?: string;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<PlatformMetrics>(
      `/api/v1/reports/platform-metrics${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get challenge analytics report
   */
  async getChallengeAnalytics(params?: {
    startDate?: string;
    endDate?: string;
    difficulty?: string;
    category?: string;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/api/v1/reports/challenge-analytics${query ? `?${query}` : ''}`);
  },

  /**
   * Get retention report
   */
  async getRetentionReport(params?: {
    cohortDate?: string;
    periods?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<any>(`/api/v1/reports/retention${query ? `?${query}` : ''}`);
  },

  /**
   * Export data
   */
  async exportData(data: {
    dataType: 'activities' | 'metrics' | 'sessions' | 'challenges';
    format: 'csv' | 'json';
    startDate?: string;
    endDate?: string;
    filters?: any;
  }) {
    const token = localStorage.getItem('accessToken');
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const response = await fetch(`${API_BASE_URL}/api/v1/export`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to export data');
    }

    return response.blob();
  },
};
