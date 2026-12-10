# Deployment Guide

This guide will help you deploy the Barangay Document Services System to Vercel and Supabase.

## Step 1: Set Up Supabase Database

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com) and sign up/login
   - Click "New Project"
   - Choose a region nearest to you (e.g., Singapore)
   - Set a strong database password (save this securely!)
   - Wait for the project to be created

2. **Get Database Connection String**
   - In your Supabase project, click "Connect" at the top
   - Under "Transaction pooler (port 6543)", copy the URI
   - It looks like: `postgresql://postgres.xxxx:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`
   - Replace `[YOUR-PASSWORD]` with your actual password
   - Save this as your `DATABASE_URL`

3. **Create Tables in Supabase**
   - Go to SQL Editor in Supabase
   - Copy the contents of `database/supabase_schema.sql`
   - Paste and run it
   - Verify all tables are created in the Table Editor

4. **Import Data (Optional)**
   - Export data from your MySQL database as CSV files
   - In Supabase Table Editor, open each table → Insert → Import data from CSV
   - Import in this order: zone, household, resident, document_type, official, document_request
   - After importing, run this in SQL Editor to reset sequence counters:
     ```sql
     SELECT setval(pg_get_serial_sequence('document_request', 'request_id'), (SELECT MAX(request_id) FROM document_request));
     SELECT setval(pg_get_serial_sequence('resident', 'resident_id'), (SELECT MAX(resident_id) FROM resident));
     SELECT setval(pg_get_serial_sequence('document_type', 'doctype_id'), (SELECT MAX(doctype_id) FROM document_type));
     SELECT setval(pg_get_serial_sequence('official', 'official_id'), (SELECT MAX(official_id) FROM official));
     SELECT setval(pg_get_serial_sequence('household', 'house_no'), (SELECT MAX(house_no) FROM household));
     ```

## Step 2: Deploy Server to Vercel

1. **Initialize Git Repository**
   ```bash
   cd "C:\Users\Christoph\OneDrive\Desktop\WS1 Final Project"
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Create GitHub Repository**
   - Go to GitHub and create a new repository
   - Don't initialize with README (we already have one)
   - Copy the repository URL

3. **Push to GitHub**
   ```bash
   git remote add origin [YOUR-GITHUB-URL]
   git branch -M main
   git push -u origin main
   ```

4. **Deploy Server on Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in with GitHub
   - Click "Add New" → "Project"
   - Import your repository
   - Set **Root Directory** to `server`
   - Vercel should detect Express automatically
   - Under **Environment Variables**, add:
     - `DATABASE_URL` = your Supabase connection string from Step 1
     - `CLIENT_URL` = `http://localhost:5173` (for now)
   - Click "Deploy"
   - Wait for deployment to complete
   - Copy the server URL (e.g., `https://your-api.vercel.app`)

## Step 3: Deploy Client to Vercel

1. **Deploy Client on Vercel**
   - In Vercel, click "Add New" → "Project" again
   - Import the same repository
   - Set **Root Directory** to `client`
   - Vercel should detect Vite automatically
   - Under **Environment Variables**, add:
     - `VITE_API_URL` = your server URL from Step 2 (without trailing slash or /api)
   - Click "Deploy"
   - Wait for deployment to complete
   - Copy the client URL (e.g., `https://your-app.vercel.app`)

2. **Update Server CORS**
   - Go back to your server project in Vercel
   - Go to Settings → Environment Variables
   - Update `CLIENT_URL` to your client URL from Step 3
   - Redeploy the server

## Step 4: Test the Live Application

1. Open your client URL in a browser
2. Test all CRUD operations:
   - View the list of document requests
   - Search by name or purpose
   - Filter by status (pending/released)
   - Create a new request
   - Edit an existing request
   - Delete a request with confirmation
3. Verify the data persists in Supabase

## Step 5: Update README

1. Add your live URL to the README.md:
   ```markdown
   ## Live URL

   [https://your-app.vercel.app](https://your-app.vercel.app)
   ```

2. Update team and roles section with actual team member names
3. Update team contribution percentages in reflection.md
4. Add screenshots to the README (optional but recommended)

## Step 6: Submit to Google Classroom

Submit the following:
1. **Live URL** of your app (one per group)
2. **GitHub repository link** with complete README (one per group)
3. **Individual reflection** (every member submits their own)

## Important Reminders

- Never commit `.env` files to GitHub
- Never share your database password publicly
- Supabase Free projects pause after a week of low activity - check before your defense
- Make sure every team member has commits in the Git history
- Test the live URL thoroughly before the defense

## Troubleshooting

**Server deployment fails:**
- Check that `package.json` is in the server folder
- Verify DATABASE_URL is correct
- Check Vercel deployment logs

**Client can't connect to API:**
- Verify VITE_API_URL is set correctly
- Check that CLIENT_URL on server matches your client URL
- Check browser console for CORS errors

**Database connection errors:**
- Verify DATABASE_URL uses the transaction pooler (port 6543)
- Check that your database password is correct
- Ensure Supabase project is not paused

**Data not persisting:**
- Check that RLS is enabled but not blocking requests
- Verify sequence counters are reset after import
- Check Supabase logs for errors
