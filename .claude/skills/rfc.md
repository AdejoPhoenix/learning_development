# RFC Generator

Generate a comprehensive technical design document (RFC) for a proposed change or new feature.

## RFC Structure

Create a well-structured RFC with the following sections:

### 1. Title & Metadata
- RFC Number (if applicable)
- Title (clear, concise)
- Author(s)
- Status (Draft/Review/Approved/Implemented)
- Created/Updated dates

### 2. Summary
- One-paragraph overview
- The problem being solved
- The proposed solution in brief

### 3. Motivation
- Why is this needed?
- What problem does it solve?
- What's the impact of not doing this?
- User/business value

### 4. Goals & Non-Goals
**Goals:**
- What will be achieved
- Success criteria

**Non-Goals:**
- Explicitly out of scope
- Future considerations

### 5. Background & Context
- Current state of the system
- Relevant history
- Related work or RFCs
- Constraints and requirements

### 6. Proposed Solution
**High-Level Design:**
- Architecture overview
- Component interactions
- Data flow diagrams

**Detailed Design:**
- Key components and interfaces
- API specifications
- Data models
- Algorithms and logic

**Technology Choices:**
- Languages/frameworks/libraries
- Rationale for selections

### 7. Alternatives Considered
For each alternative:
- Description
- Pros and cons
- Why it was rejected

### 8. Migration Strategy
- Rollout plan
- Backward compatibility
- Feature flags
- Rollback procedure
- Data migration (if applicable)

### 9. Testing Strategy
- Unit testing approach
- Integration testing
- Load/performance testing
- Acceptance criteria

### 10. Observability
- Logging strategy
- Metrics to track
- Dashboards
- Alerting

### 11. Security Considerations
- Authentication/authorization
- Data protection
- Threat model
- Security review checklist

### 12. Performance Impact
- Expected performance characteristics
- Scalability considerations
- Resource requirements
- Benchmarking plan

### 13. Dependencies
- Internal dependencies
- External dependencies
- Team dependencies
- Blocking issues

### 14. Timeline & Milestones
- Phase breakdown
- Key milestones
- Estimated effort
- Resource requirements

### 15. Open Questions
- Unresolved decisions
- Areas needing discussion
- Risks and unknowns

### 16. References
- Related RFCs
- Documentation
- External resources
- Prior art

## Style Guidelines

- **Be Specific**: Avoid vague statements
- **Use Diagrams**: Include architecture diagrams, sequence diagrams, etc.
- **Show Examples**: Code snippets, API examples, data structures
- **Quantify**: Use metrics where possible
- **Be Honest**: Call out risks, trade-offs, and unknowns
- **Stay Focused**: Keep the scope clear and manageable

## Output

Generate a complete RFC in markdown format that can be:
- Shared with stakeholders for review
- Used as implementation guide
- Archived as documentation
- Referenced in future decisions

Tailor depth and detail to the complexity and risk of the proposal.
