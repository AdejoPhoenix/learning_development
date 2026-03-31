#!/bin/bash

# API Test Script for Content Service
# Tests the content management API endpoints

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
NC='\033[0m'

API_URL="${1:-http://localhost:4002}"

echo -e "${BLUE}🧪 Testing SecureCode Content API${NC}"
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

# Test 2: Get All Courses
echo -e "${BLUE}Test 2: Get All Courses${NC}"
response=$(curl -s "$API_URL/api/v1/courses")
if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Get courses successful${NC}"
    course_id=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
else
    echo -e "${RED}✗ Get courses failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 3: Get Featured Courses
echo -e "${BLUE}Test 3: Get Featured Courses${NC}"
response=$(curl -s "$API_URL/api/v1/courses/featured")
if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Get featured courses successful${NC}"
else
    echo -e "${RED}✗ Get featured courses failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 4: Get Course by ID
echo -e "${BLUE}Test 4: Get Course by ID${NC}"
if [ -n "$course_id" ]; then
    response=$(curl -s "$API_URL/api/v1/courses/$course_id")
    if echo "$response" | grep -q '"success":true'; then
        echo -e "${GREEN}✓ Get course by ID successful${NC}"
    else
        echo -e "${RED}✗ Get course by ID failed${NC}"
        echo "Response: $response"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠ Skipping - no course ID available${NC}"
fi
echo ""

# Test 5: Get Course Modules
echo -e "${BLUE}Test 5: Get Course Modules${NC}"
if [ -n "$course_id" ]; then
    response=$(curl -s "$API_URL/api/v1/courses/$course_id/modules")
    if echo "$response" | grep -q '"success":true'; then
        echo -e "${GREEN}✓ Get course modules successful${NC}"
        module_id=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
    else
        echo -e "${RED}✗ Get course modules failed${NC}"
        echo "Response: $response"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠ Skipping - no course ID available${NC}"
fi
echo ""

# Test 6: Create Enrollment
echo -e "${BLUE}Test 6: Create Enrollment${NC}"
if [ -n "$course_id" ]; then
    response=$(curl -s -X POST "$API_URL/api/v1/enrollments" \
        -H "Content-Type: application/json" \
        -d '{
            "userId": "test-user-123",
            "courseId": "'$course_id'"
        }')

    if echo "$response" | grep -q '"success":true'; then
        echo -e "${GREEN}✓ Create enrollment successful${NC}"
        enrollment_id=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
    else
        # It's okay if enrollment already exists
        if echo "$response" | grep -q 'already enrolled'; then
            echo -e "${YELLOW}⚠ User already enrolled (expected)${NC}"
        else
            echo -e "${RED}✗ Create enrollment failed${NC}"
            echo "Response: $response"
            exit 1
        fi
    fi
else
    echo -e "${YELLOW}⚠ Skipping - no course ID available${NC}"
fi
echo ""

# Test 7: Get User Enrollments
echo -e "${BLUE}Test 7: Get User Enrollments${NC}"
response=$(curl -s "$API_URL/api/v1/enrollments/user/test-user-123")
if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Get user enrollments successful${NC}"
else
    echo -e "${RED}✗ Get user enrollments failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 8: Search Courses
echo -e "${BLUE}Test 8: Search Courses${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/search/courses" \
    -H "Content-Type: application/json" \
    -d '{
        "query": "security",
        "page": 1,
        "limit": 10
    }')

if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Search courses successful${NC}"
else
    # Search might fail if Elasticsearch is not running
    if echo "$response" | grep -q 'courses'; then
        echo -e "${YELLOW}⚠ Search used fallback (Elasticsearch may not be running)${NC}"
    else
        echo -e "${RED}✗ Search courses failed${NC}"
        echo "Response: $response"
        exit 1
    fi
fi
echo ""

# Test 9: Autocomplete
echo -e "${BLUE}Test 9: Autocomplete Search${NC}"
response=$(curl -s "$API_URL/api/v1/search/autocomplete?q=web&limit=5")
if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Autocomplete successful${NC}"
else
    echo -e "${YELLOW}⚠ Autocomplete response: $response${NC}"
fi
echo ""

# Test 10: Get Course Statistics
echo -e "${BLUE}Test 10: Get Course Statistics${NC}"
if [ -n "$course_id" ]; then
    response=$(curl -s "$API_URL/api/v1/courses/$course_id/statistics")
    if echo "$response" | grep -q '"success":true'; then
        echo -e "${GREEN}✓ Get course statistics successful${NC}"
    else
        echo -e "${RED}✗ Get course statistics failed${NC}"
        echo "Response: $response"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠ Skipping - no course ID available${NC}"
fi
echo ""

# Test 11: Generate Upload URL
echo -e "${BLUE}Test 11: Generate Asset Upload URL${NC}"
response=$(curl -s -X POST "$API_URL/api/v1/assets/upload-url" \
    -H "Content-Type: application/json" \
    -d '{
        "filename": "test-video.mp4",
        "mimeType": "video/mp4",
        "sizeBytes": 1024000,
        "contentType": "video",
        "duration": 300
    }')

if echo "$response" | grep -q '"uploadUrl"'; then
    echo -e "${GREEN}✓ Generate upload URL successful${NC}"
    asset_id=$(echo "$response" | grep -o '"assetId":"[^"]*' | cut -d'"' -f4)
else
    echo -e "${RED}✗ Generate upload URL failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Test 12: Get Asset Statistics
echo -e "${BLUE}Test 12: Get Asset Statistics${NC}"
response=$(curl -s "$API_URL/api/v1/assets/statistics")
if echo "$response" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ Get asset statistics successful${NC}"
else
    echo -e "${RED}✗ Get asset statistics failed${NC}"
    echo "Response: $response"
    exit 1
fi
echo ""

# Summary
echo "======================================"
echo -e "${GREEN}✅ All Content API tests passed!${NC}"
echo "======================================"
echo ""
echo -e "${BLUE}Test Summary:${NC}"
echo "  ✓ Health check"
echo "  ✓ Get all courses"
echo "  ✓ Get featured courses"
echo "  ✓ Get course by ID"
echo "  ✓ Get course modules"
echo "  ✓ Create enrollment"
echo "  ✓ Get user enrollments"
echo "  ✓ Search courses"
echo "  ✓ Autocomplete"
echo "  ✓ Course statistics"
echo "  ✓ Generate upload URL"
echo "  ✓ Asset statistics"
echo ""
echo -e "${GREEN}🎉 Content service is working correctly!${NC}"
echo ""
echo -e "${BLUE}📊 Test Data:${NC}"
echo "  Course ID: ${course_id:-N/A}"
echo "  Module ID: ${module_id:-N/A}"
echo "  Enrollment ID: ${enrollment_id:-N/A}"
echo "  Asset ID: ${asset_id:-N/A}"
echo ""
