# GLAD GPT - AI Assistant

A modern AI-powered chat application built with React, TypeScript, and Node.js.

## Features

- 🤖 AI-powered conversations using OpenAI GPT models
- 💬 Real-time chat with WebSocket support
- 📁 File upload and analysis (images, documents, text files)
- 🔍 Search through conversation history
- 🎨 Modern UI with dark/light theme support
- 🔐 Simple authentication system
- 📱 Responsive design

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI GPT models
- **Real-time**: WebSockets
- **Deployment**: Vercel-ready

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DATABASE_URL=your_postgresql_database_url_here

# Environment
NODE_ENV=development

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Authentication Configuration
SESSION_SECRET=your_session_secret_here
AUTH_SECRET=your_auth_secret_here

# OAuth Configuration (optional)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GITHUB_CLIENT_ID=your_github_client_id_here
GITHUB_CLIENT_SECRET=your_github_client_secret_here

# Application URLs
NEXTAUTH_URL=http://localhost:5000
NEXTAUTH_SECRET=your_nextauth_secret_here

# Vercel Configuration
VERCEL_URL=your_vercel_deployment_url_here
```

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd glad-gpt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env` file and fill in your values
   - Get OpenAI API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Set up PostgreSQL database (recommended: [Neon](https://neon.tech/) for Vercel deployment)

4. **Set up database**
   ```bash
   npm run db:push
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5000`

## Deployment to Vercel

1. **Connect your repository to Vercel**
   - Import your project in Vercel dashboard
   - Configure environment variables in Vercel settings

2. **Database Setup**
   - Use Neon PostgreSQL for serverless compatibility
   - Add DATABASE_URL to Vercel environment variables

3. **Deploy**
   - Vercel will automatically build and deploy your application
   - The `vercel.json` configuration is already set up

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email
- `POST /api/auth/demo` - Demo login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/user` - Get current user

### Conversations
- `GET /api/conversations` - Get user conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get specific conversation
- `PATCH /api/conversations/:id` - Update conversation
- `DELETE /api/conversations/:id` - Delete conversation

### Messages
- `POST /api/conversations/:id/messages` - Send message

### Files
- `POST /api/upload` - Upload files

### Search
- `GET /api/search?q=query` - Search messages

## AI Modes

- **Fast**: Quick responses using GPT-3.5-turbo
- **Auto**: Balanced responses using GPT-4o with fallback
- **Expert**: Detailed analysis using GPT-4o
- **Heavy**: Comprehensive responses using GPT-4o

## File Support

- **Images**: PNG, JPEG, GIF (analyzed using GPT-4o vision)
- **Documents**: PDF, Word documents (basic support)
- **Text**: Plain text files

## Development

### Project Structure
```
├── client/          # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── hooks/       # React hooks
│   │   ├── lib/         # Utilities
│   │   └── pages/       # Page components
├── server/          # Node.js backend
│   ├── auth.ts      # Authentication logic
│   ├── db.ts        # Database connection
│   ├── index.ts     # Server entry point
│   ├── openai.ts    # OpenAI integration
│   ├── routes.ts    # API routes
│   └── storage.ts   # Database operations
├── shared/          # Shared types and schemas
└── uploads/         # File uploads directory
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type checking
- `npm run db:push` - Push database schema
- `npm run db:migrate` - Run database migrations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
# gladgpt-test-one
