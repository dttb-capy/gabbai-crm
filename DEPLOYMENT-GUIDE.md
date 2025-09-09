# Gabbai CRM - Production Deployment Guide
*Complete guide for deploying to production*

## Deployment Overview

**Primary Stack**:
- **Hosting**: Vercel (Next.js optimized)
- **Database**: Supabase (PostgreSQL)
- **CDN**: Vercel Edge Network
- **Domain**: Custom domain via Vercel
- **SSL**: Automatic via Vercel

**Alternative Options**:
- AWS Amplify
- Netlify + Supabase
- Railway
- Render

---

## 📋 Pre-Deployment Checklist

### Code Readiness
- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] ESLint warnings resolved
- [ ] Console.logs removed
- [ ] Error boundaries implemented
- [ ] Loading states added
- [ ] Mobile responsive tested

### Security
- [ ] Environment variables secured
- [ ] API routes protected
- [ ] Input validation complete
- [ ] SQL injection prevented
- [ ] XSS protection verified
- [ ] CORS configured
- [ ] Rate limiting planned

### Database
- [ ] Production database created
- [ ] Migrations tested
- [ ] Indexes optimized
- [ ] Backup strategy defined
- [ ] Connection pooling configured

### Performance
- [ ] Images optimized
- [ ] Bundle size checked
- [ ] Lighthouse score > 90
- [ ] Core Web Vitals passing

---

## 🚀 Vercel Deployment

### Step 1: Prepare Repository

```bash
# Ensure all changes committed
git add .
git commit -m "Prepare for production deployment"
git push origin main

# Create production branch
git checkout -b production
git push origin production
```

### Step 2: Create Vercel Project

1. **Sign up/Login** at [vercel.com](https://vercel.com)

2. **Import GitHub Repository**:
   - Click "New Project"
   - Import `gabbai-crm` repository
   - Select `production` branch

3. **Configure Build Settings**:
```yaml
Framework Preset: Next.js
Build Command: npm run build
Output Directory: .next
Install Command: npm install
Development Command: npm run dev
```

### Step 3: Environment Variables

Add these in Vercel Dashboard → Settings → Environment Variables:

```bash
# Database (Supabase)
DATABASE_URL="postgresql://postgres:[password]@db.[project].supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:[password]@db.[project].supabase.co:5432/postgres"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://[project].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[anon-key]"
SUPABASE_SERVICE_ROLE_KEY="[service-key]"

# Application
NEXT_PUBLIC_APP_URL="https://gabbai.app"
NODE_ENV="production"

# Future: Authentication
NEXTAUTH_URL="https://gabbai.app"
NEXTAUTH_SECRET="[generate-with-openssl]"

# Future: Email
RESEND_API_KEY="[resend-key]"
FROM_EMAIL="noreply@gabbai.app"

# Future: Payments
STRIPE_SECRET_KEY="[stripe-secret]"
STRIPE_WEBHOOK_SECRET="[webhook-secret]"
```

### Step 4: Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# Or deploy preview
vercel
```

---

## 🗄️ Supabase Production Setup

### Step 1: Create Production Project

1. Go to [app.supabase.com](https://app.supabase.com)
2. Create new project
3. Choose region closest to users
4. Set strong database password
5. Wait for provisioning

### Step 2: Configure Database

```sql
-- Run in SQL Editor
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Set up Row Level Security
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (adjust based on auth strategy)
CREATE POLICY "Public read" ON families FOR SELECT USING (true);
CREATE POLICY "Authenticated write" ON families FOR ALL USING (auth.uid() IS NOT NULL);
```

### Step 3: Database Migration

```bash
# Push schema to production
npm run db:push

# Or use migrations
npm run db:migrate

# Verify tables created
npm run db:studio
```

### Step 4: Connection Pooling

In Supabase Dashboard → Settings → Database:

```yaml
Pool Mode: Transaction
Pool Size: 15
Max Client Conn: 100
Connection Timeout: 15s
Statement Timeout: 30s
```

### Step 5: Backup Configuration

1. Enable Point-in-Time Recovery
2. Set daily backups
3. Configure retention (30 days)
4. Test restore procedure

---

## 🌐 Domain Configuration

### Option 1: Vercel Domains

1. Go to Vercel Dashboard → Domains
2. Add domain: `gabbai.app`
3. Choose configuration:
   - Add `www.gabbai.app` redirect
   - Force HTTPS
   - Set up DNS records

### Option 2: External Domain

1. **Add to Vercel**:
```
Domain: gabbai.app
Type: A Record
Value: 76.76.21.21
```

2. **Configure DNS** (at registrar):
```
Type    Name    Value
A       @       76.76.21.21
CNAME   www     cname.vercel-dns.com
```

3. **SSL Certificate**: Automatic via Vercel

---

## 🔒 Security Configuration

### Environment Security

```typescript
// utils/env.ts
const requiredEnvVars = [
  'DATABASE_URL',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
] as const;

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});
```

### Headers Configuration

```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
        ],
      },
    ];
  },
};
```

### API Protection

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Protect API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // Add auth check here when implemented
    // const token = request.headers.get('authorization');
    // if (!token) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
```

