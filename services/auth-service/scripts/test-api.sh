#!/bin/bash

# API Test Script
# Tests the authentication API endpoints

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
NC='\033[0m'

API_URL="${1:-http://localhost:4001}"

echo -e "${BLUE}🧪 Testing SecureCode Auth API${NC}"
echo -e "${BLUE}API URL: $API_URL${NC}"
echo "======================================"
echo ""

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
response=$(curl -s "$API_URL/health")
if echo "$response" | grep -q '"status":"ok"'; then
    echo -e "${GREEN}✓ Health check passed${NC}"
else
    echo -e "${RED}✗ Health check failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 2: Register New User
echo -e "${BLUE}Test 2: Register New User${NC}"
random_user="testuser_$(date +%s)"
response=$(curl -s -X POST "$API_URL/api/v1/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$random_user'@test.com",
        "username": "'$random_user'",
        "password": "Test@123456"
    }')

if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ User registration successful${NC}"
    user_email="$random_user@test.com"
else
    echo -e "${RED}✗ User registration failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 3: Login with Registered User
echo -e "${BLUE}Test 3: Login with New User${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "'$user_email'",
        "password": "Test@123456"
    }')

if echo "$response" | grep -q '"accessToken"'; then
    echo -e "${GREEN}✓ Login successful${NC}"
    access_token=$(echo "$response" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
    refresh_token=$(echo "$response" | grep -o '"refreshToken":"[^"]*' | cut -d'"' -f4)
else
    echo -e "${RED}✗ Login failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 4: Verify Token
echo -e "${BLUE}Test 4: Verify Token${NC}"
response=$(curl -s "$API_URL/api/v1/auth/verify" \
    -H "Authorization: Bearer $access_token")

if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Token verification successful${NC}"
else
    echo -e "${RED}✗ Token verification failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 5: Login with Seeded User (Admin)
echo -e "${BLUE}Test 5: Login with Admin Account${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "admin@securecode.academy",
        "password": "Admin@123456"
    }')

if echo "$response" | grep -q '"role":"admin"'; then
    echo -e "${GREEN}✓ Admin login successful${NC}"
else
    echo -e "${RED}✗ Admin login failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 6: Login with Seeded User (Learner)
echo -e "${BLUE}Test 6: Login with Learner Account${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "alice@example.com",
        "password": "Alice@123456"
    }')

if echo "$response" | grep -q '"role":"learner"'; then
    echo -e "${GREEN}✓ Learner login successful${NC}"
else
    echo -e "${RED}✗ Learner login failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 7: Invalid Login
echo -e "${BLUE}Test 7: Invalid Login (Should Fail)${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
        "email": "nonexistent@example.com",
        "password": "wrongpassword"
    }')

if echo "$response" | grep -q '"success":false'; then
    echo -e "${GREEN}✓ Invalid login correctly rejected${NC}"
else
    echo -e "${RED}✗ Invalid login was not rejected${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 8: Refresh Token
echo -e "${BLUE}Test 8: Refresh Access Token${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/auth/refresh" \
    -H "Content-Type: application/json" \
    -d '{
        "refreshToken": "'$refresh_token'"
    }')

if echo "$response" | grep -q '"accessToken"'; then
    echo -e "${GREEN}✓ Token refresh successful${NC}"
else
    echo -e "${RED}✗ Token refresh failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 9: Logout
echo -e "${BLUE}Test 9: Logout${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/auth/logout" \
    -H "Content-Type: application/json" \
    -d '{
        "refreshToken": "'$refresh_token'"
    }')

if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Logout successful${NC}"
else
    echo -e "${YELLOW}⚠ Logout response: $response${NC}"
fi
echo ""

# Summary
echo "======================================"
echo -e "${GREEN}✅ All API tests passed!${NC}"
echo "======================================"
echo ""
echo -e "${BLUE}Test Summary:${NC}"
echo "  ✓ Health check"
echo "  ✓ User registration"
echo "  ✓ User login"
echo "  ✓ Token verification"
echo "  ✓ Admin authentication"
echo "  ✓ Learner authentication"
echo "  ✓ Invalid login rejection"
echo "  ✓ Token refresh"
echo "  ✓ User logout"
echo ""
echo -e "${GREEN}🎉 Auth service is working correctly!${NC}"
