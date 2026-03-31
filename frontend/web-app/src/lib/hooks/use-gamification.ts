import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { gamificationApi } from '../api/gamification-api';

// Query keys
export const gamificationKeys = {
  all: ['gamification'] as const,
  progress: () => [...gamificationKeys.all, 'progress'] as const,
  xpHistory: () => [...gamificationKeys.all, 'xp-history'] as const,
  levels: () => [...gamificationKeys.all, 'levels'] as const,
  level: (level: number) => [...gamificationKeys.levels(), level] as const,
  badges: () => [...gamificationKeys.all, 'badges'] as const,
  badgeList: (filters?: any) => [...gamificationKeys.badges(), 'list', filters] as const,
  userBadges: () => [...gamificationKeys.badges(), 'user'] as const,
  badge: (id: string) => [...gamificationKeys.badges(), id] as const,
  achievements: () => [...gamificationKeys.all, 'achievements'] as const,
  achievementList: (filters?: any) => [...gamificationKeys.achievements(), 'list', filters] as const,
  userAchievements: () => [...gamificationKeys.achievements(), 'user'] as const,
  achievement: (id: string) => [...gamificationKeys.achievements(), id] as const,
  leaderboard: () => [...gamificationKeys.all, 'leaderboard'] as const,
  leaderboardList: (params?: any) => [...gamificationKeys.leaderboard(), 'list', params] as const,
  userRank: (period?: string) => [...gamificationKeys.leaderboard(), 'rank', period] as const,
  streakLeaderboard: () => [...gamificationKeys.leaderboard(), 'streaks'] as const,
  challengeLeaderboard: () => [...gamificationKeys.leaderboard(), 'challenges'] as const,
  streak: () => [...gamificationKeys.all, 'streak'] as const,
  streakHistory: () => [...gamificationKeys.streak(), 'history'] as const,
};

/**
 * Fetch user progress (XP, level, streaks)
 */
export function useUserProgress() {
  return useQuery({
    queryKey: gamificationKeys.progress(),
    queryFn: () => gamificationApi.getUserProgress(),
  });
}

/**
 * Fetch XP history
 */
export function useXPHistory(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: gamificationKeys.xpHistory(),
    queryFn: () => gamificationApi.getXPHistory(params),
  });
}

/**
 * Award XP (internal use)
 */
export function useAwardXP() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      source: string;
      sourceId: string;
      baseAmount: number;
      multiplier?: number;
      reason?: string;
    }) => gamificationApi.awardXP(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gamificationKeys.progress() });
      queryClient.invalidateQueries({ queryKey: gamificationKeys.xpHistory() });
    },
  });
}

/**
 * Fetch all levels
 */
export function useLevels() {
  return useQuery({
    queryKey: gamificationKeys.levels(),
    queryFn: () => gamificationApi.getLevels(),
  });
}

/**
 * Fetch level by number
 */
export function useLevel(level: number) {
  return useQuery({
    queryKey: gamificationKeys.level(level),
    queryFn: () => gamificationApi.getLevel(level),
    enabled: level > 0,
  });
}

/**
 * Fetch all badges
 */
export function useBadges(params?: { category?: string; rarity?: string }) {
  return useQuery({
    queryKey: gamificationKeys.badgeList(params),
    queryFn: () => gamificationApi.getBadges(params),
  });
}

/**
 * Fetch user's badges
 */
export function useUserBadges() {
  return useQuery({
    queryKey: gamificationKeys.userBadges(),
    queryFn: () => gamificationApi.getUserBadges(),
  });
}

/**
 * Fetch badge by ID
 */
export function useBadge(badgeId: string) {
  return useQuery({
    queryKey: gamificationKeys.badge(badgeId),
    queryFn: () => gamificationApi.getBadge(badgeId),
    enabled: !!badgeId,
  });
}

/**
 * Fetch all achievements
 */
export function useAchievements(params?: { category?: string }) {
  return useQuery({
    queryKey: gamificationKeys.achievementList(params),
    queryFn: () => gamificationApi.getAchievements(params),
  });
}

/**
 * Fetch user's achievements
 */
export function useUserAchievements() {
  return useQuery({
    queryKey: gamificationKeys.userAchievements(),
    queryFn: () => gamificationApi.getUserAchievements(),
  });
}

/**
 * Fetch achievement by ID
 */
export function useAchievement(achievementId: string) {
  return useQuery({
    queryKey: gamificationKeys.achievement(achievementId),
    queryFn: () => gamificationApi.getAchievement(achievementId),
    enabled: !!achievementId,
  });
}

/**
 * Fetch leaderboard
 */
export function useLeaderboard(params?: {
  period?: 'daily' | 'weekly' | 'monthly' | 'all_time';
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: gamificationKeys.leaderboardList(params),
    queryFn: () => gamificationApi.getLeaderboard(params),
  });
}

/**
 * Fetch user's rank
 */
export function useUserRank(period?: 'daily' | 'weekly' | 'monthly' | 'all_time') {
  return useQuery({
    queryKey: gamificationKeys.userRank(period),
    queryFn: () => gamificationApi.getUserRank(period),
  });
}

/**
 * Fetch streak leaderboard
 */
export function useStreakLeaderboard(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: gamificationKeys.streakLeaderboard(),
    queryFn: () => gamificationApi.getStreakLeaderboard(params),
  });
}

/**
 * Fetch challenge leaderboard
 */
export function useChallengeLeaderboard(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: gamificationKeys.challengeLeaderboard(),
    queryFn: () => gamificationApi.getChallengeLeaderboard(params),
  });
}

/**
 * Fetch streak info
 */
export function useStreakInfo() {
  return useQuery({
    queryKey: gamificationKeys.streak(),
    queryFn: () => gamificationApi.getStreakInfo(),
  });
}

/**
 * Record daily activity
 */
export function useRecordActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => gamificationApi.recordActivity(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gamificationKeys.streak() });
      queryClient.invalidateQueries({ queryKey: gamificationKeys.progress() });
      queryClient.invalidateQueries({ queryKey: gamificationKeys.streakHistory() });
    },
  });
}

/**
 * Fetch streak history
 */
export function useStreakHistory(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: gamificationKeys.streakHistory(),
    queryFn: () => gamificationApi.getStreakHistory(params),
  });
}
