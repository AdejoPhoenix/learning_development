# API Design Review

Review API design from a principal engineer perspective focusing on usability, consistency, and future-proofing.

## Review Criteria

1. **RESTful Design Principles**
   - Resource naming and hierarchy
   - HTTP method usage (GET, POST, PUT, PATCH, DELETE)
   - Status code appropriateness
   - Idempotency guarantees
   - HATEOAS considerations

2. **Consistency**
   - Naming conventions across endpoints
   - Response structure uniformity
   - Error response format
   - Pagination approach
   - Filtering and sorting patterns

3. **Versioning Strategy**
   - Version scheme (URL, header, content negotiation)
   - Backward compatibility
   - Deprecation strategy
   - Migration path for clients

4. **Data Model**
   - Request/response schemas
   - Field naming (camelCase vs snake_case)
   - Optional vs required fields
   - Null handling
   - Type safety

5. **Performance**
   - Response payload size
   - Overfetching/underfetching issues
   - Batch operation support
   - Caching headers (ETag, Cache-Control)
   - Rate limiting

6. **Error Handling**
   - Error response structure
   - Error codes and messages
   - Client-actionable errors
   - Validation error details

7. **Security**
   - Authentication method
   - Authorization model
   - CORS configuration
   - Input validation
   - Rate limiting

8. **Documentation**
   - OpenAPI/Swagger specification
   - Example requests/responses
   - Error scenarios documented
   - Authentication flow explained

9. **Developer Experience**
   - API discoverability
   - Predictability of endpoints
   - Ease of integration
   - SDK availability

10. **Future-Proofing**
    - Extensibility points
    - Feature flag support
    - Breaking change potential
    - Scalability considerations

## Output

Provide:
- **Overall Assessment**: API maturity level
- **Strengths**: Well-designed aspects
- **Issues**: Problems categorized by severity
- **Recommendations**: Prioritized improvements
- **API Design Patterns**: Suggest proven patterns
- **Breaking Changes**: Flag any that would affect existing clients
- **Quick Wins**: Easy improvements with high impact

Compare against industry standards (REST, GraphQL, gRPC) where relevant.
