# Principal-Level Code Review

Perform a comprehensive code review with focus on architecture, maintainability, and long-term impact.

## Review Dimensions

1. **Correctness**
   - Logic errors and edge cases
   - Concurrency issues
   - Error handling completeness
   - Boundary conditions

2. **Architecture Alignment**
   - Fits within existing architecture
   - Follows established patterns
   - Component responsibilities clear
   - Abstraction level appropriate

3. **Code Quality**
   - Readability and clarity
   - Naming conventions
   - Function/method complexity
   - DRY violations
   - Code smells

4. **Design Principles**
   - SOLID principles adherence
   - Separation of concerns
   - Coupling and cohesion
   - Dependency injection
   - Interface design

5. **Testing**
   - Test coverage adequacy
   - Test quality and meaningfulness
   - Edge cases covered
   - Integration tests where needed
   - Test maintainability

6. **Performance**
   - Algorithmic efficiency
   - Resource utilization
   - Unnecessary operations
   - Database query optimization

7. **Security**
   - Input validation
   - Authentication/authorization
   - Data protection
   - Vulnerability patterns

8. **Maintainability**
   - Code documentation
   - Change impact scope
   - Future extensibility
   - Technical debt introduced/removed

9. **Observability**
   - Logging appropriateness
   - Metrics/monitoring
   - Error tracking
   - Debugging support

10. **Dependencies**
    - New dependency justification
    - Version compatibility
    - License compliance
    - Bundle size impact

## Review Style

As a principal engineer:
- **Strategic Perspective**: Consider long-term maintenance and evolution
- **Mentorship**: Explain *why* not just *what* to change
- **Context-Aware**: Balance ideal vs. pragmatic solutions
- **Risk Assessment**: Identify potential production issues
- **Knowledge Sharing**: Point to patterns and resources

## Output Format

Structure feedback as:

### Critical Issues
- Must be fixed before merge

### Important Suggestions
- Should be addressed, with reasoning

### Nits & Style
- Minor improvements, deprioritized

### Praise
- Highlight good patterns and approaches

### Questions
- Ask for clarification where intent is unclear

### Learning Resources
- Share relevant patterns, articles, or internal docs

For each comment provide:
- **Location**: File:line
- **Issue**: What's the problem
- **Impact**: Why it matters
- **Suggestion**: Specific improvement with code example
- **Rationale**: The reasoning behind the suggestion
