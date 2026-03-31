import { PrismaClient, Difficulty, ChallengeType } from '@prisma/client';
import { generateHash, generateFlagValue } from '../src/utils/hash';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding challenge database...');

  // Create categories
  console.log('Creating categories...');
  const sqlInjectionCategory = await prisma.challengeCategory.create({
    data: {
      name: 'SQL Injection',
      slug: 'sql-injection',
      description: 'Learn to identify and exploit SQL injection vulnerabilities in web applications.',
      icon: '🗄️',
      color: '#FF6B6B',
      order_index: 1,
    },
  });

  const xssCategory = await prisma.challengeCategory.create({
    data: {
      name: 'Cross-Site Scripting (XSS)',
      slug: 'xss',
      description: 'Master XSS attack vectors and learn how to prevent them in modern web applications.',
      icon: '🔗',
      color: '#4ECDC4',
      order_index: 2,
    },
  });

  const authCategory = await prisma.challengeCategory.create({
    data: {
      name: 'Broken Authentication',
      slug: 'broken-authentication',
      description: 'Exploit common authentication flaws and learn secure authentication practices.',
      icon: '🔐',
      color: '#95E1D3',
      order_index: 3,
    },
  });

  const accessControlCategory = await prisma.challengeCategory.create({
    data: {
      name: 'Broken Access Control',
      slug: 'broken-access-control',
      description: 'Learn to identify and exploit authorization vulnerabilities.',
      icon: '🚪',
      color: '#F38181',
      order_index: 4,
    },
  });

  const cryptoCategory = await prisma.challengeCategory.create({
    data: {
      name: 'Cryptographic Failures',
      slug: 'cryptographic-failures',
      description: 'Understand common cryptographic mistakes and how to exploit them.',
      icon: '🔑',
      color: '#AA96DA',
      order_index: 5,
    },
  });

  // Create SQL Injection challenges
  console.log('Creating SQL Injection challenges...');

  const flag1 = generateFlagValue('FLAG');
  const sqlInjection1 = await prisma.challenge.create({
    data: {
      title: 'Basic SQL Injection - Login Bypass',
      slug: 'sql-injection-login-bypass',
      description: 'A vulnerable login form allows you to bypass authentication using SQL injection.',
      short_description: 'Bypass login using SQL injection',
      difficulty: 'beginner',
      challenge_type: 'flag_based',
      points: 100,
      time_limit_minutes: 30,
      instructions: `# Challenge: SQL Injection Login Bypass

Your target is a web application with a vulnerable login form. The application uses SQL queries to verify user credentials without proper input validation.

## Objective
Bypass the login authentication and retrieve the flag from the admin dashboard.

## Hints
- Look at how SQL WHERE clauses work
- What happens if you can make the query always return true?
- Try commenting out the rest of the query

## Environment
Access the vulnerable application using the sandbox environment.`,
      learning_objectives: [
        'Understand SQL injection basics',
        'Learn how to bypass authentication',
        'Identify vulnerable SQL queries',
      ],
      vulnerable_code: `// Vulnerable login code
const username = req.body.username;
const password = req.body.password;

const query = \`SELECT * FROM users WHERE username = '\${username}' AND password = '\${password}'\`;

db.query(query, (err, results) => {
  if (results.length > 0) {
    res.send('Login successful');
  }
});`,
      docker_image: 'securecode/sql-injection-basic:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: sqlInjectionCategory.id,
      tags: ['sql-injection', 'authentication', 'web'],
      owasp_category: 'A03:2021-Injection',
      technology_stack: ['nodejs', 'mysql'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag1,
            flag_hash: generateHash(flag1),
            points: 100,
            order_index: 1,
            description: 'Flag found in admin dashboard',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'SQL comments can be made using -- or #',
            order_index: 1,
            point_cost: 10,
          },
          {
            content: "Try entering admin' OR '1'='1 as username",
            order_index: 2,
            point_cost: 20,
          },
        ],
      },
    },
  });

  const flag2 = generateFlagValue('FLAG');
  const sqlInjection2 = await prisma.challenge.create({
    data: {
      title: 'SQL Injection - Data Exfiltration',
      slug: 'sql-injection-data-exfiltration',
      description: 'Extract sensitive data from a database using UNION-based SQL injection.',
      short_description: 'Use UNION to extract data',
      difficulty: 'intermediate',
      challenge_type: 'flag_based',
      points: 200,
      time_limit_minutes: 60,
      instructions: `# Challenge: SQL Injection Data Exfiltration

The application has a product search feature vulnerable to SQL injection. Use UNION-based injection to extract data from other tables.

## Objective
Find the flag hidden in the 'secrets' table.

## Learning Goals
- Master UNION-based SQL injection
- Learn database enumeration techniques
- Practice column count discovery`,
      learning_objectives: [
        'Execute UNION-based SQL injection',
        'Enumerate database schema',
        'Extract data from multiple tables',
      ],
      docker_image: 'securecode/sql-injection-union:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: sqlInjectionCategory.id,
      tags: ['sql-injection', 'union', 'data-exfiltration'],
      owasp_category: 'A03:2021-Injection',
      technology_stack: ['php', 'mysql'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag2,
            flag_hash: generateHash(flag2),
            points: 200,
            order_index: 1,
            description: 'Flag extracted from secrets table',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'First, determine the number of columns in the original query',
            order_index: 1,
            point_cost: 15,
          },
          {
            content: "Use ORDER BY to find column count: ' ORDER BY 1-- , ' ORDER BY 2-- , etc.",
            order_index: 2,
            point_cost: 25,
          },
          {
            content: "UNION SELECT syntax: ' UNION SELECT 1,2,3 FROM secrets--",
            order_index: 3,
            point_cost: 35,
          },
        ],
      },
    },
  });

  // Create XSS challenges
  console.log('Creating XSS challenges...');

  const flag3 = generateFlagValue('FLAG');
  const xss1 = await prisma.challenge.create({
    data: {
      title: 'Reflected XSS - Basic',
      slug: 'reflected-xss-basic',
      description: 'Find and exploit a reflected XSS vulnerability in a search feature.',
      short_description: 'Execute JavaScript via XSS',
      difficulty: 'beginner',
      challenge_type: 'flag_based',
      points: 100,
      time_limit_minutes: 30,
      instructions: `# Challenge: Reflected XSS

A web application reflects user input without proper sanitization. Exploit this to execute arbitrary JavaScript.

## Objective
Trigger an XSS payload that retrieves the flag from the page.

## Tips
- Look for user input that gets reflected in the page
- Try basic XSS payloads like <script>alert(1)</script>
- The flag is stored in a hidden element with id 'flag'`,
      learning_objectives: [
        'Understand reflected XSS',
        'Learn basic XSS payload construction',
        'Practice DOM manipulation via XSS',
      ],
      docker_image: 'securecode/xss-reflected:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: xssCategory.id,
      tags: ['xss', 'reflected', 'javascript'],
      owasp_category: 'A03:2021-Injection',
      technology_stack: ['javascript', 'html'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag3,
            flag_hash: generateHash(flag3),
            points: 100,
            order_index: 1,
            description: 'Flag retrieved via XSS',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'The search parameter is reflected in the page without encoding',
            order_index: 1,
            point_cost: 10,
          },
          {
            content: 'Use document.getElementById to access hidden elements',
            order_index: 2,
            point_cost: 20,
          },
        ],
      },
    },
  });

  const flag4 = generateFlagValue('FLAG');
  const xss2 = await prisma.challenge.create({
    data: {
      title: 'Stored XSS - Comment System',
      slug: 'stored-xss-comments',
      description: 'Exploit a stored XSS vulnerability in a comment system.',
      short_description: 'Persistent XSS in comments',
      difficulty: 'intermediate',
      challenge_type: 'flag_based',
      points: 150,
      time_limit_minutes: 45,
      instructions: `# Challenge: Stored XSS

The application stores user comments without sanitization. Create a malicious comment that executes when viewed by other users.

## Objective
Store an XSS payload that will steal the admin's session cookie (simulated).

## Challenge
- Basic script tags are filtered
- Find a way to bypass the filter
- The flag is revealed when you successfully steal the cookie`,
      learning_objectives: [
        'Exploit stored XSS vulnerabilities',
        'Learn XSS filter bypass techniques',
        'Understand cookie theft via XSS',
      ],
      docker_image: 'securecode/xss-stored:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: xssCategory.id,
      tags: ['xss', 'stored', 'filter-bypass'],
      owasp_category: 'A03:2021-Injection',
      technology_stack: ['javascript', 'html'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag4,
            flag_hash: generateHash(flag4),
            points: 150,
            order_index: 1,
            description: 'Flag obtained via cookie theft',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'Try alternative event handlers like onerror, onload, onmouseover',
            order_index: 1,
            point_cost: 15,
          },
          {
            content: 'Image tags with onerror events can execute JavaScript',
            order_index: 2,
            point_cost: 25,
          },
          {
            content: '<img src=x onerror="/* your code here */">',
            order_index: 3,
            point_cost: 35,
          },
        ],
      },
    },
  });

  // Create Authentication challenges
  console.log('Creating Authentication challenges...');

  const flag5 = generateFlagValue('FLAG');
  const auth1 = await prisma.challenge.create({
    data: {
      title: 'Weak Password Reset',
      slug: 'weak-password-reset',
      description: 'Exploit a flawed password reset mechanism to gain unauthorized access.',
      short_description: 'Hijack password reset',
      difficulty: 'intermediate',
      challenge_type: 'flag_based',
      points: 150,
      time_limit_minutes: 45,
      instructions: `# Challenge: Weak Password Reset

The application has a password reset feature with a predictable token generation mechanism.

## Objective
Reset the admin user's password and login to retrieve the flag.

## Investigation Points
- How are reset tokens generated?
- Can you predict or enumerate tokens?
- Is there rate limiting?`,
      learning_objectives: [
        'Identify weak token generation',
        'Exploit predictable reset mechanisms',
        'Understand secure password reset design',
      ],
      docker_image: 'securecode/auth-password-reset:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: authCategory.id,
      tags: ['authentication', 'password-reset', 'token'],
      owasp_category: 'A07:2021-Identification and Authentication Failures',
      technology_stack: ['nodejs', 'jwt'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag5,
            flag_hash: generateHash(flag5),
            points: 150,
            order_index: 1,
            description: 'Flag in admin dashboard',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'Check how the reset token is generated - is it based on timestamp?',
            order_index: 1,
            point_cost: 15,
          },
          {
            content: 'Unix timestamps are predictable - try generating tokens around the current time',
            order_index: 2,
            point_cost: 30,
          },
        ],
      },
    },
  });

  const flag6 = generateFlagValue('FLAG');
  const auth2 = await prisma.challenge.create({
    data: {
      title: 'JWT Algorithm Confusion',
      slug: 'jwt-algorithm-confusion',
      description: 'Exploit JWT algorithm confusion to forge authentication tokens.',
      short_description: 'Forge JWT tokens',
      difficulty: 'advanced',
      challenge_type: 'flag_based',
      points: 250,
      time_limit_minutes: 60,
      instructions: `# Challenge: JWT Algorithm Confusion

The application uses JWT for authentication but improperly validates the algorithm.

## Objective
Forge a JWT token to authenticate as the admin user.

## Key Concepts
- JWT structure: header.payload.signature
- Algorithm confusion attacks
- RS256 vs HS256

## Goal
Access the admin panel and retrieve the flag.`,
      learning_objectives: [
        'Understand JWT structure and validation',
        'Exploit algorithm confusion vulnerabilities',
        'Learn proper JWT implementation',
      ],
      docker_image: 'securecode/auth-jwt-confusion:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: authCategory.id,
      tags: ['authentication', 'jwt', 'cryptography'],
      owasp_category: 'A07:2021-Identification and Authentication Failures',
      technology_stack: ['nodejs', 'jwt'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag6,
            flag_hash: generateHash(flag6),
            points: 250,
            order_index: 1,
            description: 'Flag in admin panel',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'The server accepts tokens signed with HS256 even though it should use RS256',
            order_index: 1,
            point_cost: 25,
          },
          {
            content: 'The public key can be used as the HMAC secret for HS256',
            order_index: 2,
            point_cost: 50,
          },
        ],
      },
    },
  });

  // Create Access Control challenges
  console.log('Creating Access Control challenges...');

  const flag7 = generateFlagValue('FLAG');
  const access1 = await prisma.challenge.create({
    data: {
      title: 'Insecure Direct Object Reference (IDOR)',
      slug: 'idor-user-profiles',
      description: 'Access other users\' private data through insecure direct object references.',
      short_description: 'IDOR vulnerability',
      difficulty: 'beginner',
      challenge_type: 'flag_based',
      points: 100,
      time_limit_minutes: 30,
      instructions: `# Challenge: IDOR in User Profiles

The application allows users to view their profile using a user ID parameter, but doesn't properly check authorization.

## Objective
Access the admin user's profile to find the flag.

## Starting Point
- You have a regular user account (user ID: 1001)
- Admin account exists somewhere in the system
- Profile endpoint: /api/profile/:userId`,
      learning_objectives: [
        'Understand IDOR vulnerabilities',
        'Learn to identify missing authorization checks',
        'Practice systematic enumeration',
      ],
      docker_image: 'securecode/idor-basic:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: accessControlCategory.id,
      tags: ['idor', 'authorization', 'enumeration'],
      owasp_category: 'A01:2021-Broken Access Control',
      technology_stack: ['nodejs', 'rest-api'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag7,
            flag_hash: generateHash(flag7),
            points: 100,
            order_index: 1,
            description: 'Flag in admin profile',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'Try accessing different user IDs - admin is likely a low number',
            order_index: 1,
            point_cost: 10,
          },
          {
            content: 'Admin user ID is 1',
            order_index: 2,
            point_cost: 25,
          },
        ],
      },
    },
  });

  const flag8 = generateFlagValue('FLAG');
  const access2 = await prisma.challenge.create({
    data: {
      title: 'Privilege Escalation via Parameter Tampering',
      slug: 'privilege-escalation-tampering',
      description: 'Escalate your privileges by manipulating hidden request parameters.',
      short_description: 'Escalate to admin',
      difficulty: 'intermediate',
      challenge_type: 'flag_based',
      points: 150,
      time_limit_minutes: 45,
      instructions: `# Challenge: Privilege Escalation

The application trusts client-side data to determine user privileges.

## Objective
Escalate your regular user account to admin privileges.

## Exploration
- Examine all parameters in requests
- Look for hidden or client-controlled authorization fields
- Test if the server validates privilege levels`,
      learning_objectives: [
        'Identify parameter tampering opportunities',
        'Exploit client-side authorization',
        'Understand proper privilege management',
      ],
      docker_image: 'securecode/priv-escalation:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: accessControlCategory.id,
      tags: ['authorization', 'privilege-escalation', 'parameter-tampering'],
      owasp_category: 'A01:2021-Broken Access Control',
      technology_stack: ['nodejs', 'rest-api'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag8,
            flag_hash: generateHash(flag8),
            points: 150,
            order_index: 1,
            description: 'Flag in admin dashboard',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'Check the request body when updating your profile',
            order_index: 1,
            point_cost: 15,
          },
          {
            content: 'There might be a "role" or "isAdmin" field you can manipulate',
            order_index: 2,
            point_cost: 30,
          },
        ],
      },
    },
  });

  // Create Cryptography challenges
  console.log('Creating Cryptography challenges...');

  const flag9 = generateFlagValue('FLAG');
  const crypto1 = await prisma.challenge.create({
    data: {
      title: 'Weak Encryption - ECB Mode',
      slug: 'weak-encryption-ecb',
      description: 'Exploit the weaknesses of ECB mode encryption to decrypt sensitive data.',
      short_description: 'Break ECB encryption',
      difficulty: 'advanced',
      challenge_type: 'flag_based',
      points: 200,
      time_limit_minutes: 60,
      instructions: `# Challenge: ECB Mode Weakness

The application encrypts user data using AES in ECB mode, which has known weaknesses.

## Objective
Decrypt the admin's encrypted flag.

## Background
- ECB (Electronic Codebook) encrypts identical plaintext blocks to identical ciphertext
- This allows pattern analysis and block manipulation
- The flag is encrypted and visible in your session`,
      learning_objectives: [
        'Understand ECB mode weaknesses',
        'Exploit deterministic encryption',
        'Learn proper encryption modes',
      ],
      docker_image: 'securecode/crypto-ecb:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: cryptoCategory.id,
      tags: ['cryptography', 'aes', 'ecb'],
      owasp_category: 'A02:2021-Cryptographic Failures',
      technology_stack: ['nodejs', 'cryptography'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag9,
            flag_hash: generateHash(flag9),
            points: 200,
            order_index: 1,
            description: 'Decrypted flag',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'ECB mode encrypts each block independently',
            order_index: 1,
            point_cost: 20,
          },
          {
            content: 'Identical plaintext blocks produce identical ciphertext blocks',
            order_index: 2,
            point_cost: 40,
          },
          {
            content: 'Try encrypting known data and look for patterns',
            order_index: 3,
            point_cost: 60,
          },
        ],
      },
    },
  });

  const flag10 = generateFlagValue('FLAG');
  const crypto2 = await prisma.challenge.create({
    data: {
      title: 'Hash Length Extension Attack',
      slug: 'hash-length-extension',
      description: 'Exploit hash length extension vulnerability in message authentication.',
      short_description: 'Length extension attack',
      difficulty: 'expert',
      challenge_type: 'flag_based',
      points: 300,
      time_limit_minutes: 90,
      instructions: `# Challenge: Hash Length Extension

The application uses SHA-256 for message authentication in a vulnerable way: hash(secret || data).

## Objective
Forge a valid signature for a modified message to gain admin access.

## Vulnerability
Hash functions like SHA-256 are vulnerable to length extension when used improperly.

## Goal
Add admin=true to your user data and forge a valid hash.`,
      learning_objectives: [
        'Understand hash length extension attacks',
        'Learn proper HMAC usage',
        'Exploit SHA-256 vulnerabilities',
      ],
      docker_image: 'securecode/crypto-length-extension:latest',
      docker_port: 3000,
      requires_sandbox: true,
      category_id: cryptoCategory.id,
      tags: ['cryptography', 'hash', 'length-extension'],
      owasp_category: 'A02:2021-Cryptographic Failures',
      technology_stack: ['python', 'cryptography'],
      is_published: true,
      published_at: new Date(),
      flags: {
        create: [
          {
            name: 'exploitation',
            flag_value: flag10,
            flag_hash: generateHash(flag10),
            points: 300,
            order_index: 1,
            description: 'Flag obtained with forged signature',
            is_required: true,
          },
        ],
      },
      hints: {
        create: [
          {
            content: 'Research hash length extension attacks and tools like hashpump',
            order_index: 1,
            point_cost: 30,
          },
          {
            content: 'You need to know the length of the secret (it\'s 16 bytes)',
            order_index: 2,
            point_cost: 60,
          },
          {
            content: 'Use hashpump: hashpump -s <signature> -d <data> -a "&admin=true" -k 16',
            order_index: 3,
            point_cost: 90,
          },
        ],
      },
    },
  });

  // Update category counts
  console.log('Updating category counts...');
  await prisma.challengeCategory.update({
    where: { id: sqlInjectionCategory.id },
    data: { challenge_count: 2 },
  });

  await prisma.challengeCategory.update({
    where: { id: xssCategory.id },
    data: { challenge_count: 2 },
  });

  await prisma.challengeCategory.update({
    where: { id: authCategory.id },
    data: { challenge_count: 2 },
  });

  await prisma.challengeCategory.update({
    where: { id: accessControlCategory.id },
    data: { challenge_count: 2 },
  });

  await prisma.challengeCategory.update({
    where: { id: cryptoCategory.id },
    data: { challenge_count: 2 },
  });

  console.log('✅ Seed completed successfully!');
  console.log(`
📊 Summary:
- 5 Categories created
- 10 Challenges created
  - 2 Beginner
  - 4 Intermediate
  - 2 Advanced
  - 2 Expert
- 10 Flags created
- 24 Hints created

🎯 Challenges by category:
- SQL Injection: 2
- XSS: 2
- Authentication: 2
- Access Control: 2
- Cryptography: 2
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
