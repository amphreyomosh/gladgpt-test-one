# GLAD GPT Deployment Guide

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **PostgreSQL Database**: Get a serverless PostgreSQL database from:
   - [Neon](https://neon.tech) (Recommended for Vercel)
   - [Supabase](https://supabase.com)
   - [Railway](https://railway.app)
3. **OpenAI API Key**: Get from [OpenAI Platform](https://platform.openai.com/api-keys)

## Step 1: Database Setup

### Using Neon (Recommended)

1. Go to [neon.tech](https://neon.tech) and create an account
2. Create a new project
3. Copy the connection string from the dashboard
4. The format will be: `postgresql://username:password@hostname/database?sslmode=require`

### Database Schema Setup

The database schema will be automatically created when you first run the application. The schema includes:
- Users table for authentication
- Conversations table for chat sessions  
- Messages table for chat history
- File uploads table for attachments
- Sessions table for session management

## Step 2: Environment Variables

Create these environment variables in your Vercel project settings:

### Required Variables
```
DATABASE_URL=your_postgresql_connection_string
OPENAI_API_KEY=your_openai_api_key
SESSION_SECRET=your_secure_random_session_secret
```

### Optional Variables (for enhanced features)
```
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
NEXTAUTH_URL=https://your-app-domain.vercel.app
NEXTAUTH_SECRET=your_nextauth_secret
```

### Generate Secure Secrets

Use these commands to generate secure secrets:
```bash
# For SESSION_SECRET and other secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Step 3: Vercel Deployment

### Method 1: Vercel CLI (Recommended)

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Deploy from project directory:
   ```bash
   vercel
   ```

4. Follow the prompts:
   - Link to existing project or create new one
   - Set up environment variables when prompted

### Method 2: Vercel Dashboard

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your Git repository
4. Configure environment variables in project settings
5. Deploy

## Step 4: Post-Deployment Setup

### 1. Database Migration

After first deployment, the database tables will be created automatically when the app starts.

### 2. Test Authentication

1. Visit your deployed app
2. Click "Get Started" or "Sign in"
3. Use the demo login to test authentication
4. Verify you can create conversations and send messages

### 3. Test AI Integration

1. Create a new conversation
2. Send a test message
3. Verify AI responses are working
4. Test different AI modes (Fast, Auto, Expert, Heavy)

### 4. Test File Upload

1. Try uploading an image or text file
2. Verify file analysis works
3. Check that files are stored properly

## Step 5: Domain Configuration (Optional)

### Custom Domain Setup

1. In Vercel dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add your custom domain
4. Update DNS records as instructed
5. Update `NEXTAUTH_URL` environment variable to your custom domain

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Verify `DATABASE_URL` is correct
   - Ensure database allows connections from Vercel IPs
   - Check if database is active (some providers pause inactive databases)

2. **OpenAI API Errors**
   - Verify `OPENAI_API_KEY` is valid
   - Check API key has sufficient credits
   - Ensure API key has access to required models (gpt-3.5-turbo, gpt-4o)

3. **Authentication Issues**
   - Verify `SESSION_SECRET` is set
   - Check that sessions table exists in database
   - Clear browser cookies and try again

4. **Build Errors**
   - Check all dependencies are installed
   - Verify TypeScript compilation passes
   - Review build logs in Vercel dashboard

### Environment-Specific Issues

**Development:**
```bash
# Run locally
npm run dev

# Check TypeScript
npm run check

# Test database connection
npm run db:push
```

**Production:**
- Monitor Vercel function logs
- Check environment variables are set correctly
- Verify database connection limits

## Security Considerations

1. **Environment Variables**
   - Never commit `.env` files to version control
   - Use strong, unique secrets
   - Rotate secrets periodically

2. **Database Security**
   - Use SSL connections (included in connection string)
   - Limit database access to necessary IPs
   - Regular backups

3. **API Keys**
   - Monitor OpenAI usage and set limits
   - Use separate API keys for development/production
   - Implement rate limiting if needed

## Monitoring and Maintenance

### Performance Monitoring
- Monitor Vercel function execution times
- Check database query performance
- Monitor OpenAI API usage and costs

### Regular Maintenance
- Update dependencies regularly
- Monitor error logs
- Backup database regularly
- Review and rotate secrets

## Support

For deployment issues:
1. Check Vercel documentation
2. Review application logs
3. Test locally first
4. Check environment variable configuration

The application is now ready for production deployment on Vercel!
