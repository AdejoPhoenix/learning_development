import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { analyticsApi, type EventType } from '../api/analytics-api';

// Query keys
export const analyticsKeys = {
  all: ['analytics'] as const,
  activities: () => [...analyticsKeys.all, 'activities'] as const,
  activitiesList: (filters?: any) => [...analyticsKeys.activities(), filters] as const,
  activitySummary: (params?: any) => [...analyticsKeys.activities(), 'summary', params] as const,
  metrics: () => [...analyticsKeys.all, 'metrics'] as const,
  userMetrics: () => [...analyticsKeys.metrics(), 'user'] as const,
  challengeMetrics: (challengeId: string) => [...analyticsKeys.metrics(), 'challenge', challengeId] as const,
  allChallengesMetrics: (params?: any) => [...analyticsKeys.metrics(), 'challenges', params] as const,
  sessions: () => [...analyticsKeys.all, 'sessions'] as const,
  sessionsList: (filters?: any) => [...analyticsKeys.sessions(), filters] as const,
  reports: () => [...analyticsKeys.all, 'reports'] as const,
  userProgressReport: (params?: any) => [...analyticsKeys.reports(), 'user-progress', params] as const,
  platformMetrics: (params?: any) => [...analyticsKeys.reports(), 'platform-metrics', params] as const,
  challengeAnalytics: (params?: any) => [...analyticsKeys.reports(), 'challenge-analytics', params] as const,
  retentionReport: (params?: any) => [...analyticsKeys.reports(), 'retention', params] as const,
};

/**
 * Track event
 */
export function useTrackEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      eventType: EventType;
      eventCategory: string;
      resourceType?: string;
      resourceId?: string;
      metadata?: any;
      durationSeconds?: number;
    }) => analyticsApi.trackEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: analyticsKeys.activities() });
      queryClient.invalidateQueries({ queryKey: analyticsKeys.userMetrics() });
    },
  });
}

/**
 * Fetch user activities
 */
export function useUserActivities(params?: {
  eventType?: EventType;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: analyticsKeys.activitiesList(params),
    queryFn: () => analyticsApi.getUserActivities(params),
  });
}

/**
 * Fetch activity summary
 */
export function useActivitySummary(params?: {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'week' | 'month';
}) {
  return useQuery({
    queryKey: analyticsKeys.activitySummary(params),
    queryFn: () => analyticsApi.getActivitySummary(params),
  });
}

/**
 * Fetch user metrics
 */
export function useUserMetrics() {
  return useQuery({
    queryKey: analyticsKeys.userMetrics(),
    queryFn: () => analyticsApi.getUserMetrics(),
  });
}

/**
 * Fetch challenge metrics
 */
export function useChallengeMetrics(challengeId: string) {
  return useQuery({
    queryKey: analyticsKeys.challengeMetrics(challengeId),
    queryFn: () => analyticsApi.getChallengeMetrics(challengeId),
    enabled: !!challengeId,
  });
}

/**
 * Fetch all challenges metrics
 */
export function useAllChallengesMetrics(params?: {
  difficulty?: string;
  category?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: analyticsKeys.allChallengesMetrics(params),
    queryFn: () => analyticsApi.getAllChallengesMetrics(params),
  });
}

/**
 * Start session
 */
export function useStartSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { deviceType: string; browser: string }) =>
      analyticsApi.startSession(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: analyticsKeys.sessions() });
    },
  });
}

/**
 * End session
 */
export function useEndSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => analyticsApi.endSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: analyticsKeys.sessions() });
      queryClient.invalidateQueries({ queryKey: analyticsKeys.userMetrics() });
    },
  });
}

/**
 * Fetch user sessions
 */
export function useUserSessions(params?: {
  active?: boolean;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: analyticsKeys.sessionsList(params),
    queryFn: () => analyticsApi.getUserSessions(params),
  });
}

/**
 * Fetch user progress report
 */
export function useUserProgressReport(params?: {
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: analyticsKeys.userProgressReport(params),
    queryFn: () => analyticsApi.getUserProgressReport(params),
  });
}

/**
 * Fetch platform metrics
 */
export function usePlatformMetrics(params?: {
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: analyticsKeys.platformMetrics(params),
    queryFn: () => analyticsApi.getPlatformMetrics(params),
  });
}

/**
 * Fetch challenge analytics
 */
export function useChallengeAnalytics(params?: {
  startDate?: string;
  endDate?: string;
  difficulty?: string;
  category?: string;
}) {
  return useQuery({
    queryKey: analyticsKeys.challengeAnalytics(params),
    queryFn: () => analyticsApi.getChallengeAnalytics(params),
  });
}

/**
 * Fetch retention report
 */
export function useRetentionReport(params?: {
  cohortDate?: string;
  periods?: number;
}) {
  return useQuery({
    queryKey: analyticsKeys.retentionReport(params),
    queryFn: () => analyticsApi.getRetentionReport(params),
  });
}
