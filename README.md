# Smart Bookmarks

A simple app to save your favorite links. Built with Next.js and Supabase.

## What it does
- **Login with Google**: Secure easy sign-in.
- **Save Links**: Paste a URL and title to save it.
- **Realtime**: If you have the app open in two tabs, adding a link in one shows up instantly in the other.
- **Clean UI**: Just the essentials. Dark header, nice cards, and a focus on your content.

## How we built it
- **Frontend**: Next.js (App Router) for the framework. Tailwind CSS v4 for styling.
- **Backend**: Supabase. We use it for:
  - **Auth**: Managing Google login.
  - **Database**: Storing the bookmarks.
  - **Realtime**: Pushing updates to the client instantly.
- **Security**: Row Level Security (RLS) ensures you only see *your* bookmarks.

## Setup
1. **Clone & Install**:
   ```bash
   npm install
   ```
2. **Env Variables**:
   Current `.env.local` is set up with your Supabase details.
3. **Run**:
   ```bash
   npm run dev
   ```

That's it!
