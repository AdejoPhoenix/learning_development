# System Design

Design or review distributed system architecture for a given problem, covering scalability, reliability, and maintainability.

## Design Interview Approach

Use this skill for:
- Designing new systems from scratch
- Evaluating existing system designs
- System design interview preparation
- Architecture decision records

## Design Process

### 1. Requirements Gathering

**Functional Requirements**
- Core features and capabilities
- User workflows
- API requirements
- Data operations (CRUD)

**Non-Functional Requirements**
- **Scale**: Users, QPS, data volume
- **Performance**: Latency requirements (p99)
- **Availability**: Uptime SLA (99.9%?)
- **Consistency**: Strong vs eventual
- **Durability**: Data loss tolerance
- **Security**: Auth, encryption, compliance

**Constraints**
- Budget limitations
- Technology stack preferences
- Team expertise
- Timeline
- Regulatory requirements

### 2. Capacity Estimation

Calculate:
- **Traffic**: Daily active users → QPS
- **Storage**: Data per user × users × growth
- **Bandwidth**: Request/response sizes × QPS
- **Memory**: Cache requirements
- **Compute**: CPU/server needs

Example:
```
100M users, 50 requests/day each
= 5B requests/day
= 58K QPS average
= 300K QPS peak (5x)

1KB per request
= 58 MB/s bandwidth
= 5 TB/day storage (if persisting)
```

### 3. High-Level Design

**System Components**
- Client applications
- Load balancers
- API gateway
- Application servers
- Caching layer
- Databases
- Message queues
- Storage services
- CDN

**Data Flow**
- Request flow (client → servers → data)
- Write path
- Read path
- Background jobs

**Key Design Decisions**
- SQL vs NoSQL
- Monolith vs microservices
- Synchronous vs asynchronous
- Push vs pull
- REST vs GraphQL vs gRPC

### 4. Detailed Component Design

For each major component:

**API Design**
- Endpoints and methods
- Request/response schemas
- Authentication & authorization
- Rate limiting
- Versioning

**Data Model**
- Schema design
- Relationships
- Indexes
- Partitioning key
- Access patterns

**Caching Strategy**
- What to cache
- Cache invalidation
- Cache-aside vs write-through
- TTL values

**Database Choice**
- Relational vs document vs key-value
- Sharding strategy
- Replication (leader-follower, multi-leader)
- Consistency model

### 5. Scalability Design

**Application Tier**
- Stateless services
- Horizontal scaling
- Load balancing algorithm
- Service discovery

**Database Tier**
- Replication
- Sharding/partitioning
- Connection pooling
- Query optimization

**Caching Tier**
- Distributed cache (Redis, Memcached)
- Cache warming
- Cache eviction policies
- Cache stampede prevention

**Content Delivery**
- CDN for static assets
- Edge caching
- Geographic distribution

### 6. Reliability & Availability

**Fault Tolerance**
- Redundancy (no single point of failure)
- Health checks
- Graceful degradation
- Circuit breakers
- Retry logic with exponential backoff

**Data Durability**
- Replication factor
- Backup strategy
- Cross-region replication
- Disaster recovery plan

**Monitoring & Alerting**
- Metrics to track
- Log aggregation
- Distributed tracing
- Alert thresholds
- On-call procedures

### 7. Consistency & Transactions

**Consistency Models**
- Strong consistency (ACID)
- Eventual consistency (BASE)
- Causal consistency
- Trade-offs for your use case

**Distributed Transactions**
- 2-phase commit
- Saga pattern
- Event sourcing
- CQRS (Command Query Responsibility Segregation)

**Conflict Resolution**
- Last-write-wins
- Vector clocks
- CRDTs
- Application-level resolution

### 8. Security Design

**Authentication**
- SSO, OAuth 2.0, OIDC
- JWT tokens
- Session management
- MFA

**Authorization**
- RBAC (Role-Based Access Control)
- ABAC (Attribute-Based Access Control)
- API keys and scopes

**Data Protection**
- Encryption at rest
- Encryption in transit (TLS)
- PII handling
- Data masking

**Network Security**
- VPC and subnets
- Security groups
- WAF (Web Application Firewall)
- DDoS protection

### 9. Specific Patterns

Consider these patterns:

- **Rate Limiting**: Token bucket, leaky bucket
- **Deduplication**: Idempotency keys, bloom filters
- **Real-time**: WebSockets, Server-Sent Events, polling
- **Search**: Elasticsearch, full-text search
- **Geospatial**: Geohashing, quadtrees
- **Time-series**: Time-based partitioning, downsampling
- **Ranking/Feeds**: Fanout on write vs fanout on read
- **Counting**: Approximate counting (HyperLogLog)
- **Recommendations**: Collaborative filtering, content-based

## Common System Designs

This skill can help design:

- **URL Shortener**: Hashing, base62, collision handling
- **Social Network Feed**: Fanout, ranking, pagination
- **Chat System**: WebSockets, message ordering, presence
- **Video Streaming**: CDN, adaptive bitrate, HLS/DASH
- **Ride-sharing**: Geospatial indexing, matching, pricing
- **E-commerce**: Inventory, transactions, checkout
- **Search Engine**: Crawling, indexing, ranking
- **Notification System**: Push, email, SMS, priority
- **Rate Limiter**: Distributed rate limiting
- **Distributed Cache**: Consistent hashing, replication
- **File Storage**: Chunking, deduplication, metadata

## Output Format

Provide:

### 1. System Overview
- One-paragraph description
- High-level architecture diagram (text-based or description)

### 2. Requirements Summary
- Functional and non-functional requirements
- Scale estimates

### 3. Architecture Diagram
```
[Client] → [CDN] → [Load Balancer] → [API Gateway]
                                          ↓
                    [Service A] ← [Cache] → [Service B]
                         ↓                      ↓
                    [Database]            [Message Queue]
```

### 4. Component Details
- Purpose of each component
- Technology choices
- Scaling strategy

### 5. Data Flow
- Write path step-by-step
- Read path step-by-step
- Error scenarios

### 6. Trade-offs & Alternatives
- Decisions made and why
- Alternative approaches considered
- Trade-offs accepted

### 7. Bottlenecks & Solutions
- Potential scaling issues
- How to address them

### 8. Future Enhancements
- What's out of scope initially
- How to evolve the system

## Best Practices

- **Clarify requirements first**: Don't jump to solution
- **Start simple**: Basic design then iterate
- **Think aloud**: Explain your reasoning
- **Consider trade-offs**: Every decision has pros/cons
- **Be specific**: "Database" → "PostgreSQL with read replicas"
- **Draw diagrams**: Visual aids help understanding
- **Discuss alternatives**: Show you considered options
- **Address concerns**: Scalability, reliability, cost
- **Know your numbers**: Latency, throughput, storage
- **Ask questions**: Clarify ambiguities
