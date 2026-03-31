# SecureCode Academy

> A gamified security awareness training platform designed specifically for software engineers

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

---

## 📋 Project Overview

SecureCode Academy transforms security training from boring compliance exercises into engaging, hands-on learning experiences. Built specifically for developers, it uses realistic code challenges, isolated sandbox environments, and competitive gamification to teach secure coding practices.

### Key Features

- 🎮 **Gamified Learning** - XP, levels, badges, leaderboards, and daily challenges
- 💻 **Hands-on Challenges** - Real vulnerable code with isolated sandboxes
- 🏆 **Progressive Difficulty** - From beginner to security champion certification
- 👥 **Social Learning** - Teams, competitions, forums, and peer reviews
- 📊 **Analytics Dashboard** - Track progress, identify skill gaps, measure ROI
- 🔒 **Enterprise Ready** - SSO, compliance reporting, custom branding
- 🌐 **Multi-Technology** - JavaScript, Python, Java, Go, and more

### Target Audience

- Software engineers and developers (all levels)
- Engineering teams and organizations
- DevSecOps professionals
- Computer science students

---

## 📚 Documentation

This repository contains the complete system blueprint for SecureCode Academy:

| Document | Description |
|----------|-------------|
| **[SYSTEM_BLUEPRINT.md](./SYSTEM_BLUEPRINT.md)** | Complete architecture, microservices design, data models, and technical specifications |
| **[API_SPECIFICATION.md](./API_SPECIFICATION.md)** | RESTful API documentation with request/response examples |
| **[IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)** | Step-by-step development roadmap with code examples |

---

## 🏗️ System Architecture

### High-Level Overview

```
┌─────────────┐
│   Clients   │  Web App, Mobile App, CLI
└──────┬──────┘
       │
       ▼
┌─────────────┐
│     CDN     │  CloudFlare - Static Assets & DDoS Protection
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ API Gateway │  Kong - Auth, Rate Limiting, Routing
└──────┬──────┘
       │
       ├─────────────┬─────────────┬─────────────┬─────────────┐
       ▼             ▼             ▼             ▼             ▼
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│   Auth   │  │ Content  │  │Challenge │  │Analytics │  │  Social  │
│ Service  │  │ Service  │  │ Service  │  │ Service  │  │ Service  │
└──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘
       │             │             │             │             │
       └─────────────┴─────────────┴─────────────┴─────────────┘
                                    │
                ┌───────────────────┴───────────────────┐
                ▼                                       ▼
        ┌──────────────┐                       ┌──────────────┐
        │  Data Layer  │                       │  Event Bus   │
        ├──────────────┤                       ├──────────────┤
        │ PostgreSQL   │                       │    Kafka     │
        │ MongoDB      │                       │  RabbitMQ    │
        │ Redis        │                       └──────────────┘
        │ Elasticsearch│
        └──────────────┘
```

### Microservices

1. **Auth Service** (Node.js) - Authentication, authorization, SSO
2. **Content Service** (Node.js/NestJS) - Courses, modules, learning paths
3. **Challenge Service** (Python/FastAPI) - Sandboxed challenge environments
4. **Gamification Service** (Go) - XP, levels, badges, leaderboards
5. **Analytics Service** (Python) - Progress tracking, reporting, insights
6. **Social Service** (Node.js) - Teams, forums, discussions

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14 (React) with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **State**: Zustand, React Query
- **Code Editor**: Monaco Editor (VS Code)
- **Charts**: Recharts

### Backend
- **Languages**: Node.js (TypeScript), Python, Go
- **Frameworks**: NestJS, FastAPI, Express
- **API Gateway**: Kong / AWS API Gateway
- **Authentication**: JWT, OAuth 2.0, SAML

### Data
- **Relational**: PostgreSQL 15+
- **Document**: MongoDB 6+
- **Cache**: Redis 7+
- **Search**: Elasticsearch 8+
- **Time-series**: ClickHouse

### Infrastructure
- **Container Orchestration**: Kubernetes (EKS/GKE/AKS)
- **Secure Runtime**: gVisor (for sandboxes)
- **IaC**: Terraform + Terragrunt
- **CI/CD**: GitHub Actions + ArgoCD
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack
- **CDN**: CloudFlare

---

## 🚀 Quick Start

### Prerequisites

- Docker Desktop
- Kubernetes (minikube or Docker Desktop)
- Node.js 18+
- Python 3.11+
- Go 1.21+
- Terraform
- kubectl

### Local Development Setup

```bash
# Clone the repository
git clone https://github.com/your-org/securecode-academy.git
cd securecode-academy

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Start infrastructure services
docker-compose up -d postgres mongodb redis

# Install dependencies
npm install

# Run database migrations
npm run migrate

# Start services in development mode
npm run dev:all

# Or start individual services
npm run dev:auth-service
npm run dev:content-service
npm run dev:challenge-service

# Start frontend
cd frontend/web-app
npm install
npm run dev
```

Access the application at `http://localhost:3000`

---

## 📦 Challenge Content Library

### OWASP Top 10 Coverage

