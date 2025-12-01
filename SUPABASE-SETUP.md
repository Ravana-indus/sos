# Supabase Setup Guide

## Quick Start

The application is currently running with placeholder Supabase credentials. To enable full functionality, follow these steps:

### 1. Create a Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Sign in or create an account
3. Click "New Project"
4. Fill in the project details:
   - **Name**: Sri Lanka Flood Relief Platform (or your preferred name)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose the closest region to Sri Lanka (e.g., Singapore)
5. Click "Create new project" and wait for it to initialize (~2 minutes)

### 2. Get Your API Credentials

1. Once your project is ready, go to **Settings** → **API**
2. You'll find two important values:
   - **Project URL**: `https://your-project-id.supabase.co`
   - **anon public key**: A long JWT token starting with `eyJ...`

### 3. Update Your Environment Variables

1. Open the `.env.local` file in your project root
2. Replace the placeholder values with your actual credentials:

```env
# Replace these with your actual Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional: For server-side operations (found in Settings → API → service_role key)
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Restart the Development Server

1. Stop the current development server (Ctrl+C or Cmd+C)
2. Start it again:
   ```bash
   npm run dev
   ```

3. The error should now be gone, and you'll see the application running properly

## What's Next?

After setting up Supabase, you'll need to:

1. **Create the database schema** (Task 2)
   - Run migrations to create tables
   - Set up Row Level Security policies
   - Seed initial geographic data

2. **Test the connection**
   - The application will automatically connect to Supabase
   - You can verify the connection in the browser console

## Troubleshooting

### Error: "Your project's URL and Key are required"

This means the environment variables are not loaded. Make sure:
- The `.env.local` file exists in the project root
- The values don't contain the word "placeholder"
- You've restarted the development server after making changes

### Error: "Invalid API key"

- Double-check that you copied the **anon public** key, not the service_role key
- Make sure there are no extra spaces or line breaks in the key
- Verify the key starts with `eyJ`

### Connection Issues

- Check that your Supabase project is active (not paused)
- Verify the project URL is correct
- Ensure your internet connection is stable

## Security Notes

- **Never commit `.env.local` to version control** - it's already in `.gitignore`
- The `anon` key is safe to use in client-side code (it's public)
- The `service_role` key should NEVER be exposed to the client
- Use Row Level Security (RLS) policies to protect your data

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js + Supabase Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