---

## 📊 Monitoring Setup

### Vercel Analytics

1. Enable in Vercel Dashboard
2. Add to app:

```bash
npm install @vercel/analytics
```

```tsx
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### Error Tracking (Sentry)

```bash
npm install @sentry/nextjs
```

```javascript
// sentry.client.config.js
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
```

### Uptime Monitoring

Services to consider:
- UptimeRobot (free tier)
- Pingdom
- StatusCake
- Better Uptime

---

## 🚦 Performance Optimization

### Image Optimization

```tsx
// Use Next.js Image component
import Image from 'next/image';

<Image
  src="/logo.png"
  alt="Gabbai CRM"
  width={200}
  height={50}
  priority
/>
```

### Code Splitting

```tsx
// Dynamic imports for heavy components
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(
  () => import('@/components/HeavyComponent'),
  { 
    loading: () => <Skeleton />,
    ssr: false 
  }
);
```

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX idx_families_search 
ON families(family_name, city, email_address);

CREATE INDEX idx_members_search 
ON members(last_name, first_name, email);

-- Analyze tables
ANALYZE families;
ANALYZE members;
```

---

## 📦 Build Optimization

### Next.js Config

```javascript
// next.config.js
module.exports = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['your-cdn.com'],
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
};
```

### Bundle Analysis

```bash
# Install analyzer
npm install @next/bundle-analyzer

# Run analysis
ANALYZE=true npm run build
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [production]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Type check
        run: npm run type-check
        
      - name: Lint
        run: npm run lint
        
      - name: Build
        run: npm run build
        
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 🔥 Rollback Strategy

### Quick Rollback

```bash
# View deployments
vercel ls

# Rollback to previous
vercel rollback [deployment-url]

# Or use Vercel Dashboard
# Deployments → Select previous → Promote to Production
```

### Database Rollback

```bash
# Restore from backup
# In Supabase Dashboard → Backups → Restore

# Or use Point-in-Time Recovery
# Specify exact timestamp
```

---

## 📈 Scaling Considerations

### Database Scaling

1. **Connection Pooling**: Use Supabase Pooler
2. **Read Replicas**: For heavy read operations
3. **Caching**: Redis for frequently accessed data
4. **Indexes**: Add as usage patterns emerge

### Application Scaling

1. **Edge Functions**: For geo-distributed logic
2. **ISR**: Incremental Static Regeneration
3. **CDN**: Vercel Edge Network
4. **API Routes**: Consider external API service

---

## 🚨 Production Checklist

### Launch Day

- [ ] Database migrated
- [ ] Environment variables set
- [ ] Domain configured
- [ ] SSL working
- [ ] Monitoring active
- [ ] Error tracking enabled
- [ ] Backups configured
- [ ] Team access granted

### Post-Launch

- [ ] Monitor error logs
- [ ] Check performance metrics
- [ ] Review user feedback
- [ ] Update documentation
- [ ] Plan first update

---

## 📞 Support & Troubleshooting

### Common Issues

**Build Failures**:
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

**Database Connection**:
```bash
# Test connection
npx drizzle-kit studio

# Check connection string
echo $DATABASE_URL
```

**Environment Variables**:
- Verify in Vercel Dashboard
- Check for typos
- Ensure quotes are correct

### Emergency Contacts

- **Vercel Support**: support.vercel.com
- **Supabase Support**: support.supabase.com
- **Domain Registrar**: [Your registrar]
- **On-Call Developer**: [Contact info]

---

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod)
- [Web.dev Performance](https://web.dev/performance)

---

*Last Updated: December 2024*
*Review before each deployment*