- ✅ **A01:2021** - Broken Access Control
- ✅ **A02:2021** - Cryptographic Failures
- ✅ **A03:2021** - Injection (SQL, Command, LDAP, etc.)
- ✅ **A04:2021** - Insecure Design
- ✅ **A05:2021** - Security Misconfiguration
- ✅ **A06:2021** - Vulnerable and Outdated Components
- ✅ **A07:2021** - Identification and Authentication Failures
- ✅ **A08:2021** - Software and Data Integrity Failures
- ✅ **A09:2021** - Security Logging and Monitoring Failures
- ✅ **A10:2021** - Server-Side Request Forgery (SSRF)

### Technology Tracks

- JavaScript/Node.js
- Python/Django/Flask
- Java/Spring Boot
- Go
- C#/.NET
- PHP
- Ruby/Rails
- Cloud Security (AWS, GCP, Azure)

### Challenge Types

1. **Code Review** - Identify vulnerabilities in code
2. **Exploitation** - Exploit vulnerable applications
3. **Remediation** - Fix vulnerable code
4. **Secure Design** - Design secure architectures
5. **CTF Style** - Capture the flag challenges

---

## 🎮 Gamification System

### XP & Leveling

```javascript
Levels:
1. Script Kiddie         (0 XP)
2. Junior Developer      (100 XP)
3. Developer             (300 XP)
4. Senior Developer      (1,000 XP)
5. Security Champion     (5,000 XP)
6. Security Architect    (15,000 XP)
```

### Badge Categories

- **OWASP Mastery** - Complete all OWASP Top 10 challenges
- **Speed Demon** - Complete challenges in top 10% time
- **First Blood** - First to solve new challenges
- **Mentor** - Help teammates and community
- **Streaks** - Daily login and completion streaks

### Leaderboards

- Global leaderboard (all-time, monthly, weekly, daily)
- Category leaderboards (by vulnerability type)
- Team leaderboards
- Organization leaderboards

---

## 📊 Success Metrics

### MVP Goals (First 3 Months)

- 10,000 registered users
- 3,000 weekly active users
- 60%+ challenge completion rate
- 40%+ daily return rate
- 4.0+ user satisfaction score

### Business Metrics

- User engagement (DAU, session duration)
- Learning effectiveness (skill improvement)
- Security impact (vulnerabilities prevented)
- Enterprise adoption (organization sign-ups)

---

## 🔒 Security & Compliance

### Security Measures

- **Sandbox Isolation**: gVisor secure container runtime
- **Network Policies**: Strict ingress/egress rules
- **Secrets Management**: HashiCorp Vault / AWS Secrets Manager
- **Encryption**: AES-256 at rest, TLS 1.3 in transit
- **Audit Logging**: Comprehensive audit trail

### Compliance

- SOC 2 Type II certified
- GDPR compliant
- CCPA compliant
- WCAG 2.1 Level AA accessible

---

## 🗓️ Development Roadmap

### Phase 1: MVP (Months 1-3) ✅

- Core authentication and user management
- 20 beginner challenges (JavaScript focus)
- Basic gamification (XP, levels, leaderboards)
- Sandboxed challenge environments
- Web application (responsive)

### Phase 2: Growth (Months 4-6) 🚧

- 50+ intermediate challenges
- Multiple technology tracks
- Team features and competitions
- Social features (forums, discussions)
- Advanced analytics

### Phase 3: Enterprise (Months 7-9) 📅

- SSO integration (SAML, Okta)
- Organization admin dashboard
- Compliance reporting
- Custom branding
- API for integrations

### Phase 4: Advanced (Months 10-12) 📅

- AI-powered personalized learning
- Real-time CTF competitions
- Red team vs Blue team scenarios
- Security champion certification
- CI/CD integrations

---

## 🤝 Contributing

We welcome contributions from the community! Please read our [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

### Ways to Contribute

- 🐛 Report bugs and issues
- 💡 Suggest new features
- 🔧 Submit pull requests
- 📝 Improve documentation
- 🎯 Create new challenges
- 🌍 Translate content

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 👥 Team

- **Tech Lead**: [Name]
- **Backend Team**: [Names]
- **Frontend Team**: [Names]
- **DevOps**: [Name]
- **Content Creator**: [Name]
- **Product Manager**: [Name]

---

## 📞 Contact & Support

- **Website**: https://securecode.academy
- **Email**: support@securecode.academy
- **Discord**: https://discord.gg/securecode
- **Twitter**: [@SecureCodeAcad](https://twitter.com/SecureCodeAcad)
- **Issues**: [GitHub Issues](https://github.com/your-org/securecode-academy/issues)

---

## 🙏 Acknowledgments

- **OWASP** for security guidelines and best practices
- **SANS Institute** for vulnerability research
- **Open source community** for amazing tools and libraries
- **Beta testers** for invaluable feedback

---

## 📈 Project Stats

![GitHub stars](https://img.shields.io/github/stars/your-org/securecode-academy?style=social)
![GitHub forks](https://img.shields.io/github/forks/your-org/securecode-academy?style=social)
![GitHub issues](https://img.shields.io/github/issues/your-org/securecode-academy)
![GitHub pull requests](https://img.shields.io/github/issues-pr/your-org/securecode-academy)

---

<p align="center">
  Made with ❤️ by the SecureCode Academy team
</p>

<p align="center">
  <strong>Building a more secure software development community, one challenge at a time.</strong>
</p>
