# Architecture Review

Perform a comprehensive architecture review as a principal software engineer.

## Analysis Focus

Analyze the codebase or specified components for:

1. **Architecture Patterns**
   - Identify architectural patterns in use (MVC, microservices, event-driven, etc.)
   - Evaluate pattern appropriateness for the problem domain
   - Check for pattern consistency across the codebase

2. **System Design**
   - Component boundaries and responsibilities
   - Coupling and cohesion analysis
   - Dependency direction and management
   - Separation of concerns

3. **Scalability Concerns**
   - Bottlenecks and single points of failure
   - Horizontal vs vertical scaling capabilities
   - Resource utilization patterns
   - State management approach

4. **Maintainability**
   - Code organization and module structure
   - Technical debt hotspots
   - Test coverage and testability
   - Documentation quality

5. **Reliability & Resilience**
   - Error handling strategies
   - Fault tolerance mechanisms
   - Circuit breakers and retry logic
   - Graceful degradation

6. **Integration Points**
   - External service dependencies
   - API boundaries and contracts
   - Data flow between components
   - Event/message patterns

## Output Format

Provide:
- **Executive Summary**: High-level assessment (2-3 sentences)
- **Strengths**: What's working well
- **Concerns**: Issues found with severity (Critical/High/Medium/Low)
- **Recommendations**: Specific, actionable improvements prioritized by impact
- **Trade-offs**: Explain pros/cons of suggested changes

Focus on principal-level insights: system-wide impact, long-term maintainability, and strategic technical decisions.
