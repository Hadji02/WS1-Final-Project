# Barangay Document Services System

A full-stack web application for managing document requests in Barangay San Rafael. Built with React, Express, and Supabase (PostgreSQL).

## Live URL

https://ws-1-final-project-gbrw.vercel.app   

## Team and Roles

- Member 1: Hadji Jamil P. Tanog - planning, coding
- Member 2: Christoph Lico B.Pesimo - tester, coding

## Project Overview

This application allows barangay officials to manage document requests from residents. Users can create, view, update, and delete document requests through a clean, responsive interface.

## Major Table Structure

### document_request (Full CRUD)

| Column | Type | Rules |
|--------|------|-------|
| request_id | SERIAL PRIMARY KEY | Auto-increment |
| resident_id | INT NOT NULL | Foreign key to resident |
| doctype_id | INT NOT NULL | Foreign key to document_type |
| official_id | INT NOT NULL | Foreign key to official |
| purpose | VARCHAR(100) NOT NULL | Required, max 100 chars |
| requested_at | TIMESTAMP NOT NULL | Required, defaults to NOW() |
| released_at | TIMESTAMP NULL | Optional, must be >= requested_at |
| amount_paid | DECIMAL(8,2) NOT NULL | Required, must be >= 0 |
| updated_at | TIMESTAMP NOT NULL | Auto-updated on edit |

### Supporting Tables (Read Only)

- **resident**: Resident information (dropdown for selecting requester)
- **document_type**: Document types and fees (dropdown for document selection)
- **official**: Barangay officials (dropdown for processor selection)

## API Routes

| Method | Route | Purpose | Success | Errors |
|--------|-------|---------|---------|--------|
| GET | /api/document_requests | List with search and filter | 200 + array | 500 |
| GET | /api/document_requests/:id | One record | 200 + object | 404, 500 |
| POST | /api/document_requests | Create | 201 + new record | 400, 500 |
| PUT | /api/document_requests/:id | Update | 200 + updated record | 400, 404, 500 |
| DELETE | /api/document_requests/:id | Delete | 204, no body | 404, 500 |
| GET | /api/residents | Dropdown options | 200 + array | 500 |
| GET | /api/document_types | Dropdown options | 200 + array | 500 |
| GET | /api/officials | Dropdown options | 200 + array | 500 |

### Error Response Format

```json
{
  "error": "Please fix the highlighted fields",
  "errors": ["Resident is required", "Purpose is required"]
}
```

## How to Run Locally

### Prerequisites

- Node.js 18+ installed
- Supabase account and project created
- PostgreSQL database set up in Supabase

### Database Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. In Supabase SQL Editor, run the schema from `database/supabase_schema.sql`
3. Export data from your MySQL database as CSV and import to Supabase Table Editor
4. Reset sequence counters after import:
   ```sql
   SELECT setval(pg_get_serial_sequence('document_request', 'request_id'), (SELECT MAX(request_id) FROM document_request));
   SELECT setval(pg_get_serial_sequence('resident', 'resident_id'), (SELECT MAX(resident_id) FROM resident));
   SELECT setval(pg_get_serial_sequence('document_type', 'doctype_id'), (SELECT MAX(doctype_id) FROM document_type));
   SELECT setval(pg_get_serial_sequence('official', 'official_id'), (SELECT MAX(official_id) FROM official));
   ```
5. Copy the transaction pooler URI from Supabase Connect tab

### Server Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` file (copy from `.env.example`):
   ```
   DATABASE_URL=postgresql://postgres.xxxx:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
   CLIENT_URL=http://localhost:5173
   ```
4. Start the server:
   ```bash
   npm start
   ```
   The API will run at `http://localhost:3000`

### Client Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` file (copy from `.env.example`):
   ```
   VITE_API_URL=http://localhost:3000
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   The app will open at `http://localhost:5173`

## Environment Variables

### Server (.env)

- `DATABASE_URL`: Supabase transaction pooler connection string
- `CLIENT_URL`: Frontend URL (for CORS)

### Client (.env)

- `VITE_API_URL`: Backend API URL

## Changes from the Database Project

No changes were made to the database schema. The original MySQL schema was converted to PostgreSQL for Supabase compatibility:

- `AUTO_INCREMENT` → `SERIAL`
- `DATETIME` → `TIMESTAMP`
- `ENUM` → `VARCHAR` with `CHECK` constraint
- Removed `ENGINE=InnoDB` and MySQL-specific syntax
- Added `updated_at` column to `document_request` for tracking edits
- Added Row Level Security (RLS) to lock tables from Supabase's public Data API

## Screenshots

### List View
[Screenshot of the document requests list with search and filter]

### Form View
[Screenshot of the add/edit form]

### Mobile View
[Screenshot of the app on a 360px wide screen]

## Security Features

- All SQL queries use parameterized statements with `$1, $2` placeholders (SR1)
- Database credentials stored in environment variables, never in code (SR2)
- Server-side validation on all POST and PUT requests (SR3)
- No dangerouslySetInnerHTML with user data (SR4)
- Generic error messages to users; detailed errors logged to console (SR5)
- ID validation before reaching SQL queries (SR6)
- Unique database user with strong password (SR7)

## Functional Requirements Implemented

- ✅ FR1: List all document requests with resident and document names
- ✅ FR2: Search by name/purpose and filter by status
- ✅ FR3: Detail view for individual requests
- ✅ FR4: Add new document requests
- ✅ FR5: Edit existing requests
- ✅ FR6: Delete with confirmation
- ✅ FR7: Validation in browser and server
- ✅ FR8: Loading, empty, error, and success states
- ✅ FR9: Responsive layout (360px to desktop)
- ✅ FR10: Accessibility (labels, keyboard navigation, contrast)

## Technology Stack

- **Frontend**: React 18, Vite, React Router
- **Backend**: Node.js, Express
- **Database**: PostgreSQL on Supabase
- **Hosting**: Vercel (client and server)

## License

ISC
