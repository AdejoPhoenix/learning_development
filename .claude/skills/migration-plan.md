# Migration Planning

Plan and execute large-scale technical migrations with minimal risk and disruption.

## Migration Types

This skill supports planning for:
- Framework/library upgrades
- Language version migrations
- Database migrations
- Cloud provider transitions
- Microservice extractions
- Architecture modernization
- Authentication system changes
- API version upgrades

## Planning Framework

### 1. Current State Assessment
- What we're migrating from
- Why it needs to change
- Dependencies and integrations
- Scale and scope
- Current pain points

### 2. Target State Definition
- What we're migrating to
- Success criteria
- Expected benefits
- Non-functional requirements
- Acceptance criteria

### 3. Risk Assessment

Identify risks in:
- **Technical**: Compatibility, data loss, performance
- **Operational**: Downtime, rollback complexity
- **Team**: Knowledge gaps, capacity
- **Business**: User impact, timeline constraints

For each risk:
- Likelihood (Low/Medium/High)
- Impact (Low/Medium/High)
- Mitigation strategy
- Contingency plan

### 4. Migration Strategy

Choose approach:

**Big Bang**
- Pros: Single cutover, simpler coordination
- Cons: High risk, difficult rollback
- When: Small scope, low traffic, easy rollback

**Phased Rollout**
- Pros: Incremental risk, easier rollback
- Cons: More complex, longer timeline
- When: Large scope, high traffic, complex systems

**Strangler Pattern**
- Pros: Continuous delivery, low risk
- Cons: Dual maintenance, longer duration
- When: Large refactors, replacing legacy systems

**Blue-Green Deployment**
- Pros: Zero downtime, instant rollback
- Cons: Resource duplication cost
- When: Infrastructure changes, database migrations

**Feature Flags**
- Pros: Runtime control, gradual rollout
- Cons: Code complexity, cleanup needed
- When: Behavioral changes, A/B testing needed

### 5. Detailed Migration Plan

#### Phase Breakdown
For each phase:
- **Goal**: What's accomplished
- **Scope**: What's included
- **Duration**: Time estimate
- **Team**: Who's involved
- **Dependencies**: Prerequisites
- **Deliverables**: Outputs

#### Technical Implementation
- Code changes required
- Data migration strategy
- Infrastructure changes
- Configuration updates
- Testing approach

#### Rollout Strategy
- Target selection (users, regions, services)
- Rollout percentage (1% → 10% → 50% → 100%)
- Monitoring and validation
- Go/no-go criteria
- Rollback triggers

### 6. Testing Strategy

**Pre-Migration Testing**
- Unit tests for new code
- Integration tests
- Performance benchmarks
- Load testing
- Chaos engineering

**During Migration**
- Smoke tests
- Canary analysis
- Synthetic monitoring
- Real-user monitoring

**Post-Migration**
- Validation tests
- Data integrity checks
- Performance comparison
- User acceptance testing

### 7. Data Migration

If applicable:
- **Schema changes**: DDL scripts, version control
- **Data transformation**: ETL logic, validation
- **Migration tools**: Custom vs. off-the-shelf
- **Volume estimation**: Time and resources needed
- **Cutover plan**: Downtime window, replication lag
- **Validation**: Checksums, row counts, sampling
- **Rollback**: Backup strategy, restore procedure

### 8. Communication Plan

**Stakeholders**
- Engineering team
- Product management
- Leadership
- Customer support
- End users (if visible)

**Communication Schedule**
- Kickoff announcement
- Weekly status updates
- Pre-launch notification
- Go-live announcement
- Post-migration report

### 9. Monitoring & Validation

**Key Metrics**
- Error rates
- Latency (p50, p95, p99)
- Success rates
- Resource utilization
- Business metrics

**Dashboards**
- Migration-specific dashboard
- Side-by-side comparison
- Real-time alerting

**Success Criteria**
- Define quantitative thresholds
- Establish baseline metrics
- Set acceptance ranges

### 10. Rollback Plan

- **Rollback triggers**: When to abort
- **Rollback procedure**: Step-by-step
- **Rollback testing**: Pre-validated
- **Communication**: Who decides, who executes
- **Data handling**: How to handle in-flight data

### 11. Timeline & Milestones

Create Gantt chart or timeline with:
- Preparation phase
- Development phase
- Testing phase
- Rollout phases
- Validation & stabilization
- Cleanup & decommission
- Post-mortem

### 12. Team & Resources

- **Team composition**: Roles and responsibilities
- **Capacity planning**: Time allocation
- **On-call rotation**: Support during migration
- **Training needs**: Skills gaps
- **External dependencies**: Vendor support, etc.

### 13. Success Metrics

Define how to measure success:
- Technical metrics improved
- Business outcomes achieved
- Cost savings realized
- Risk reduction quantified
- Developer productivity gains

## Output

Provide:
1. **Executive Summary** (1 page)
   - What, why, how
   - Timeline and resources
   - Risks and mitigations
   
2. **Detailed Plan** (as above)
   
3. **Decision Log**
   - Key decisions made
   - Trade-offs considered
   - Rationale
   
4. **Runbooks**
   - Step-by-step execution
   - Rollback procedures
   - Troubleshooting guide

## Best Practices

- **Start small**: Pilot with non-critical path
- **Automate**: Scripts > manual steps
- **Monitor closely**: Alert on anomalies
- **Communicate often**: Overcommunicate status
- **Document everything**: Decisions, issues, learnings
- **Practice rollbacks**: Test before you need it
- **Pause when uncertain**: Better slow than broken
- **Plan for the worst**: Hope for the best
