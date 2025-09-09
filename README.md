# Gabbai CRM - Phase 1 Core Implementation

A modern synagogue management CRM built with Next.js 15, TypeScript, and Supabase.

## Features Implemented

### Phase 1 Core (Completed)
- ✅ **Family Management**: CRUD operations for family records
- ✅ **Member Management**: Track individual members within families
- ✅ **CSV Import**: Bulk import families from CSV files
- ✅ **Search & List Views**: Browse families and members
- ✅ **Contact Information**: Store addresses, phones, emails
- ✅ **Hebrew Name Support**: Fields for Hebrew names
- ✅ **Family Relationships**: Link members to families

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS
- **Database**: PostgreSQL via Supabase
- **ORM**: Drizzle ORM
- **Deployment**: Ready for Vercel

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and add your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
DATABASE_URL=your_database_connection_string
```

### 3. Setup Database
Push the schema to your database:
```bash
npm run db:push
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Database Scripts

- `npm run db:push` - Push schema changes to database
- `npm run db:generate` - Generate migration files
- `npm run db:migrate` - Run migrations
- `npm run db:studio` - Open Drizzle Studio for database management

## Project Structure

```
/app
  /(app)          # Protected app routes
    /families     # Family management
    /members      # Member views
  /api           # API routes
/components      # Reusable components
/lib
  /db            # Database schema and connection
  /supabase      # Supabase client configuration
```

## CSV Import Format

The CSV import expects the following columns:
- Family Name (required)
- Address Line 1
- Address Line 2
- City
- State
- ZIP Code
- Home Phone
- Email
- Status (active/inactive/prospective)

## Next Steps

To complete the MVP:
1. Set up Supabase project and add credentials to `.env.local`
2. Run `npm run db:push` to create database tables
3. Start adding families and members
4. Test CSV import with sample data

## Development Notes

- The app uses Next.js 15's new Turbopack bundler for faster builds
- Server Components are used by default for better performance
- Database queries use Drizzle ORM for type safety
- All forms include validation with Zod schemas