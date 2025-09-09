# Gabbai CRM - Site Map Architecture

## 🏗️ Current Site Structure

```
/                                   [Redirects to /families]
├── /families                       ✅ List all families
│   ├── /new                        ✅ Add new family form
│   ├── /import                     ✅ Import families from CSV
│   └── /[id]                       ✅ View family details
│       ├── /edit                   ❌ Edit family (NOT BUILT)
│       └── /members
│           └── /new                ✅ Add member to family
│           └── /[memberId]/edit    ❌ Edit member (NOT BUILT)
│
├── /members                        ✅ List all members (read-only view)
│   └── /[id]                       ❌ View member details (NOT BUILT)
│
├── /dashboard                      ✅ Dashboard (exists but empty stats)
│
├── /auth                           ❌ Authentication pages (NOT BUILT)
│   ├── /login                      ❌ Login page
│   ├── /signup                     ❌ Sign up page
│   └── /forgot-password            ❌ Password reset
│
├── /yahrzeits                      ❌ Yahrzeit management (NOT BUILT)
│   ├── /new                        ❌ Add yahrzeit
│   └── /calendar                   ❌ Yahrzeit calendar view
│
├── /donations                      ❌ Donation tracking (NOT BUILT)
│   ├── /new                        ❌ Record donation
│   ├── /reports                    ❌ Donation reports
│   └── /receipts                   ❌ Generate receipts
│
├── /communications                 ❌ Email/Communications (NOT BUILT)
│   ├── /compose                    ❌ Compose message
│   ├── /templates                  ❌ Message templates
│   └── /history                    ❌ Sent messages
│
├── /reports                        ❌ Reports & Analytics (NOT BUILT)
│   ├── /families                   ❌ Family reports
│   ├── /members                    ❌ Member demographics
│   └── /financial                  ❌ Financial reports
│
├── /settings                       ❌ System settings (NOT BUILT)
│   ├── /profile                    ❌ User profile
│   ├── /synagogue                  ❌ Synagogue info
│   └── /users                      ❌ User management
│
└── /api                            
    ├── /families                   ✅ GET, POST (no PUT, DELETE)
    ├── /families/[id]              ❌ GET, PUT, DELETE (NOT BUILT)
    ├── /members                    ✅ GET, POST (no PUT, DELETE)
    ├── /members/[id]               ❌ GET, PUT, DELETE (NOT BUILT)
    ├── /auth                       ❌ Authentication endpoints (NOT BUILT)
    ├── /yahrzeits                  ❌ Yahrzeit CRUD (NOT BUILT)
    ├── /donations                  ❌ Donation CRUD (NOT BUILT)
    └── /reports                    ❌ Report generation (NOT BUILT)
```

## ✅ COMPLETED PAGES (10 pages)

### Public Pages
1. `/` - Root redirect to families

### Family Management
2. `/families` - Family list with search
3. `/families/new` - Add family form
4. `/families/import` - CSV import
5. `/families/[id]` - Family detail view
6. `/families/[id]/members/new` - Add member form

### Member Management
7. `/members` - All members list

### Dashboard
8. `/dashboard` - Dashboard (basic structure)

### Layouts
9. `/(app)/layout.tsx` - App layout with navigation
10. `/layout.tsx` - Root layout

## ❌ MISSING PAGES (Priority Order)

### 🔴 Critical - Phase 1 Completion (5 pages)
1. `/families/[id]/edit` - Edit family information
2. `/families/[id]/members/[memberId]/edit` - Edit member details
3. `/members/[id]` - Individual member profile
4. `/search` - Global search page
5. `/auth/login` - Basic authentication

### 🟡 Important - Phase 2 (7 pages)
6. `/yahrzeits` - Yahrzeit list
7. `/yahrzeits/new` - Add yahrzeit
8. `/yahrzeits/calendar` - Calendar view
9. `/auth/signup` - User registration
10. `/auth/forgot-password` - Password reset
11. `/settings/profile` - User profile settings
12. `/settings/synagogue` - Synagogue configuration

