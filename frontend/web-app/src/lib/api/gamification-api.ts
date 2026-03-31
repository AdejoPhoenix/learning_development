import { ApiResponse } from '@securecode/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_GAMIFICATION_API_URL || 'http://localhost:4002';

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

export interface UserProgress {
  id: string;
  userId: string;
  totalXp: number;
  currentLevel: number;
  xpToNextLevel: number;
  levelTitle: string;
  challengesCompleted: number;
  currentStreakDays: number;
  longestStreakDays: number;
  lastActiveDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Level {
  id: string;
  level: number;
  title: string;
  xpRequired: number;
  color: string;
  icon: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  category: string;
  xpReward: number;
  criteria: any;
  unlocked?: boolean;
  unlockedAt?: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  badge: Badge;
  unlockedAt: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  type: 'count' | 'streak' | 'xp_total' | 'level_reached' | 'other';
  targetValue: number;
  xpReward: number;
  badgeReward?: string;
  progress?: number;
  completed?: boolean;
  completedAt?: string;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  achievement: Achievement;
  progress: number;
  completed: boolean;
  completedAt?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatar: string;
  level: number;
  levelTitle: string;
  score: number;
  change?: 'up' | 'down' | 'same';
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  total: number;
  period: string;
}

export interface UserRank {
  rank: number;
  percentile: number;
  score: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  streakBonus: number;
  nextMilestone?: number;
}

export interface XPTransaction {
  id: string;
  userId: string;
  amount: number;
  source: string;
  sourceId: string;
  description: string;
  multiplier: number;
  createdAt: string;
}

export const gamificationApi = {
  /**
   * Get user progress
   */
  async getUserProgress() {
    return request<UserProgress>(`/api/v1/xp/progress`);
  },

  /**
   * Get user XP history
   */
  async getXPHistory(params?: { limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ transactions: XPTransaction[]; total: number }>(
      `/api/v1/xp/history${query ? `?${query}` : ''}`
    );
  },

  /**
   * Award XP (for internal use after challenge completion)
   */
  async awardXP(data: {
    source: string;
    sourceId: string;
    baseAmount: number;
    multiplier?: number;
    reason?: string;
  }) {
    return request<{
      xpAwarded: number;
      newTotalXp: number;
      leveledUp: boolean;
      newLevel?: number;
      newLevelTitle?: string;
    }>(`/api/v1/xp/award`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get all levels
   */
  async getLevels() {
    return request<{ levels: Level[] }>(`/api/v1/levels`);
  },

  /**
   * Get level by number
   */
  async getLevel(level: number) {
    return request<Level>(`/api/v1/levels/${level}`);
  },

  /**
   * Get all badges
   */
  async getBadges(params?: { category?: string; rarity?: string }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ badges: Badge[] }>(
      `/api/v1/badges${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get user's badges
   */
  async getUserBadges() {
    return request<{ badges: UserBadge[] }>(`/api/v1/badges/user`);
  },

  /**
   * Get badge by ID
   */
  async getBadge(badgeId: string) {
    return request<Badge>(`/api/v1/badges/${badgeId}`);
  },

  /**
   * Get all achievements
   */
  async getAchievements(params?: { category?: string }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ achievements: Achievement[] }>(
      `/api/v1/achievements${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get user's achievements
   */
  async getUserAchievements() {
    return request<{ achievements: UserAchievement[] }>(
      `/api/v1/achievements/user`
    );
  },

  /**
   * Get achievement by ID
   */
  async getAchievement(achievementId: string) {
    return request<Achievement>(`/api/v1/achievements/${achievementId}`);
  },

  /**
   * Get leaderboard
   */
  async getLeaderboard(params?: {
    period?: 'daily' | 'weekly' | 'monthly' | 'all_time';
    limit?: number;
    offset?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<LeaderboardResponse>(
      `/api/v1/leaderboard${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get user's rank
   */
  async getUserRank(period?: 'daily' | 'weekly' | 'monthly' | 'all_time') {
    const query = period ? `?period=${period}` : '';
    return request<UserRank>(`/api/v1/leaderboard/rank${query}`);
  },

  /**
   * Get streak leaderboard
   */
  async getStreakLeaderboard(params?: { limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ leaderboard: LeaderboardEntry[]; total: number }>(
      `/api/v1/leaderboard/streaks${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get challenge leaderboard
   */
  async getChallengeLeaderboard(params?: { limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ leaderboard: LeaderboardEntry[]; total: number }>(
      `/api/v1/leaderboard/challenges${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get user's streak info
   */
  async getStreakInfo() {
    return request<StreakInfo>(`/api/v1/streaks`);
  },

  /**
   * Record daily activity (updates streak)
   */
  async recordActivity() {
    return request<{
      currentStreak: number;
      streakContinued: boolean;
      xpAwarded: number;
      milestone?: number;
    }>(`/api/v1/streaks/activity`, {
      method: 'POST',
    });
  },

  /**
   * Get streak history
   */
  async getStreakHistory(params?: { limit?: number; offset?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ history: any[]; total: number }>(
      `/api/v1/streaks/history${query ? `?${query}` : ''}`
    );
  },
};
