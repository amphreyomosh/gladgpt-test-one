# GLAD GPT Testing Guide

## Pre-Deployment Testing

### 1. Local Development Testing

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your actual values

# Start development server
npm run dev
```

### 2. Authentication Flow Testing

1. **Demo Authentication**
   - Visit `http://localhost:5000`
   - Click "Get Started" or "Sign in"
   - Should redirect to demo login and create session
   - Verify user is logged in and can access chat

2. **Session Persistence**
   - Refresh the page
   - User should remain logged in
   - Test logout functionality

### 3. Chat Functionality Testing

1. **Basic Chat**
   - Create new conversation
   - Send a simple message
   - Verify AI response is generated
   - Check message history persistence

2. **AI Modes Testing**
   - Test Fast mode (should use gpt-3.5-turbo)
   - Test Auto/Expert/Heavy modes (should use gpt-4o with fallbacks)
   - Verify different response styles

3. **Error Handling**
   - Test with invalid OpenAI API key
   - Verify fallback error messages
   - Check graceful degradation

### 4. File Upload Testing

1. **Image Upload**
   - Upload PNG/JPEG image
   - Verify image analysis using GPT-4o vision
   - Check file storage and metadata

2. **Text File Upload**
   - Upload .txt file
   - Verify content extraction
   - Test file analysis integration

3. **Document Upload**
   - Upload PDF (basic support)
   - Verify error handling for unsupported formats
   - Check file size limits (10MB)

### 5. WebSocket Testing

1. **Real-time Features**
   - Open multiple browser tabs
   - Test typing indicators
   - Verify message broadcasting
   - Check connection handling

### 6. Database Testing

1. **Data Persistence**
   - Create conversations and messages
   - Restart server
   - Verify data persists

2. **User Management**
   - Test user creation
   - Verify user data updates
   - Check conversation ownership

## Production Testing Checklist

### Environment Setup
- [ ] Database connection working
- [ ] OpenAI API key valid and has credits
- [ ] All environment variables set
- [ ] SSL/HTTPS working
- [ ] Domain configuration correct

### Core Functionality
- [ ] Landing page loads correctly
- [ ] Authentication flow works
- [ ] Chat interface responsive
- [ ] AI responses generating
- [ ] File uploads working
- [ ] Search functionality active
- [ ] Conversation management working

### Performance Testing
- [ ] Page load times acceptable
- [ ] API response times reasonable
- [ ] File upload speed adequate
- [ ] WebSocket connections stable
- [ ] Database queries optimized

### Security Testing
- [ ] Authentication required for protected routes
- [ ] Session management secure
- [ ] File upload restrictions working
- [ ] No sensitive data exposed
- [ ] CORS configured properly

### Browser Compatibility
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

### Error Handling
- [ ] Network errors handled gracefully
- [ ] API failures show user-friendly messages
- [ ] File upload errors managed
- [ ] Database connection issues handled
- [ ] Invalid input validation working

## Load Testing (Optional)

### Basic Load Testing
```bash
# Install artillery for load testing
npm install -g artillery

# Create artillery config
cat > load-test.yml << EOF
config:
  target: 'https://your-app.vercel.app'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "Basic flow"
    flow:
      - get:
          url: "/"
      - post:
          url: "/api/auth/demo"
      - get:
          url: "/api/conversations"
EOF

# Run load test
artillery run load-test.yml
```

## Monitoring Setup

### 1. Error Tracking
- Monitor Vercel function logs
- Set up error alerting
- Track API response times

### 2. Usage Monitoring
- Monitor OpenAI API usage
- Track user engagement
- Monitor database performance

### 3. Uptime Monitoring
- Set up uptime monitoring service
- Configure alerts for downtime
- Monitor SSL certificate expiry

## Common Test Scenarios

### User Journey Testing
1. **New User Flow**
   - Land on homepage
   - Sign up/demo login
   - Create first conversation
   - Send first message
   - Upload file
   - Search messages

2. **Returning User Flow**
   - Login
   - Access previous conversations
   - Continue existing chat
   - Create new conversation
   - Manage conversations

3. **Power User Flow**
   - Multiple conversations
   - Different AI modes
   - File uploads and analysis
   - Search across conversations
   - Conversation management

### Edge Cases
- Very long messages
- Multiple file uploads
- Rapid message sending
- Network interruptions
- Browser refresh during operations
- Concurrent users in same conversation

## Test Data

### Sample Messages
```
"Hello, can you help me with coding?"
"Explain quantum computing in simple terms"
"Write a Python function to sort a list"
"Analyze this image I'm uploading"
"What's the difference between React and Vue?"
```

### Sample Files
- Small text file (< 1KB)
- Medium image (100KB - 1MB)
- Large document (5-10MB)
- Various formats (PNG, JPEG, TXT, PDF)

## Automated Testing (Future Enhancement)

### Unit Tests
```bash
# Add to package.json
"scripts": {
  "test": "jest",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage"
}
```

### Integration Tests
- API endpoint testing
- Database integration tests
- Authentication flow tests
- File upload tests

### End-to-End Tests
```bash
# Using Playwright
npm install @playwright/test
npx playwright test
```

This testing guide ensures your GLAD GPT application is thoroughly tested before and after deployment.
