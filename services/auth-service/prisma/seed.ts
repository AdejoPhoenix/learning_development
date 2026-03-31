import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

/**
 * Hash password
 */
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Seed database with sample data
 */
async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data (in development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('🧹 Cleaning existing data...');
    await prisma.emailVerification.deleteMany();
    await prisma.passwordReset.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.session.deleteMany();
    await prisma.oAuthProvider.deleteMany();
    await prisma.user.deleteMany();
    console.log('✓ Existing data cleaned');
  }

  // Create Admin User
  console.log('👤 Creating admin user...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@securecode.academy',
      username: 'admin',
      passwordHash: await hashPassword('Admin@123456'),
      role: UserRole.ADMIN,
      emailVerified: true,
      firstName: 'Admin',
      lastName: 'User',
      bio: 'System administrator with full access to all features.',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    },
  });
  console.log(`✓ Admin created: ${admin.email}`);

  // Create Instructor User
  console.log('👤 Creating instructor user...');
  const instructor = await prisma.user.create({
    data: {
      email: 'instructor@securecode.academy',
      username: 'instructor',
      passwordHash: await hashPassword('Instructor@123'),
      role: UserRole.INSTRUCTOR,
      emailVerified: true,
      firstName: 'Jane',
      lastName: 'Smith',
      bio: 'Senior security engineer with 10+ years of experience teaching secure coding practices.',
      location: 'San Francisco, CA',
      website: 'https://janesmith.dev',
      githubUsername: 'janesmith',
      twitterUsername: 'janesmith_dev',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor',
    },
  });
  console.log(`✓ Instructor created: ${instructor.email}`);

  // Create Team Lead User
  console.log('👤 Creating team lead user...');
  const teamLead = await prisma.user.create({
    data: {
      email: 'teamlead@securecode.academy',
      username: 'teamlead',
      passwordHash: await hashPassword('TeamLead@123'),
      role: UserRole.TEAM_LEAD,
      emailVerified: true,
      firstName: 'Mike',
      lastName: 'Johnson',
      bio: 'Engineering team lead focused on building security-first development culture.',
      location: 'New York, NY',
      githubUsername: 'mikejohnson',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teamlead',
    },
  });
  console.log(`✓ Team lead created: ${teamLead.email}`);

  // Create Sample Learners
  console.log('👤 Creating sample learners...');
  const learners = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alice@example.com',
        username: 'alice_dev',
        passwordHash: await hashPassword('Alice@123456'),
        role: UserRole.LEARNER,
        emailVerified: true,
        firstName: 'Alice',
        lastName: 'Williams',
        bio: 'Full-stack developer learning secure coding practices.',
        location: 'Austin, TX',
        githubUsername: 'alicewilliams',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
      },
    }),
    prisma.user.create({
      data: {
        email: 'bob@example.com',
        username: 'bob_coder',
        passwordHash: await hashPassword('Bob@123456'),
        role: UserRole.LEARNER,
        emailVerified: true,
        firstName: 'Bob',
        lastName: 'Davis',
        bio: 'Backend engineer passionate about security.',
        location: 'Seattle, WA',
        githubUsername: 'bobdavis',
        twitterUsername: 'bob_codes',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
      },
    }),
    prisma.user.create({
      data: {
        email: 'charlie@example.com',
        username: 'charlie_sec',
        passwordHash: await hashPassword('Charlie@123456'),
        role: UserRole.LEARNER,
        emailVerified: true,
        firstName: 'Charlie',
        lastName: 'Brown',
        bio: 'Junior developer on a mission to write secure code.',
        location: 'Boston, MA',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
      },
    }),
    prisma.user.create({
      data: {
        email: 'diana@example.com',
        username: 'diana_code',
        passwordHash: await hashPassword('Diana@123456'),
        role: UserRole.LEARNER,
        emailVerified: false, // Not verified yet
        firstName: 'Diana',
        lastName: 'Martinez',
        bio: 'Frontend developer learning security best practices.',
        location: 'Los Angeles, CA',
        githubUsername: 'dianamartinez',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana',
      },
    }),
    prisma.user.create({
      data: {
        email: 'eve@example.com',
        username: 'eve_security',
        passwordHash: await hashPassword('Eve@123456'),
        role: UserRole.LEARNER,
        emailVerified: true,
        firstName: 'Eve',
        lastName: 'Anderson',
        bio: 'DevOps engineer focusing on security automation.',
        location: 'Chicago, IL',
        website: 'https://eveanderson.io',
        githubUsername: 'eveanderson',
        linkedinUrl: 'https://linkedin.com/in/eveanderson',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=eve',
      },
    }),
  ]);
  console.log(`✓ ${learners.length} learners created`);

  // Create email verification for Diana (unverified user)
  console.log('📧 Creating email verification...');
  await prisma.emailVerification.create({
    data: {
      email: 'diana@example.com',
      token: 'verify_token_diana_12345',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      verified: false,
    },
  });
  console.log('✓ Email verification created');

  // Create some sample sessions for active users
  console.log('🔐 Creating sample sessions...');
  await prisma.session.create({
    data: {
      userId: admin.id,
      token: 'session_token_admin_' + Date.now(),
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  await prisma.session.create({
    data: {
      userId: learners[0].id, // Alice
      token: 'session_token_alice_' + Date.now(),
      ipAddress: '192.168.1.101',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/17.0',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
  console.log('✓ Sample sessions created');

  // Summary
  console.log('\n✅ Database seeding completed successfully!\n');
  console.log('📊 Summary:');
  console.log('  • Total users:', await prisma.user.count());
  console.log('  • Admins:', await prisma.user.count({ where: { role: UserRole.ADMIN } }));
  console.log('  • Instructors:', await prisma.user.count({ where: { role: UserRole.INSTRUCTOR } }));
  console.log('  • Team Leads:', await prisma.user.count({ where: { role: UserRole.TEAM_LEAD } }));
  console.log('  • Learners:', await prisma.user.count({ where: { role: UserRole.LEARNER } }));
  console.log('  • Verified emails:', await prisma.user.count({ where: { emailVerified: true } }));
  console.log('\n🔑 Test Credentials:');
  console.log('  Admin:       admin@securecode.academy / Admin@123456');
  console.log('  Instructor:  instructor@securecode.academy / Instructor@123');
  console.log('  Team Lead:   teamlead@securecode.academy / TeamLead@123');
  console.log('  Learner:     alice@example.com / Alice@123456');
  console.log('  Learner:     bob@example.com / Bob@123456');
  console.log('  Learner:     charlie@example.com / Charlie@123456');
  console.log('  Learner:     diana@example.com / Diana@123456 (unverified)');
  console.log('  Learner:     eve@example.com / Eve@123456');
  console.log('\n🌐 Next steps:');
  console.log('  1. Start the auth service: npm run dev');
  console.log('  2. Start the frontend: cd ../../frontend/web-app && npm run dev');
  console.log('  3. Visit http://localhost:3000');
  console.log('  4. Login with any of the test credentials above\n');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error seeding database:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
