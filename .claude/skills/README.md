# Principal Software Engineer Skills

A comprehensive collection of Claude skills designed for principal-level engineering work.

## Available Skills

### 1. `/arch-review` - Architecture Review
Perform comprehensive architecture analysis covering:
- Architecture patterns and consistency
- System design and component boundaries
- Scalability, maintainability, and reliability
- Integration points and technical debt

**Usage**: `/arch-review` or `/arch-review [path/to/component]`

### 2. `/perf-audit` - Performance Audit
Conduct thorough performance analysis:
- Algorithmic complexity issues
- Database performance (N+1 queries, indexes)
- Memory management and I/O operations
- Concurrency and caching strategies

**Usage**: `/perf-audit` or `/perf-audit [path/to/code]`

### 3. `/security-audit` - Security Assessment
Security vulnerability analysis following OWASP Top 10:
- Input validation and injection risks
- Authentication and authorization
- Data protection and encryption
- API security and dependencies

**Usage**: `/security-audit` or `/security-audit [path]`

### 4. `/api-review` - API Design Review
Review API design for consistency and best practices:
- RESTful design principles
- Versioning and backward compatibility
- Performance and caching
- Developer experience

**Usage**: `/api-review` or `/api-review [api-specification]`

### 5. `/code-review` - Principal-Level Code Review
Comprehensive code review with strategic perspective:
- Architecture alignment
- SOLID principles and design patterns
- Testing and maintainability
- Performance and security
- Includes mentorship and learning resources

**Usage**: `/code-review` or `/code-review [path/to/code]`

### 6. `/rfc` - RFC Generator
Generate technical design documents (RFCs):
- Complete RFC structure with all sections
- Problem definition, solution, and alternatives
- Migration strategy, testing, and security
- Timeline and dependencies

**Usage**: `/rfc [feature/change description]`

### 7. `/incident` - Incident Analysis
Analyze incidents and generate post-mortem reports:
- Root cause analysis (5 Whys)
- Blameless post-mortem format
- Timeline and impact assessment
- Action items with owners and priorities

**Usage**: `/incident` or `/incident [incident description]`

### 8. `/tech-debt` - Technical Debt Assessment
Analyze and prioritize technical debt:
- Code quality, architecture, and test debt
- Documentation and dependency issues
- ROI-based prioritization framework
- Remediation roadmap

**Usage**: `/tech-debt` or `/tech-debt [component]`

### 9. `/migration-plan` - Migration Planning
Plan large-scale migrations:
- Risk assessment and mitigation
- Strategy selection (big bang, phased, strangler)
- Detailed rollout and rollback plans
- Testing and monitoring strategy

**Usage**: `/migration-plan [migration description]`

### 10. `/scalability` - Scalability Analysis
Analyze system scalability:
- Bottleneck identification
- Horizontal vs vertical scaling
- Capacity planning and projections
- Cost analysis and optimization

**Usage**: `/scalability` or `/scalability [component]`

### 11. `/system-design` - System Design
Design distributed systems from scratch:
- Requirements gathering and capacity estimation
- High-level and detailed architecture
- Scalability, reliability, and security design
- Common patterns (URL shortener, social feed, etc.)

**Usage**: `/system-design [system description]`

## Quick Start

1. **Review architecture**: `/arch-review src/`
2. **Audit performance**: `/perf-audit src/api/handlers.ts`
3. **Check security**: `/security-audit`
4. **Review API design**: `/api-review api/openapi.yaml`
5. **Code review**: `/code-review src/services/`
6. **Create RFC**: `/rfc Add rate limiting to API`
7. **Incident post-mortem**: `/incident Database outage on 2026-03-30`
8. **Assess tech debt**: `/tech-debt`
9. **Plan migration**: `/migration-plan Migrate from Express to Fastify`
10. **Analyze scalability**: `/scalability`
11. **Design system**: `/system-design Design a URL shortener`

## Skill Combinations

Principal engineers often use these skills in combination:

### Planning a Major Feature
```
/rfc Add multi-region support
/system-design Multi-region architecture
/migration-plan Rollout strategy
```

### Production Incident Response
```
/incident Database connection pool exhaustion
/perf-audit src/database/
/tech-debt (identify related debt)
```

### Pre-Release Review
```
/code-review src/
/security-audit
/perf-audit
/scalability
```

### Architecture Modernization
```
/arch-review
/tech-debt
/migration-plan Monolith to microservices
/rfc Service decomposition strategy
```

## Best Practices

1. **Be Specific**: Provide context and file paths when possible
2. **Combine Skills**: Use multiple skills for comprehensive analysis
3. **Iterate**: Start with high-level review, then dive deeper
4. **Document Decisions**: Use `/rfc` to capture architectural decisions
5. **Track Technical Debt**: Regular `/tech-debt` assessments
6. **Learn from Incidents**: Always run `/incident` for post-mortems

## Customization

These skills can be customized by editing the markdown files in `.claude/skills/`. Each skill is self-contained and can be modified to match your team's specific needs, coding standards, or technology stack.

## Contributing

Add new skills by creating markdown files in this directory. Skills should follow the pattern:
- Clear purpose and scope
- Structured approach/checklist
- Output format specification
- Examples and best practices

---

**Created for**: Principal Software Engineers  
**Focus**: Architecture, scalability, reliability, and strategic technical decisions  
**Version**: 1.0  
**Last Updated**: 2026-03-31
