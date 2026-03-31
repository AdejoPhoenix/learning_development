# Performance Audit

Conduct a thorough performance analysis of the codebase or specific components.

## Analysis Areas

1. **Algorithmic Complexity**
   - Identify O(n²) or worse algorithms
   - Highlight unnecessary nested loops
   - Find inefficient data structure usage
   - Suggest optimal alternatives

2. **Database Performance**
   - N+1 query problems
   - Missing or ineffective indexes
   - Large data transfers
   - Connection pooling issues
   - Query optimization opportunities

3. **Memory Management**
   - Memory leaks
   - Excessive allocations
   - Large object retention
   - Caching inefficiencies

4. **I/O Operations**
   - Synchronous blocking calls
   - Unnecessary file/network operations
   - Missing pagination or streaming
   - Batch processing opportunities

5. **Concurrency**
   - Thread contention and locks
   - Race conditions
   - Inefficient parallelization
   - Async/await misuse

6. **Caching Strategy**
   - Missing cache opportunities
   - Cache invalidation issues
   - Over-caching problems
   - Cache hit rate optimization

7. **Resource Utilization**
   - CPU-intensive operations
   - Memory footprint
   - Network bandwidth
   - Disk I/O patterns

## Output

Provide performance findings with:
- **Impact Level**: Critical/High/Medium/Low
- **Location**: File paths and line numbers
- **Issue**: Clear description of the problem
- **Measurement**: Estimated performance impact (if quantifiable)
- **Solution**: Specific code improvements with examples
- **Trade-offs**: Development effort vs. performance gain

Include quick wins vs. long-term optimizations.
