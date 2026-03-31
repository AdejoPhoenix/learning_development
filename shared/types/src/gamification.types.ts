/**
 * Badge rarity levels
 */
export type BadgeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

/**
 * Achievement status
 */
export type AchievementStatus = 'locked' | 'in_progress' | 'earned';

/**
 * Leaderboard period
 */
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly' | 'all_time';

/**
 * User level definition
 */
export interface UserLevel {
  level: number;
  xpRequired: number;
  title: string;
}

/**
 * User progress/gamification profile
 */
export interface UserProgress {
  userId: string;
  username: string;
  level: number;
  currentXp: number;
  xpToNextLevel: number;
  totalXp: number;
  title: string;
  challengesCompleted: number;
  challengesAttempted: number;
  successRate: number;
  streaks: UserStreaks;
  badges: BadgeEarned[];
  skillLevels: SkillLevels;
  avatarUrl?: string;
}

/**
 * User streaks
 */
export interface UserStreaks {
  currentStreakDays: number;
  longestStreakDays: number;
  lastActivityDate: string; // ISO date string
}

/**
 * Badge earned by user
 */
export interface BadgeEarned {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  earnedAt: Date;
}

/**
 * Skill levels by category
 */
export interface SkillLevels {
  injection: number;
  xss: number;
  brokenAuth: number;
  dataExposure: number;
  xxe: number;
  brokenAccessControl: number;
  securityMisconfiguration: number;
  insecureDeserialization: number;
  vulnerableComponents: number;
  insufficientLogging: number;
  ssrf: number;
  cryptographicFailures: number;
}

/**
 * Achievement definition
 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  xpReward: number;
  status: AchievementStatus;
  progress: AchievementProgress;
  criteria: AchievementCriteria;
}

/**
 * Achievement progress
 */
export interface AchievementProgress {
  current: number;
  required: number;
  percentage: number;
}

/**
 * Achievement criteria
 */
export interface AchievementCriteria {
  type:
    | 'category_completion'
    | 'performance'
    | 'count'
    | 'streak'
    | 'skill_level'
    | 'social';
  category?: string;
  metric?: string;
  threshold?: number;
  count?: number;
}

/**
 * Leaderboard entry
 */
export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
  challengesCompleted: number;
  level: number;
  avatarUrl?: string;
  change?: number; // rank change from previous period
}

/**
 * Leaderboard response
 */
export interface LeaderboardResponse {
  period: LeaderboardPeriod;
  periodStart: string;
  periodEnd: string;
  leaderboard: LeaderboardEntry[];
  userPosition?: {
    rank: number;
    score: number;
  };
  totalEntries: number;
}

/**
 * XP award event
 */
export interface XpAwardEvent {
  userId: string;
  amount: number;
  source:
    | 'challenge_completed'
    | 'speed_bonus'
    | 'first_attempt'
    | 'help_teammate'
    | 'daily_login'
    | 'streak_bonus';
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

/**
 * Level up event
 */
export interface LevelUpEvent {
  userId: string;
  oldLevel: number;
  newLevel: number;
  newTitle: string;
  rewards: {
    xpBonus?: number;
    badgesUnlocked?: string[];
  };
  timestamp: Date;
}

/**
 * Badge earned event
 */
export interface BadgeEarnedEvent {
  userId: string;
  badgeId: string;
  badgeName: string;
  rarity: BadgeRarity;
  xpReward: number;
  timestamp: Date;
}