### 🟢 Nice to Have - Phase 3+ (15+ pages)
13. `/donations` - Donation list
14. `/donations/new` - Record donation
15. `/donations/reports` - Financial reports
16. `/donations/receipts` - Receipt generation
17. `/communications/compose` - Send emails
18. `/communications/templates` - Email templates
19. `/communications/history` - Sent messages
20. `/reports/families` - Family analytics
21. `/reports/members` - Demographics
22. `/reports/financial` - Financial summary
23. `/events` - Event management
24. `/events/new` - Create event
25. `/events/[id]` - Event details
26. `/events/[id]/attendees` - Manage attendees
27. `/settings/users` - User management

## 🔄 API Endpoints Status

### ✅ Implemented
- `GET /api/families` - List families
- `POST /api/families` - Create family
- `GET /api/members` - List members
- `POST /api/members` - Create member

### ❌ Missing (Priority)
- `GET /api/families/[id]` - Get single family
- `PUT /api/families/[id]` - Update family
- `DELETE /api/families/[id]` - Delete family
- `GET /api/members/[id]` - Get single member
- `PUT /api/members/[id]` - Update member
- `DELETE /api/members/[id]` - Delete member
- `GET /api/search` - Global search
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/session` - Check session

## 📊 Completion Metrics

### Current Status
- **Pages Built**: 10 / 35+ (28%)
- **API Endpoints**: 4 / 20+ (20%)
- **Phase 1 Complete**: 67%
- **Overall MVP**: 25%

### Phase Breakdown
- **Phase 1 (Core CRM)**: 10/15 pages built
- **Phase 2 (Yahrzeit)**: 0/5 pages built
- **Phase 3 (Donations)**: 0/5 pages built
- **Phase 4 (Communications)**: 0/5 pages built
- **Phase 5 (Reports)**: 0/5 pages built

## 🎯 Next Development Priorities

### Immediate (Week 1)
1. **Edit Operations**
   - `/families/[id]/edit`
   - `/families/[id]/members/[memberId]/edit`
   - API: PUT endpoints for families and members

2. **Delete Operations**
   - Add delete buttons with confirmation
   - API: DELETE endpoints for families and members

3. **Search Implementation**
   - Global search bar in navigation
   - `/search` results page
   - API: Search endpoint

### Short Term (Week 2)
4. **Authentication**
   - `/auth/login` page
   - Session management
   - Protected routes

5. **Member Profiles**
   - `/members/[id]` detail page
   - Member photo upload

### Medium Term (Weeks 3-4)
6. **Yahrzeit System**
   - All yahrzeit pages
   - Hebrew calendar integration
   - Notification system

7. **Basic Reporting**
   - Family statistics
   - Member demographics
   - Export functionality

## 🔗 Navigation Flow

### Primary Navigation (Header)
- Dashboard → `/dashboard`
- Families → `/families`
- Members → `/members`
- Yahrzeits → `/yahrzeits` (future)
- Donations → `/donations` (future)
- Reports → `/reports` (future)

### User Menu (Top Right)
- Profile → `/settings/profile` (future)
- Settings → `/settings` (future)
- Logout → `/auth/logout` (future)

### Quick Actions
- Add Family → `/families/new`
- Import CSV → `/families/import`
- Add Member → From family page
- Global Search → Header search bar (future)

## 📱 Mobile Considerations

### Currently Mobile-Friendly
- Family list
- Member list
- Forms (need testing)

### Needs Mobile Optimization
- Dashboard widgets
- Tables on small screens
- Navigation menu (needs hamburger)
- Family detail page layout

## 🔐 Access Control (Future)

### Public Pages (No Auth)
- `/auth/login`
- `/auth/signup`
- `/auth/forgot-password`

### Member Access
- All family/member viewing
- Own profile editing

### Admin Access
- All CRUD operations
- Reports and analytics
- System settings
- User management

### Super Admin
- Database management
- Backup/restore
- Billing settings

## 📝 Technical Debt

### High Priority
1. No authentication system
2. No edit/delete operations
3. No error boundaries
4. No loading states
5. No search functionality

### Medium Priority
6. No pagination
7. No data validation on backend
8. No duplicate detection
9. No audit logging
10. No backup system

### Low Priority
11. No dark mode
12. No keyboard shortcuts
13. No bulk operations
14. No data export (except CSV)
15. No print views