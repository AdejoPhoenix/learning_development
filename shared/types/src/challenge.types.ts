/**
 * Challenge difficulty levels
 */
export type ChallengeDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

/**
 * Challenge categories (based on OWASP Top 10)
 */
export type ChallengeCategory =
  | 'injection'
  | 'broken-auth'
  | 'sensitive-data-exposure'
  | 'xxe'
  | 'broken-access-control'
  | 'security-misconfiguration'
  | 'xss'
  | 'insecure-deserialization'
  | 'vulnerable-components'
  | 'insufficient-logging'
  | 'ssrf'
  | 'cryptographic-failures';

/**
 * Technology stack for challenges
 */
export type TechnologyStack =
  | 'javascript'
  | 'typescript'
  | 'nodejs'
  | 'python'
  | 'java'
  | 'go'
  | 'csharp'
  | 'php'
  | 'ruby'
  | 'rust';

/**
 * Challenge validation type
 */
export type ChallengeValidationType = 'flag' | 'automated_tests' | 'manual';

/**
 * Challenge environment status
 */
export type EnvironmentStatus =
  | 'provisioning'
  | 'ready'
  | 'failed'
  | 'stopping'
  | 'stopped';

/**
 * Challenge entity
 */
export interface Challenge {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: ChallengeDifficulty;
  category: ChallengeCategory;
  owaspCategory?: string;
  technology: TechnologyStack;
  points: number;
  estimatedTimeMinutes: number;
  completionRate: number;
  attemptsCount: number;
  successCount: number;
  tags: string[];
  isCompleted: boolean;
  userBestScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Challenge details (extended information)
 */
export interface ChallengeDetails extends Challenge {
  learningObjectives: string[];
  prerequisites: ChallengePrerequisite[];
  hints: ChallengeHint[];
  resources: ChallengeResource[];
  vulnerableCode?: VulnerableCode;
  environment: ChallengeEnvironmentConfig;
  userStats?: UserChallengeStats;
}

/**
 * Challenge prerequisite
 */
export interface ChallengePrerequisite {
  challengeId: string;
  title: string;
}

/**
 * Challenge hint
 */
export interface ChallengeHint {
  order: number;
  text: string;
  costXp: number;
}

/**
 * Challenge resource
 */
export interface ChallengeResource {
  title: string;
  url: string;
  type: 'documentation' | 'video' | 'article' | 'tool';
}

/**
 * Vulnerable code structure
 */
export interface VulnerableCode {
  language: string;
  files: CodeFile[];
}

/**
 * Code file
 */
export interface CodeFile {
  path: string;
  content: string;
  language: string;
}

/**
 * Challenge environment configuration
 */
export interface ChallengeEnvironmentConfig {
  dockerImage: string;
  exposedPorts: number[];
  environmentVariables?: Record<string, string>;
  timeoutMinutes: number;
  resources: {
    cpu: string;
    memory: string;
  };
}

/**
 * User challenge statistics
 */
export interface UserChallengeStats {
  attempts: number;
  bestScore: number;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  timeSpentMinutes: number;
  lastAttemptedAt?: Date;
  completedAt?: Date;
}

/**
 * Challenge attempt
 */
export interface ChallengeAttempt {
  id: string;
  challengeId: string;
  userId: string;
  status: 'active' | 'submitted' | 'expired' | 'abandoned';
  environment?: ChallengeEnvironment;
  startedAt: Date;
  submittedAt?: Date;
  score?: number;
  hintsUsed: number;
}

/**
 * Challenge environment (runtime)
 */
export interface ChallengeEnvironment {
  attemptId: string;
  status: EnvironmentStatus;
  url?: string;
  credentials?: {
    username: string;
    password: string;
  };
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Challenge solution submission
 */
export interface ChallengeSolutionSubmission {
  attemptId: string;
  solutionType: 'exploitation' | 'remediation' | 'both';
  answers: {
    flag?: string;
    vulnerabilityLocation?: string;
    remediationCode?: string;
    explanation?: string;
  };
}

/**
 * Challenge solution result
 */
export interface ChallengeSolutionResult {
  correct: boolean;
  score: number;
  breakdown?: {
    exploitation?: {
      correct: boolean;
      points: number;
    };
    remediation?: {
      correct: boolean;
      points: number;
    };
  };
  timeTakenSeconds: number;
  performanceRank?: string;
  xpEarned: number;
  bonusXp: number;
  badgesEarned: Badge[];
  feedback: string;
  nextRecommendedChallenge?: {
    id: string;
    title: string;
  };
}

/**
 * Badge (referenced here, defined in gamification.types.ts)
 */
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}
