import { startOfDay, subDays, differenceInDays, format } from 'date-fns';
import prisma from '../utils/database';
import logger from '../utils/logger';
import redis from '../utils/redis';

class MetricsService {
  /**
   * Update user metrics
   */
  async updateUserMetrics(userId: string) {
    try {
      // Get user's activity data
      const [sessions, activities, progress] = await Promise.all([
        prisma.learningSession.findMany({
          where: { user_id: userId },
        }),
        prisma.userActivity.findMany({
          where: { user_id: userId },
        }),
        prisma.userActivity.findMany({
          where: {
            user_id: userId,
            event_type: 'challenge_completed',
          },
        }),
      ]);

      // Calculate session metrics
      const totalSessions = sessions.length;
      const completedSessions = sessions.filter(s => s.status === 'completed');
      const totalTimeMinutes = completedSessions.reduce(
        (sum, s) => sum + s.duration_minutes,
        0
      );
      const averageSessionMinutes =
        totalSessions > 0 ? totalTimeMinutes / totalSessions : 0;

      // Calculate challenge metrics
      const challengeAttempts = activities.filter(
        a => a.event_type === 'challenge_started'
      ).length;
      const challengeCompletions = progress.length;
      const challengeSuccessRate =
        challengeAttempts > 0
          ? (challengeCompletions / challengeAttempts) * 100
          : 0;

      // Calculate average challenge time
      const challengeTimes = progress
        .filter(a => a.duration_seconds)
        .map(a => a.duration_seconds!);
      const averageChallengeTime =
        challengeTimes.length > 0
          ? Math.floor(
              challengeTimes.reduce((sum, t) => sum + t, 0) / challengeTimes.length
            )
          : 0;

      // Calculate course metrics
      const coursesEnrolled = activities.filter(
        a => a.event_type === 'course_enrolled'
      ).length;
      const coursesCompleted = activities.filter(
        a => a.event_type === 'course_completed'
      ).length;
      const modulesCompleted = activities.filter(
        a => a.event_type === 'module_completed'
      ).length;
      const videosWatched = activities.filter(
        a => a.event_type === 'video_watched'
      ).length;

      // Calculate XP and gamification metrics
      const xpEvents = activities.filter(
        a => a.metadata && a.metadata.xp_earned
      );
      const totalXpEarned = xpEvents.reduce(
        (sum, a) => sum + (a.metadata.xp_earned || 0),
        0
      );

      const levelEvents = activities.filter(a => a.event_type === 'level_up');
      const currentLevel = levelEvents.length > 0
        ? levelEvents[levelEvents.length - 1].metadata?.level || 1
        : 1;

      const badgesEarned = activities.filter(
        a => a.event_type === 'badge_earned'
      ).length;
      const achievementsUnlocked = activities.filter(
        a => a.event_type === 'achievement_unlocked'
      ).length;

      // Calculate streak metrics
      const { currentStreak, longestStreak, totalActiveDays } =
        await this.calculateStreakMetrics(userId);

      // Calculate last active date
      const lastActiveAt =
        activities.length > 0
          ? activities[activities.length - 1].timestamp
          : null;

      // Calculate learning velocity
      const accountAge = lastActiveAt
        ? differenceInDays(new Date(), activities[0].timestamp)
        : 0;
      const xpPerDay = accountAge > 0 ? totalXpEarned / accountAge : 0;
      const challengesPerWeek =
        accountAge > 0 ? (challengeCompletions / accountAge) * 7 : 0;

      // Extract categories and skills
      const categoriesSet = new Set<string>();
      const skillsSet = new Set<string>();

      activities.forEach(a => {
        if (a.metadata?.category) categoriesSet.add(a.metadata.category);
        if (a.metadata?.skills && Array.isArray(a.metadata.skills)) {
          a.metadata.skills.forEach((skill: string) => skillsSet.add(skill));
        }
      });

      // Update or create user metrics
      const metrics = await prisma.userMetrics.upsert({
        where: { user_id: userId },
        create: {
          user_id: userId,
          total_sessions: totalSessions,
          total_time_minutes: totalTimeMinutes,
          average_session_minutes: averageSessionMinutes,
          last_active_at: lastActiveAt,
          challenges_attempted: challengeAttempts,
          challenges_completed: challengeCompletions,
          challenge_success_rate: challengeSuccessRate,
          average_challenge_time: averageChallengeTime,
          courses_enrolled: coursesEnrolled,
          courses_completed: coursesCompleted,
          modules_completed: modulesCompleted,
          videos_watched: videosWatched,
          total_xp_earned: totalXpEarned,
          current_level: currentLevel,
          badges_earned: badgesEarned,
          achievements_unlocked: achievementsUnlocked,
          current_streak_days: currentStreak,
          longest_streak_days: longestStreak,
          total_active_days: totalActiveDays,
          xp_per_day: xpPerDay,
          challenges_per_week: challengesPerWeek,
          categories_mastered: Array.from(categoriesSet),
          skills_acquired: Array.from(skillsSet),
        },
        update: {
          total_sessions: totalSessions,
          total_time_minutes: totalTimeMinutes,
          average_session_minutes: averageSessionMinutes,
          last_active_at: lastActiveAt,
          challenges_attempted: challengeAttempts,
          challenges_completed: challengeCompletions,
          challenge_success_rate: challengeSuccessRate,
          average_challenge_time: averageChallengeTime,
          courses_enrolled: coursesEnrolled,
          courses_completed: coursesCompleted,
          modules_completed: modulesCompleted,
          videos_watched: videosWatched,
          total_xp_earned: totalXpEarned,
          current_level: currentLevel,
          badges_earned: badgesEarned,
          achievements_unlocked: achievementsUnlocked,
          current_streak_days: currentStreak,
          longest_streak_days: longestStreak,
          total_active_days: totalActiveDays,
          xp_per_day: xpPerDay,
          challenges_per_week: challengesPerWeek,
          categories_mastered: Array.from(categoriesSet),
          skills_acquired: Array.from(skillsSet),
        },
      });

      logger.info('User metrics updated', { userId });
      return metrics;
    } catch (error) {
      logger.error('Failed to update user metrics', { error, userId });
      throw error;
    }
  }

