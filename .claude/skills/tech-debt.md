# Technical Debt Assessment

Analyze and prioritize technical debt across the codebase with focus on ROI and strategic impact.

## Assessment Areas

1. **Code Quality Issues**
   - Code smells and anti-patterns
   - Duplicated code
   - Complex or convoluted logic
   - Poor naming and readability
   - Missing or outdated comments

2. **Architecture Debt**
   - Violated architectural principles
   - Tight coupling between components
   - Missing abstraction layers
   - Monolithic structures needing decomposition
   - Circular dependencies

3. **Test Debt**
   - Low test coverage
   - Flaky tests
   - Missing integration tests
   - Slow test suites
   - Untestable code

4. **Documentation Debt**
   - Missing or outdated docs
   - Undocumented APIs
   - No architecture diagrams
   - Missing runbooks
   - Outdated README files

5. **Dependency Debt**
   - Outdated dependencies
   - Unmaintained libraries
   - Security vulnerabilities
   - Version conflicts
   - Unnecessary dependencies

6. **Performance Debt**
   - Known bottlenecks
   - Inefficient algorithms
   - Missing indexes
   - Unoptimized queries
   - Resource leaks

7. **Infrastructure Debt**
   - Manual deployment processes
   - Missing CI/CD
   - Poor monitoring/logging
   - Configuration management issues
   - Infrastructure as code gaps

8. **Data Debt**
   - Schema inconsistencies
   - Missing migrations
   - Data quality issues
   - Unoptimized data models
   - Missing data validation

## Prioritization Framework

For each debt item, assess:

### Impact Scoring (1-5)
- **Development Velocity**: How much does it slow down new features?
- **Maintenance Cost**: Ongoing cost to work around it
- **Risk**: Production failure probability
- **Developer Experience**: Impact on team morale/productivity
- **Business Value**: Effect on business outcomes

### Effort Estimation (S/M/L/XL)
- **Small**: < 1 week
- **Medium**: 1-2 weeks
- **Large**: 2-4 weeks
- **XL**: > 4 weeks

### ROI Calculation
```
Priority Score = (Impact Score) / (Effort Level)
```

High ROI = High Impact / Low Effort (do first!)

## Output Format

### Executive Summary
- Total debt categories found
- High-priority items count
- Estimated total remediation effort
- Recommended approach

### Debt Inventory

For each item:

#### [Category] - [Brief Description]
- **Location**: Specific files/components
- **Description**: What's wrong and why it matters
- **Impact**: Rated 1-5 with explanation
- **Effort**: S/M/L/XL with estimate
- **Priority**: P0/P1/P2 based on ROI
- **Risks**: What happens if not addressed
- **Recommendation**: Specific remediation approach
- **Dependencies**: Other debt items or work blocking this

### Recommended Roadmap

#### Phase 1: Critical (P0) - [Timeframe]
- High-risk items
- Blockers for key initiatives

#### Phase 2: High Priority (P1) - [Timeframe]
- High ROI improvements
- Developer productivity gains

#### Phase 3: Medium Priority (P2) - [Timeframe]
- Nice-to-haves
- Long-term improvements

### Quick Wins
List small-effort, high-impact items that can be tackled immediately.

### Prevention Strategy
- Code review standards
- Automated checks (linters, static analysis)
- Architecture decision records
- Regular debt review cadence
- Time allocation (e.g., 20% of sprint for debt)

## Strategic Guidance

Consider:
- **Team capacity**: Don't overcommit
- **Business priorities**: Align with roadmap
- **Risk tolerance**: Balance innovation vs. stability
- **Knowledge distribution**: Use debt work for learning
- **Incremental approach**: Small, continuous improvement over big rewrites
