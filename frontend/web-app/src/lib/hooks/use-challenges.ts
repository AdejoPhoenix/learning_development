import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { challengeApi, type Challenge, type Submission, type UserProgress } from '../api/challenge-api';

// Query keys
export const challengeKeys = {
  all: ['challenges'] as const,
  lists: () => [...challengeKeys.all, 'list'] as const,
  list: (filters?: any) => [...challengeKeys.lists(), filters] as const,
  details: () => [...challengeKeys.all, 'detail'] as const,
  detail: (id: string) => [...challengeKeys.details(), id] as const,
  submissions: () => [...challengeKeys.all, 'submissions'] as const,
  submission: (id: string) => [...challengeKeys.submissions(), id] as const,
  challengeSubmissions: (challengeId: string) => [...challengeKeys.submissions(), 'challenge', challengeId] as const,
  progress: () => [...challengeKeys.all, 'progress'] as const,
  challengeProgress: (challengeId: string) => [...challengeKeys.progress(), challengeId] as const,
  userProgress: () => [...challengeKeys.progress(), 'user'] as const,
};

/**
 * Fetch all challenges
 */
export function useChallenges(params?: {
  difficulty?: string;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: challengeKeys.list(params),
    queryFn: () => challengeApi.listChallenges(params),
  });
}

/**
 * Fetch single challenge
 */
export function useChallenge(id: string) {
  return useQuery({
    queryKey: challengeKeys.detail(id),
    queryFn: () => challengeApi.getChallenge(id),
    enabled: !!id,
  });
}

/**
 * Submit solution
 */
export function useSubmitSolution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ challengeId, code }: { challengeId: string; code: string }) =>
      challengeApi.submitSolution(challengeId, code),
    onSuccess: (data, variables) => {
      // Invalidate submissions queries
      queryClient.invalidateQueries({ queryKey: challengeKeys.submissions() });
      queryClient.invalidateQueries({ queryKey: challengeKeys.challengeSubmissions(variables.challengeId) });
      queryClient.invalidateQueries({ queryKey: challengeKeys.challengeProgress(variables.challengeId) });
      queryClient.invalidateQueries({ queryKey: challengeKeys.userProgress() });
    },
  });
}

/**
 * Fetch submission
 */
export function useSubmission(id: string) {
  return useQuery({
    queryKey: challengeKeys.submission(id),
    queryFn: () => challengeApi.getSubmission(id),
    enabled: !!id,
  });
}

/**
 * Fetch challenge submissions
 */
export function useChallengeSubmissions(challengeId: string) {
  return useQuery({
    queryKey: challengeKeys.challengeSubmissions(challengeId),
    queryFn: () => challengeApi.getChallengeSubmissions(challengeId),
    enabled: !!challengeId,
  });
}

/**
 * Unlock hint
 */
export function useUnlockHint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (hintId: string) => challengeApi.unlockHint(hintId),
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: challengeKeys.details() });
    },
  });
}

/**
 * Fetch challenge progress
 */
export function useChallengeProgress(challengeId: string) {
  return useQuery({
    queryKey: challengeKeys.challengeProgress(challengeId),
    queryFn: () => challengeApi.getChallengeProgress(challengeId),
    enabled: !!challengeId,
  });
}

/**
 * Fetch user progress
 */
export function useUserProgress() {
  return useQuery({
    queryKey: challengeKeys.userProgress(),
    queryFn: () => challengeApi.getUserProgress(),
  });
}
