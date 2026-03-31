import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding gamification database...');

  // ==================== LEVEL DEFINITIONS ====================
  console.log('Creating level definitions...');

  const levels = [
    { level: 1, xp_required: 0, xp_to_next: 100, title: 'Script Kiddie', description: 'Just getting started', color: '#9CA3AF' },
    { level: 2, xp_required: 100, xp_to_next: 200, title: 'Apprentice', description: 'Learning the basics', color: '#9CA3AF' },
    { level: 3, xp_required: 300, xp_to_next: 300, title: 'Junior Developer', description: 'Building foundations', color: '#6B7280' },
    { level: 5, xp_required: 1000, xp_to_next: 500, title: 'Developer', description: 'Competent coder', color: '#4B5563' },
    { level: 10, xp_required: 5000, xp_to_next: 1000, title: 'Senior Developer', description: 'Experienced professional', color: '#3B82F6' },
    { level: 15, xp_required: 15000, xp_to_next: 2000, title: 'Security Champion', description: 'Security expert', color: '#8B5CF6' },
    { level: 20, xp_required: 30000, xp_to_next: 3000, title: 'Principal Engineer', description: 'Technical leader', color: '#EC4899' },
    { level: 25, xp_required: 50000, xp_to_next: 5000, title: 'Security Architect', description: 'Designs secure systems', color: '#F59E0B' },
    { level: 30, xp_required: 75000, xp_to_next: 7500, title: 'Elite Hacker', description: 'Master of exploits', color: '#EF4444' },
    { level: 40, xp_required: 150000, xp_to_next: 15000, title: 'Security Legend', description: 'Legendary security expert', color: '#DC2626' },
    { level: 50, xp_required: 300000, xp_to_next: 0, title: 'Grand Master', description: 'Ultimate security mastery', color: '#7C2D12' },
  ];

  for (const level of levels) {
    await prisma.levelDefinition.upsert({
      where: { level: level.level },
      create: level,
      update: level,
    });
  }

  // ==================== BADGES ====================
  console.log('Creating badges...');

  const badges = [
    // Beginner Badges
    {
      slug: 'first-challenge',
      name: 'First Steps',
      description: 'Complete your first challenge',
      icon: '🎯',
      rarity: 'common',
      points: 50,
      criteria: { type: 'challenges_completed', count: 1 },
      is_secret: false,
      display_order: 1,
    },
    {
      slug: 'five-challenges',
      name: 'Getting Started',
      description: 'Complete 5 challenges',
      icon: '🏃',
      rarity: 'common',
      points: 100,
      criteria: { type: 'challenges_completed', count: 5 },
      is_secret: false,
      display_order: 2,
    },
    {
      slug: 'week-streak',
      name: '7-Day Streak',
      description: 'Maintain a 7-day learning streak',
      icon: '🔥',
      rarity: 'uncommon',
      points: 150,
      criteria: { type: 'streak_days', days: 7 },
      is_secret: false,
      display_order: 3,
    },

    // Intermediate Badges
    {
      slug: 'sql-master',
      name: 'SQL Master',
      description: 'Complete all SQL injection challenges',
      icon: '🗄️',
      rarity: 'rare',
      points: 300,
      criteria: { type: 'category_completion', category: 'sql-injection' },
      is_secret: false,
      display_order: 10,
    },
    {
      slug: 'xss-hunter',
      name: 'XSS Hunter',
      description: 'Complete all XSS challenges',
      icon: '🔗',
      rarity: 'rare',
      points: 300,
      criteria: { type: 'category_completion', category: 'xss' },
      is_secret: false,
      display_order: 11,
    },
    {
      slug: 'month-streak',
      name: '30-Day Warrior',
      description: 'Maintain a 30-day learning streak',
      icon: '⚔️',
      rarity: 'rare',
      points: 500,
      criteria: { type: 'streak_days', days: 30 },
      is_secret: false,
      display_order: 4,
    },

    // Advanced Badges
    {
      slug: 'hundred-challenges',
      name: 'Century',
      description: 'Complete 100 challenges',
      icon: '💯',
      rarity: 'epic',
      points: 1000,
      criteria: { type: 'challenges_completed', count: 100 },
      is_secret: false,
      display_order: 5,
    },
    {
      slug: 'owasp-master',
      name: 'OWASP Master',
      description: 'Complete all OWASP Top 10 challenges',
      icon: '🛡️',
      rarity: 'epic',
      points: 1500,
      criteria: { type: 'category_completion', category: 'owasp-top-10' },
      is_secret: false,
      display_order: 12,
    },
    {
      slug: 'level-25',
      name: 'Quarter Century',
      description: 'Reach level 25',
      icon: '🌟',
      rarity: 'epic',
      points: 500,
      criteria: { type: 'level_reached', level: 25 },
      is_secret: false,
      display_order: 20,
    },

    // Legendary Badges
    {
      slug: 'perfect-year',
      name: 'Perfect Year',
      description: 'Maintain a 365-day streak',
      icon: '👑',
      rarity: 'legendary',
      points: 5000,
      criteria: { type: 'streak_days', days: 365 },
      is_secret: false,
      display_order: 6,
    },
    {
      slug: 'max-level',
      name: 'Grand Master',
      description: 'Reach max level (50)',
      icon: '🏆',
      rarity: 'legendary',
      points: 2000,
      criteria: { type: 'level_reached', level: 50 },
      is_secret: false,
      display_order: 21,
    },
    {
      slug: 'speedrunner',
      name: 'Speed Demon',
      description: 'Complete 50 challenges in top 10% time',
      icon: '⚡',
      rarity: 'legendary',
      points: 3000,
      criteria: { type: 'performance', metric: 'completion_time_percentile', threshold: 10, count: 50 },
      is_secret: true,
      display_order: 30,
    },
  ];

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      create: badge as any,
      update: badge as any,
    });
  }

  // ==================== ACHIEVEMENTS ====================
  console.log('Creating achievements...');

  const achievements = [
    // Count-based achievements
    {
      slug: 'challenge-starter',
      name: 'Challenge Starter',
      description: 'Complete 1 challenge',
      icon: '🎯',
      type: 'count',
      rarity: 'common',
      points: 25,
      criteria: { type: 'challenges_completed', count: 1 },
      category: 'Challenges',
      display_order: 1,
    },
    {
      slug: 'challenge-enthusiast',
      name: 'Challenge Enthusiast',
      description: 'Complete 10 challenges',
      icon: '🎯',
      type: 'count',
      rarity: 'common',
      points: 100,
      criteria: { type: 'challenges_completed', count: 10 },
      category: 'Challenges',
      display_order: 2,
    },
    {
      slug: 'challenge-expert',
      name: 'Challenge Expert',
      description: 'Complete 50 challenges',
      icon: '🎯',
      type: 'count',
      rarity: 'rare',
      points: 500,
      criteria: { type: 'challenges_completed', count: 50 },
      category: 'Challenges',
      display_order: 3,
    },
    {
      slug: 'challenge-master',
      name: 'Challenge Master',
      description: 'Complete 100 challenges',
      icon: '🎯',
      type: 'count',
      rarity: 'epic',
      points: 1000,
      criteria: { type: 'challenges_completed', count: 100 },
      category: 'Challenges',
      display_order: 4,
    },

    // Streak-based achievements
    {
      slug: 'consistent-learner',
      name: 'Consistent Learner',
      description: 'Maintain a 3-day streak',
      icon: '🔥',
      type: 'streak',
      rarity: 'common',
      points: 50,
      criteria: { type: 'streak', days: 3 },
      category: 'Streaks',
      display_order: 10,
    },
    {
      slug: 'dedicated-student',
      name: 'Dedicated Student',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      type: 'streak',
      rarity: 'uncommon',
      points: 100,
      criteria: { type: 'streak', days: 7 },
      category: 'Streaks',
      display_order: 11,
    },
    {
      slug: 'committed-learner',
      name: 'Committed Learner',
      description: 'Maintain a 30-day streak',
      icon: '🔥',
      type: 'streak',
      rarity: 'rare',
      points: 300,
      criteria: { type: 'streak', days: 30 },
      category: 'Streaks',
      display_order: 12,
    },
    {
      slug: 'unstoppable',
      name: 'Unstoppable',
      description: 'Maintain a 100-day streak',
      icon: '🔥',
      type: 'streak',
      rarity: 'epic',
      points: 1000,
      criteria: { type: 'streak', days: 100 },
      category: 'Streaks',
      display_order: 13,
    },

    // XP-based achievements
    {
      slug: 'xp-1k',
      name: 'First Thousand',
      description: 'Earn 1,000 XP',
      icon: '💎',
      type: 'count',
      rarity: 'common',
      points: 50,
      criteria: { type: 'xp_total', xp: 1000 },
      category: 'XP',
      display_order: 20,
    },
    {
      slug: 'xp-10k',
      name: 'Ten Thousand Strong',
      description: 'Earn 10,000 XP',
      icon: '💎',
      type: 'count',
      rarity: 'uncommon',
      points: 200,
      criteria: { type: 'xp_total', xp: 10000 },
      category: 'XP',
      display_order: 21,
    },
    {
      slug: 'xp-50k',
      name: 'Fifty Grand',
      description: 'Earn 50,000 XP',
      icon: '💎',
      type: 'count',
      rarity: 'rare',
      points: 500,
      criteria: { type: 'xp_total', xp: 50000 },
      category: 'XP',
      display_order: 22,
    },
    {
      slug: 'xp-100k',
      name: 'Hundred K Club',
      description: 'Earn 100,000 XP',
      icon: '💎',
      type: 'count',
      rarity: 'epic',
      points: 1000,
      criteria: { type: 'xp_total', xp: 100000 },
      category: 'XP',
      display_order: 23,
    },

    // Skill mastery achievements
    {
      slug: 'sql-injection-novice',
      name: 'SQL Injection Novice',
      description: 'Complete all beginner SQL injection challenges',
      icon: '🗄️',
      type: 'skill_mastery',
      rarity: 'common',
      points: 150,
      criteria: { type: 'category_completion', category: 'sql-injection', difficulty: 'beginner' },
      category: 'Skills',
      display_order: 30,
    },
    {
      slug: 'xss-specialist',
      name: 'XSS Specialist',
      description: 'Complete all XSS challenges',
      icon: '🔗',
      type: 'skill_mastery',
      rarity: 'rare',
      points: 300,
      criteria: { type: 'category_completion', category: 'xss' },
      category: 'Skills',
      display_order: 31,
    },
    {
      slug: 'auth-breaker',
      name: 'Authentication Breaker',
      description: 'Complete all authentication challenges',
      icon: '🔐',
      type: 'skill_mastery',
      rarity: 'rare',
      points: 300,
      criteria: { type: 'category_completion', category: 'broken-authentication' },
      category: 'Skills',
      display_order: 32,
    },
    {
      slug: 'crypto-cracker',
      name: 'Crypto Cracker',
      description: 'Complete all cryptography challenges',
      icon: '🔑',
      type: 'skill_mastery',
      rarity: 'epic',
      points: 500,
      criteria: { type: 'category_completion', category: 'cryptographic-failures' },
      category: 'Skills',
      display_order: 33,
    },
  ];

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { slug: achievement.slug },
      create: achievement as any,
      update: achievement as any,
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log(`
📊 Summary:
- ${levels.length} Level definitions created
- ${badges.length} Badges created
  - Common: ${badges.filter(b => b.rarity === 'common').length}
  - Uncommon: ${badges.filter(b => b.rarity === 'uncommon').length}
  - Rare: ${badges.filter(b => b.rarity === 'rare').length}
  - Epic: ${badges.filter(b => b.rarity === 'epic').length}
  - Legendary: ${badges.filter(b => b.rarity === 'legendary').length}
- ${achievements.length} Achievements created

🎮 Game progression system ready!
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
