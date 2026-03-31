# Security Audit

Perform a security assessment focusing on common vulnerabilities and best practices.

## Security Checklist

1. **Input Validation & Sanitization**
   - SQL injection vulnerabilities
   - Command injection risks
   - XSS (Cross-Site Scripting)
   - Path traversal issues
   - Unvalidated redirects

2. **Authentication & Authorization**
   - Weak authentication mechanisms
   - Missing authorization checks
   - Privilege escalation risks
   - Session management issues
   - JWT/token handling

3. **Data Protection**
   - Sensitive data in logs
   - Unencrypted data at rest
   - Unencrypted data in transit
   - Insecure cryptographic algorithms
   - Hard-coded secrets/credentials

4. **API Security**
   - Missing rate limiting
   - Insufficient CORS policies
   - Broken object-level authorization
   - Mass assignment vulnerabilities
   - API versioning and deprecation

5. **Dependencies & Supply Chain**
   - Known vulnerable dependencies
   - Outdated packages
   - Dependency confusion risks
   - License compliance issues

6. **Error Handling & Logging**
   - Information disclosure in errors
   - Insufficient logging
   - Missing audit trails
   - Stack trace exposure

7. **Configuration & Deployment**
   - Exposed debug endpoints
   - Default credentials
   - Insecure defaults
   - Missing security headers
   - Overly permissive access controls

## OWASP Top 10 Focus

Check specifically for:
- Broken Access Control
- Cryptographic Failures
- Injection
- Insecure Design
- Security Misconfiguration
- Vulnerable and Outdated Components
- Identification and Authentication Failures
- Software and Data Integrity Failures
- Security Logging and Monitoring Failures
- Server-Side Request Forgery (SSRF)

## Output Format

For each finding provide:
- **Severity**: Critical/High/Medium/Low/Info
- **Category**: OWASP category or CWE reference
- **Location**: Specific file and line numbers
- **Vulnerability**: Clear description
- **Exploit Scenario**: How it could be exploited
- **Remediation**: Specific code fixes with examples
- **References**: Links to security guidelines

Prioritize by risk = likelihood × impact.
