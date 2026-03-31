import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting content service database seeding...\n');

  // Clean existing data in development
  if (process.env.NODE_ENV !== 'production') {
    console.log('🧹 Cleaning existing data...');
    await prisma.moduleProgress.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.courseRating.deleteMany();
    await prisma.learningPathCourse.deleteMany();
    await prisma.learningPath.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.contentAsset.deleteMany();
    console.log('✓ Existing data cleaned\n');
  }

  // Create Courses
  console.log('📚 Creating courses...');

  const webSecurityCourse = await prisma.course.create({
    data: {
      title: 'Web Application Security Fundamentals',
      slug: 'web-application-security-fundamentals',
      description: 'Learn the fundamentals of web application security, including common vulnerabilities and how to prevent them. This comprehensive course covers the OWASP Top 10, security best practices, and hands-on labs.',
      short_description: 'Master web application security from the ground up',
      difficulty: 'beginner',
      technology_stack: 'JavaScript, Node.js, Express',
      estimated_hours: 12,
      thumbnail_url: 'https://api.dicebear.com/7.x/shapes/svg?seed=websecurity',
      objectives: [
        'Understand the OWASP Top 10 vulnerabilities',
        'Implement secure authentication and authorization',
        'Protect against XSS and CSRF attacks',
        'Secure API endpoints and data',
      ],
      prerequisites: ['Basic web development knowledge', 'JavaScript fundamentals'],
      tags: ['security', 'web', 'owasp', 'javascript', 'beginner'],
      instructor_id: 'admin',
      instructor_name: 'Dr. Sarah Chen',
      instructor_bio: 'Cybersecurity expert with 15+ years of experience in application security',
      is_published: true,
      is_featured: true,
      published_at: new Date('2026-01-15'),
    },
  });

  const apiSecurityCourse = await prisma.course.create({
    data: {
      title: 'API Security Best Practices',
      slug: 'api-security-best-practices',
      description: 'Deep dive into securing RESTful APIs and GraphQL endpoints. Learn authentication strategies, rate limiting, input validation, and more.',
      short_description: 'Secure your APIs like a pro',
      difficulty: 'intermediate',
      technology_stack: 'REST, GraphQL, OAuth 2.0',
      estimated_hours: 8,
      thumbnail_url: 'https://api.dicebear.com/7.x/shapes/svg?seed=apisecurity',
      objectives: [
        'Implement OAuth 2.0 and JWT authentication',
        'Design secure API architecture',
        'Prevent API abuse and attacks',
        'Monitor and log API security events',
      ],
      prerequisites: ['REST API experience', 'Authentication basics'],
      tags: ['security', 'api', 'rest', 'oauth', 'intermediate'],
      instructor_id: 'instructor1',
      instructor_name: 'Michael Torres',
      instructor_bio: 'API security architect at major tech companies',
      is_published: true,
      is_featured: true,
      published_at: new Date('2026-02-01'),
    },
  });

  const sqlInjectionCourse = await prisma.course.create({
    data: {
      title: 'SQL Injection: From Discovery to Prevention',
      slug: 'sql-injection-from-discovery-to-prevention',
      description: 'Master SQL injection vulnerabilities through hands-on labs. Learn how attackers exploit SQL injections and how to prevent them in your applications.',
      short_description: 'Understand and prevent SQL injection attacks',
      difficulty: 'intermediate',
      technology_stack: 'SQL, PostgreSQL, Node.js',
      estimated_hours: 6,
      thumbnail_url: 'https://api.dicebear.com/7.x/shapes/svg?seed=sqlinjection',
      objectives: [
        'Identify SQL injection vulnerabilities',
        'Exploit SQL injection (in safe lab environment)',
        'Implement parameterized queries',
        'Use ORM security features',
      ],
      prerequisites: ['SQL basics', 'Database fundamentals'],
      tags: ['security', 'sql', 'database', 'owasp', 'intermediate'],
      instructor_id: 'instructor2',
      instructor_name: 'Jessica Wu',
      instructor_bio: 'Penetration tester specializing in database security',
      is_published: true,
      is_featured: false,
      published_at: new Date('2026-02-15'),
    },
  });

  const cloudSecurityCourse = await prisma.course.create({
    data: {
      title: 'Cloud Security Essentials',
      slug: 'cloud-security-essentials',
      description: 'Learn how to secure cloud infrastructure and applications on AWS, Azure, and GCP. Cover IAM, network security, data encryption, and compliance.',
      short_description: 'Secure your cloud infrastructure',
      difficulty: 'advanced',
      technology_stack: 'AWS, Azure, GCP, Terraform',
      estimated_hours: 15,
      thumbnail_url: 'https://api.dicebear.com/7.x/shapes/svg?seed=cloudsecurity',
      objectives: [
        'Configure cloud IAM and access controls',
        'Implement network security in the cloud',
        'Encrypt data at rest and in transit',
        'Meet compliance requirements',
      ],
      prerequisites: ['Cloud computing basics', 'Networking fundamentals'],
      tags: ['security', 'cloud', 'aws', 'azure', 'advanced'],
      instructor_id: 'instructor3',
      instructor_name: 'David Kim',
      instructor_bio: 'Cloud security architect and AWS certified professional',
      is_published: true,
      is_featured: true,
      published_at: new Date('2026-03-01'),
    },
  });

  const secureCodeReviewCourse = await prisma.course.create({
    data: {
      title: 'Secure Code Review Techniques',
      slug: 'secure-code-review-techniques',
      description: 'Learn systematic approaches to reviewing code for security vulnerabilities. Practice with real-world code samples and automated tools.',
      short_description: 'Review code like a security expert',
      difficulty: 'advanced',
      technology_stack: 'Multiple languages, SAST tools',
      estimated_hours: 10,
      thumbnail_url: 'https://api.dicebear.com/7.x/shapes/svg?seed=codereview',
      objectives: [
        'Identify security vulnerabilities in code',
        'Use static analysis tools effectively',
        'Conduct manual code reviews',
        'Provide actionable security feedback',
      ],
      prerequisites: ['Programming experience', 'Security fundamentals'],
      tags: ['security', 'code-review', 'sast', 'advanced'],
      instructor_id: 'instructor1',
      instructor_name: 'Michael Torres',
      is_published: true,
      is_featured: false,
      published_at: new Date('2026-03-15'),
    },
  });

  console.log(`✓ Created ${5} courses\n`);

  // Create Modules for Web Security Course
  console.log('📖 Creating modules...');

  const webSecModules = await Promise.all([
    prisma.module.create({
      data: {
        course_id: webSecurityCourse.id,
        title: 'Introduction to Web Security',
        slug: 'introduction-to-web-security',
        description: 'Overview of web security landscape and common threats',
        order_index: 0,
        content_type: 'video',
        duration_minutes: 15,
        video_duration: 900,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: webSecurityCourse.id,
        title: 'Understanding the OWASP Top 10',
        slug: 'understanding-the-owasp-top-10',
        description: 'Deep dive into the most critical web application security risks',
        order_index: 1,
        content_type: 'video',
        duration_minutes: 30,
        video_duration: 1800,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: webSecurityCourse.id,
        title: 'Cross-Site Scripting (XSS) Attacks',
        slug: 'cross-site-scripting-xss-attacks',
        description: 'Learn about XSS vulnerabilities and how to prevent them',
        order_index: 2,
        content_type: 'video',
        duration_minutes: 45,
        video_duration: 2700,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: webSecurityCourse.id,
        title: 'XSS Prevention Lab',
        slug: 'xss-prevention-lab',
        description: 'Hands-on lab: Identify and fix XSS vulnerabilities',
        order_index: 3,
        content_type: 'lab',
        duration_minutes: 60,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: webSecurityCourse.id,
        title: 'Authentication Security',
        slug: 'authentication-security',
        description: 'Best practices for secure authentication',
        order_index: 4,
        content_type: 'video',
        duration_minutes: 40,
        video_duration: 2400,
        is_published: true,
      },
    }),
  ]);

  // Create Modules for API Security Course
  const apiSecModules = await Promise.all([
    prisma.module.create({
      data: {
        course_id: apiSecurityCourse.id,
        title: 'API Security Fundamentals',
        slug: 'api-security-fundamentals',
        order_index: 0,
        content_type: 'video',
        duration_minutes: 20,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: apiSecurityCourse.id,
        title: 'OAuth 2.0 and JWT',
        slug: 'oauth-2-0-and-jwt',
        order_index: 1,
        content_type: 'video',
        duration_minutes: 35,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: apiSecurityCourse.id,
        title: 'Rate Limiting and Throttling',
        slug: 'rate-limiting-and-throttling',
        order_index: 2,
        content_type: 'video',
        duration_minutes: 25,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: apiSecurityCourse.id,
        title: 'API Security Lab',
        slug: 'api-security-lab',
        order_index: 3,
        content_type: 'lab',
        duration_minutes: 50,
        is_published: true,
      },
    }),
  ]);

  // Create Modules for SQL Injection Course
  const sqlModules = await Promise.all([
    prisma.module.create({
      data: {
        course_id: sqlInjectionCourse.id,
        title: 'SQL Injection Basics',
        slug: 'sql-injection-basics',
        order_index: 0,
        content_type: 'video',
        duration_minutes: 25,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: sqlInjectionCourse.id,
        title: 'Exploiting SQL Injection',
        slug: 'exploiting-sql-injection',
        order_index: 1,
        content_type: 'lab',
        duration_minutes: 45,
        is_published: true,
      },
    }),
    prisma.module.create({
      data: {
        course_id: sqlInjectionCourse.id,
        title: 'Prevention Techniques',
        slug: 'prevention-techniques',
        order_index: 2,
        content_type: 'video',
        duration_minutes: 30,
        is_published: true,
      },
    }),
  ]);

  console.log(`✓ Created ${webSecModules.length + apiSecModules.length + sqlModules.length} modules\n`);

  // Create Sample Enrollments
  console.log('👥 Creating sample enrollments...');

  // Alice enrolled in Web Security (in progress)
  const aliceEnrollment = await prisma.enrollment.create({
    data: {
      user_id: 'alice-user-id',
      course_id: webSecurityCourse.id,
      status: 'active',
      total_modules: webSecModules.length,
      modules_completed: 2,
      progress_percent: 40,
      time_spent_minutes: 85,
      current_module_id: webSecModules[2].id,
      last_accessed_at: new Date(),
      started_at: new Date('2026-03-20'),
    },
  });

  // Bob enrolled in API Security (completed)
  const bobEnrollment = await prisma.enrollment.create({
    data: {
      user_id: 'bob-user-id',
      course_id: apiSecurityCourse.id,
      status: 'completed',
      total_modules: apiSecModules.length,
      modules_completed: 4,
      progress_percent: 100,
      time_spent_minutes: 130,
      completed_at: new Date('2026-03-25'),
      started_at: new Date('2026-03-10'),
    },
  });

  // Charlie enrolled in SQL Injection (just started)
  await prisma.enrollment.create({
    data: {
      user_id: 'charlie-user-id',
      course_id: sqlInjectionCourse.id,
      status: 'active',
      total_modules: sqlModules.length,
      modules_completed: 0,
      progress_percent: 0,
      time_spent_minutes: 5,
      current_module_id: sqlModules[0].id,
      last_accessed_at: new Date(),
      started_at: new Date('2026-03-28'),
    },
  });

  console.log(`✓ Created ${3} enrollments\n`);

  // Create Module Progress for Alice
  console.log('📊 Creating module progress...');

  await prisma.moduleProgress.createMany({
    data: [
      {
        enrollment_id: aliceEnrollment.id,
        module_id: webSecModules[0].id,
        status: 'completed',
        progress_percent: 100,
        time_spent_minutes: 15,
        passed: true,
        started_at: new Date('2026-03-20'),
        completed_at: new Date('2026-03-20'),
      },
      {
        enrollment_id: aliceEnrollment.id,
        module_id: webSecModules[1].id,
        status: 'completed',
        progress_percent: 100,
        time_spent_minutes: 32,
        passed: true,
        started_at: new Date('2026-03-21'),
        completed_at: new Date('2026-03-21'),
      },
      {
        enrollment_id: aliceEnrollment.id,
        module_id: webSecModules[2].id,
        status: 'in_progress',
        progress_percent: 60,
        time_spent_minutes: 27,
        passed: false,
        started_at: new Date('2026-03-22'),
      },
    ],
  });

  // Create Module Progress for Bob
  await prisma.moduleProgress.createMany({
    data: apiSecModules.map((module, index) => ({
      enrollment_id: bobEnrollment.id,
      module_id: module.id,
      status: 'completed' as const,
      progress_percent: 100,
      time_spent_minutes: 30 + index * 5,
      passed: true,
      started_at: new Date('2026-03-10'),
      completed_at: new Date('2026-03-24'),
    })),
  });

  console.log(`✓ Created module progress records\n`);

  // Create Course Ratings
  console.log('⭐ Creating course ratings...');

  await prisma.courseRating.createMany({
    data: [
      {
        course_id: webSecurityCourse.id,
        user_id: 'bob-user-id',
        rating: 5,
        review: 'Excellent course! Very comprehensive and well-structured.',
        is_featured: true,
      },
      {
        course_id: apiSecurityCourse.id,
        user_id: 'bob-user-id',
        rating: 5,
        review: 'Great practical examples and hands-on labs.',
        is_featured: true,
      },
      {
        course_id: apiSecurityCourse.id,
        user_id: 'alice-user-id',
        rating: 4,
        review: 'Very informative. Would love more advanced topics.',
      },
      {
        course_id: webSecurityCourse.id,
        user_id: 'charlie-user-id',
        rating: 5,
        review: 'Perfect for beginners. Clear explanations.',
        is_featured: true,
      },
    ],
  });

  // Update course ratings
  await prisma.course.update({
    where: { id: webSecurityCourse.id },
    data: { rating_average: 5.0, rating_count: 2, enrolled_count: 1 },
  });

  await prisma.course.update({
    where: { id: apiSecurityCourse.id },
    data: { rating_average: 4.5, rating_count: 2, enrolled_count: 1, completed_count: 1 },
  });

  await prisma.course.update({
    where: { id: sqlInjectionCourse.id },
    data: { enrolled_count: 1 },
  });

  console.log(`✓ Created ${4} course ratings\n`);

  // Create Learning Path
  console.log('🛤️  Creating learning path...');

  const webSecPath = await prisma.learningPath.create({
    data: {
      title: 'Web Security Mastery',
      slug: 'web-security-mastery',
      description: 'Complete learning path to become a web security expert',
      short_description: 'From beginner to advanced web security',
      difficulty: 'beginner',
      estimated_hours: 30,
      technology_stack: 'Web Technologies',
      is_published: true,
      is_featured: true,
    },
  });

  await prisma.learningPathCourse.createMany({
    data: [
      {
        learning_path_id: webSecPath.id,
        course_id: webSecurityCourse.id,
        order_index: 0,
        is_optional: false,
      },
      {
        learning_path_id: webSecPath.id,
        course_id: sqlInjectionCourse.id,
        order_index: 1,
        is_optional: false,
      },
      {
        learning_path_id: webSecPath.id,
        course_id: apiSecurityCourse.id,
        order_index: 2,
        is_optional: false,
      },
    ],
  });

  console.log('✓ Created learning path\n');

  // Summary
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Content service database seeding complete!\n');

  console.log('📊 Summary:');
  console.log(`   • Courses: 5`);
  console.log(`   • Modules: ${webSecModules.length + apiSecModules.length + sqlModules.length}`);
  console.log(`   • Enrollments: 3`);
  console.log(`   • Ratings: 4`);
  console.log(`   • Learning Paths: 1\n`);

  console.log('🔑 Sample Course IDs:');
  console.log(`   • Web Security: ${webSecurityCourse.id}`);
  console.log(`   • API Security: ${apiSecurityCourse.id}`);
  console.log(`   • SQL Injection: ${sqlInjectionCourse.id}\n`);

  console.log('🎯 Next Steps:');
  console.log('   1. Start the content service: npm run dev');
  console.log('   2. Test API: curl http://localhost:4002/api/v1/courses');
  console.log('   3. View course: curl http://localhost:4002/api/v1/courses/slug/web-application-security-fundamentals\n');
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