  /**
   * Calculate streak metrics for a user
   */
  async calculateStreakMetrics(userId: string) {
    const activities = await prisma.userActivity.findMany({
      where: { user_id: userId },
      orderBy: { timestamp: 'asc' },
      select: { timestamp: true },
    });

    if (activities.length === 0) {
      return { currentStreak: 0, longestStreak: 0, totalActiveDays: 0 };
    }

    // Get unique active days
    const activeDaysSet = new Set<string>();
    activities.forEach(a => {
      activeDaysSet.add(format(startOfDay(a.timestamp), 'yyyy-MM-dd'));
    });

    const activeDays = Array.from(activeDaysSet)
      .map(d => new Date(d))
      .sort((a, b) => a.getTime() - b.getTime());

    const totalActiveDays = activeDays.length;

    // Calculate current streak
    let currentStreak = 0;
    const today = startOfDay(new Date());
    const lastActiveDay = startOfDay(activeDays[activeDays.length - 1]);
    const daysSinceLastActive = differenceInDays(today, lastActiveDay);

    if (daysSinceLastActive <= 1) {
      currentStreak = 1;
      let checkDate = lastActiveDay;

      for (let i = activeDays.length - 2; i >= 0; i--) {
        const prevDay = activeDays[i];
        const diff = differenceInDays(checkDate, prevDay);

        if (diff === 1) {
          currentStreak++;
          checkDate = prevDay;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    let longestStreak = 1;
    let tempStreak = 1;

    for (let i = 1; i < activeDays.length; i++) {
      const diff = differenceInDays(activeDays[i], activeDays[i - 1]);

      if (diff === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }

    return { currentStreak, longestStreak, totalActiveDays };
  }

  /**
   * Get user metrics
   */
  async getUserMetrics(userId: string) {
    const cacheKey = `user:metrics:${userId}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const metrics = await prisma.userMetrics.findUnique({
      where: { user_id: userId },
    });

    if (metrics) {
      await redis.setex(cacheKey, 300, JSON.stringify(metrics)); // 5-minute cache
    }

    return metrics;
  }

  /**
   * Update daily platform metrics
   */
  async updateDailyMetrics(date: Date = new Date()) {
    try {
      const startDate = startOfDay(date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);

      // Calculate daily metrics
      const [
        activities,
        sessions,
        uniqueUsers,
        newUsersCount,
        returningUsersCount,
      ] = await Promise.all([
        prisma.userActivity.findMany({
          where: {
            timestamp: { gte: startDate, lt: endDate },
          },
        }),
        prisma.learningSession.findMany({
          where: {
            started_at: { gte: startDate, lt: endDate },
          },
        }),
        prisma.userActivity.findMany({
          where: {
            timestamp: { gte: startDate, lt: endDate },
          },
          distinct: ['user_id'],
          select: { user_id: true },
        }),
        // New users: first activity on this date
        this.countNewUsers(startDate, endDate),
        this.countReturningUsers(startDate, endDate),
      ]);

      const dailyActiveUsers = uniqueUsers.length;
      const totalSessions = sessions.length;
      const totalTimeMinutes = sessions.reduce(
        (sum, s) => sum + s.duration_minutes,
        0
      );
      const averageSessionMinutes =
        totalSessions > 0 ? totalTimeMinutes / totalSessions : 0;

      // Count specific events
      const challengesStarted = activities.filter(
        a => a.event_type === 'challenge_started'
      ).length;
      const challengesCompleted = activities.filter(
        a => a.event_type === 'challenge_completed'
      ).length;
      const coursesEnrolled = activities.filter(
        a => a.event_type === 'course_enrolled'
      ).length;
      const videosWatched = activities.filter(
        a => a.event_type === 'video_watched'
      ).length;

      // Calculate XP and gamification
      const totalXpEarned = activities
        .filter(a => a.metadata && a.metadata.xp_earned)
        .reduce((sum, a) => sum + (a.metadata.xp_earned || 0), 0);

      const badgesAwarded = activities.filter(
        a => a.event_type === 'badge_earned'
      ).length;
      const achievementsUnlocked = activities.filter(
        a => a.event_type === 'achievement_unlocked'
      ).length;

      // Update or create daily metrics
      const metrics = await prisma.dailyMetrics.upsert({
        where: { date: startDate },
        create: {
          date: startDate,
          daily_active_users: dailyActiveUsers,
          new_users: newUsersCount,
          returning_users: returningUsersCount,
          total_sessions: totalSessions,
          total_time_minutes: totalTimeMinutes,
          average_session_minutes: averageSessionMinutes,
          challenges_started: challengesStarted,
          challenges_completed: challengesCompleted,
          courses_enrolled: coursesEnrolled,
          videos_watched: videosWatched,
          total_xp_earned: totalXpEarned,
          badges_awarded: badgesAwarded,
          achievements_unlocked: achievementsUnlocked,
        },
        update: {
          daily_active_users: dailyActiveUsers,
          new_users: newUsersCount,
          returning_users: returningUsersCount,
          total_sessions: totalSessions,
          total_time_minutes: totalTimeMinutes,
          average_session_minutes: averageSessionMinutes,
          challenges_started: challengesStarted,
          challenges_completed: challengesCompleted,
          courses_enrolled: coursesEnrolled,
          videos_watched: videosWatched,
          total_xp_earned: totalXpEarned,
          badges_awarded: badgesAwarded,
          achievements_unlocked: achievementsUnlocked,
        },
      });

      logger.info('Daily metrics updated', { date: startDate });
      return metrics;
    } catch (error) {
      logger.error('Failed to update daily metrics', { error, date });
      throw error;
    }
  }

  private async countNewUsers(startDate: Date, endDate: Date): Promise<number> {
    const newUsers = await prisma.userActivity.groupBy({
      by: ['user_id'],
      where: {
        timestamp: { gte: startDate, lt: endDate },
      },
      _min: { timestamp: true },
    });

    const firstTimers = newUsers.filter(u => {
      return u._min.timestamp && u._min.timestamp >= startDate;
    });

    return firstTimers.length;
  }

  private async countReturningUsers(startDate: Date, endDate: Date): Promise<number> {
    const users = await prisma.userActivity.findMany({
      where: {
        timestamp: { gte: startDate, lt: endDate },
      },
      distinct: ['user_id'],
      select: { user_id: true },
    });

    let returningCount = 0;

    for (const user of users) {
      const firstActivity = await prisma.userActivity.findFirst({
        where: { user_id: user.user_id },
        orderBy: { timestamp: 'asc' },
      });

      if (firstActivity && firstActivity.timestamp < startDate) {
        returningCount++;
      }
    }

    return returningCount;
  }

  /**
   * Get daily metrics
   */
  async getDailyMetrics(startDate: Date, endDate: Date) {
    const metrics = await prisma.dailyMetrics.findMany({
      where: {
        date: {
          gte: startOfDay(startDate),
          lte: startOfDay(endDate),
        },
      },
      orderBy: { date: 'asc' },
    });

    return metrics;
  }

  /**
   * Update challenge metrics
   */
  async updateChallengeMetrics(challengeId: string) {
    try {
      const activities = await prisma.userActivity.findMany({
        where: {
          resource_type: 'challenge',
          resource_id: challengeId,
        },
      });

      const attempts = activities.filter(
        a => a.event_type === 'challenge_started'
      );
      const completions = activities.filter(
        a => a.event_type === 'challenge_completed'
      );

      const totalAttempts = attempts.length;
      const totalCompletions = completions.length;
      const uniqueUsers = new Set(attempts.map(a => a.user_id)).size;
      const completionRate =
        totalAttempts > 0 ? (totalCompletions / totalAttempts) * 100 : 0;

      // Calculate average attempts per completion
      const userAttempts = new Map<string, number>();
      attempts.forEach(a => {
        userAttempts.set(a.user_id, (userAttempts.get(a.user_id) || 0) + 1);
      });

      const completedUsers = new Set(completions.map(c => c.user_id));
      let totalAttemptsForCompletions = 0;
      completedUsers.forEach(userId => {
        totalAttemptsForCompletions += userAttempts.get(userId) || 0;
      });

      const averageAttempts =
        totalCompletions > 0 ? totalAttemptsForCompletions / totalCompletions : 0;

      // Calculate time metrics
      const completionTimes = completions
        .filter(c => c.duration_seconds)
        .map(c => Math.floor(c.duration_seconds! / 60)); // Convert to minutes

      const averageTimeMinutes =
        completionTimes.length > 0
          ? Math.floor(
              completionTimes.reduce((sum, t) => sum + t, 0) / completionTimes.length
            )
          : 0;

      const fastestTimeMinutes =
        completionTimes.length > 0 ? Math.min(...completionTimes) : null;
      const slowestTimeMinutes =
        completionTimes.length > 0 ? Math.max(...completionTimes) : null;

      const sortedTimes = [...completionTimes].sort((a, b) => a - b);
      const medianTimeMinutes =
        sortedTimes.length > 0
          ? sortedTimes[Math.floor(sortedTimes.length / 2)]
          : null;

      // Calculate hint usage
      const hintsUnlocked = activities.filter(
        a => a.event_type === 'hint_unlocked'
      ).length;
      const hintsPerCompletion =
        totalCompletions > 0 ? hintsUnlocked / totalCompletions : 0;

      // Update or create challenge metrics
      const metrics = await prisma.challengeMetrics.upsert({
        where: { challenge_id: challengeId },
        create: {
          challenge_id: challengeId,
          total_attempts: totalAttempts,
          unique_users: uniqueUsers,
          completions: totalCompletions,
          completion_rate: completionRate,
          average_attempts: averageAttempts,
          average_time_minutes: averageTimeMinutes,
          hints_unlocked: hintsUnlocked,
          hints_per_completion: hintsPerCompletion,
          fastest_time_minutes: fastestTimeMinutes,
          slowest_time_minutes: slowestTimeMinutes,
          median_time_minutes: medianTimeMinutes,
        },
        update: {
          total_attempts: totalAttempts,
          unique_users: uniqueUsers,
          completions: totalCompletions,
          completion_rate: completionRate,
          average_attempts: averageAttempts,
          average_time_minutes: averageTimeMinutes,
          hints_unlocked: hintsUnlocked,
          hints_per_completion: hintsPerCompletion,
          fastest_time_minutes: fastestTimeMinutes,
          slowest_time_minutes: slowestTimeMinutes,
          median_time_minutes: medianTimeMinutes,
        },
      });

      logger.info('Challenge metrics updated', { challengeId });
      return metrics;
    } catch (error) {
      logger.error('Failed to update challenge metrics', { error, challengeId });
      throw error;
    }
  }

  /**
   * Get challenge metrics
   */
  async getChallengeMetrics(challengeId: string) {
    return await prisma.challengeMetrics.findUnique({
      where: { challenge_id: challengeId },
    });
  }

  /**
   * Get top performing challenges
   */
  async getTopChallenges(limit = 10, sortBy: 'completions' | 'attempts' | 'completion_rate' = 'completions') {
    const orderBy: any = {};
    orderBy[sortBy === 'attempts' ? 'total_attempts' : sortBy === 'completion_rate' ? 'completion_rate' : 'completions'] = 'desc';

    return await prisma.challengeMetrics.findMany({
      orderBy,
      take: limit,
    });
  }
}

export default new MetricsService();
