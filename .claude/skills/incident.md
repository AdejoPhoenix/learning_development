# Incident Analysis

Analyze production incidents and generate post-mortem reports focused on learning and prevention.

## Incident Investigation

Help investigate by:

1. **Gathering Information**
   - Timeline of events
   - System behavior and symptoms
   - Error logs and stack traces
   - Metrics and dashboards
   - Recent deployments or changes

2. **Root Cause Analysis**
   - Apply 5 Whys technique
   - Identify contributing factors
   - Distinguish root cause from symptoms
   - Consider systemic issues

3. **Impact Assessment**
   - Services affected
   - Users impacted
   - Duration and severity
   - Business metrics impact
   - SLA/SLO violations

## Post-Mortem Report

Generate a blameless post-mortem with:

### Incident Summary
- Date/time and duration
- Severity level
- One-paragraph description
- Key metrics (users affected, downtime, etc.)

### Timeline
Chronological sequence of:
- What happened (incident events)
- What we did (response actions)
- Time stamps in consistent timezone

### Root Cause
- Primary cause
- Contributing factors
- Why existing safeguards didn't prevent it

### Impact
- Customer impact
- Business impact
- Quantified metrics where possible

### What Went Well
- Effective response actions
- Monitoring that helped
- Team coordination
- Communication

### What Went Wrong
- Detection delays
- Response challenges
- Communication gaps
- Tool or process failures

### Action Items
For each action item:
- [ ] **Prevent**: Specific action to prevent recurrence
  - Owner: [name]
  - Priority: P0/P1/P2
  - Due date: [date]
  - Status: [In Progress/Blocked/Done]

Categories:
- **Immediate**: Stop the bleeding (quick fixes)
- **Short-term**: Reduce likelihood (monitoring, alerts)
- **Long-term**: Systemic improvements (architecture changes)

### Lessons Learned
- Technical insights
- Process improvements
- Knowledge gaps identified
- Documentation needs

### Detection & Response Improvements
- How to detect faster
- How to respond quicker
- Runbook updates needed
- Alert tuning required

## Blameless Culture

- Focus on systems and processes, not individuals
- Assume good intentions
- Treat incidents as learning opportunities
- Encourage transparency
- Highlight what went well
- Make actions specific and measurable

## Follow-Up

- Schedule follow-up review (2-4 weeks)
- Track action item completion
- Share learnings with broader team
- Update runbooks and documentation

## Output Format

Provide a complete post-mortem document ready for:
- Team review
- Leadership visibility
- Organization-wide sharing
- Incident database archival
