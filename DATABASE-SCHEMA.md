# Gabbai CRM - Database Schema Documentation
*PostgreSQL Database Design with Drizzle ORM*

## Database Overview

- **Database Type**: PostgreSQL 15+
- **ORM**: Drizzle ORM with TypeScript
- **Host**: Supabase (Development/Production)
- **Schema Location**: `/lib/db/schema.ts`

## Entity Relationship Diagram

```mermaid
erDiagram
    FAMILIES ||--o{ MEMBERS : contains
    FAMILIES {
        serial id PK
        text family_name
        text address_line_1
        text address_line_2
        text city
        text state
        text zip_code
        text country
        text home_phone
        text email_address
        text status
        date join_date
        text notes
        timestamp created_at
        timestamp updated_at
    }
    
    MEMBERS {
        serial id PK
        integer family_id FK
        text first_name
        text last_name
        text hebrew_first_name
        text hebrew_last_name
        char gender
        date birth_date
        text email
        text mobile_phone
        text work_phone
        text member_type
        text cohort_status
        boolean is_child
        boolean is_active
        text notes
        timestamp created_at
        timestamp updated_at
    }
```

## Table Specifications

### 📁 families

**Purpose**: Store family household information as the primary organizational unit

| Column | Type | Constraints | Description | Example |
|--------|------|-------------|-------------|---------|
| `id` | serial | PRIMARY KEY | Auto-incrementing ID | 1, 2, 3 |
| `family_name` | text | NOT NULL | Family surname with "Family" appended | "Cohen Family" |
| `address_line_1` | text | NULL | Street address | "123 Main St" |
| `address_line_2` | text | NULL | Apartment/Unit | "Apt 4B" |
| `city` | text | NULL | City name | "Brooklyn" |
| `state` | text | NULL | State/Province code | "NY" |
| `zip_code` | text | NULL | Postal code | "11201" |
| `country` | text | DEFAULT 'USA' | Country name | "USA" |
| `home_phone` | text | NULL | Primary phone | "718-555-0101" |
| `email_address` | text | NULL | Primary email | "cohen@example.com" |
| `status` | text | DEFAULT 'Active' | Membership status | "Active", "Inactive" |
| `join_date` | date | NULL | Membership start | "2020-01-15" |
| `notes` | text | NULL | Internal notes | "High Holiday donors" |
| `created_at` | timestamp | DEFAULT NOW() | Record creation | "2024-01-01T10:00:00Z" |
| `updated_at` | timestamp | DEFAULT NOW() | Last update | "2024-01-01T10:00:00Z" |

**Indexes**:
- Primary: `id`
- Performance: `family_name`, `city`, `status`
- Search: `email_address`, `home_phone`

**Business Rules**:
- Family name automatically appends "Family" if not present
- Status defaults to "Active" for new families
- Country defaults to "USA" if not specified

---

### 👥 members

**Purpose**: Store individual member information linked to families

| Column | Type | Constraints | Description | Example |
|--------|------|-------------|-------------|---------|
| `id` | serial | PRIMARY KEY | Auto-incrementing ID | 1, 2, 3 |
| `family_id` | integer | NOT NULL, FK | Link to families.id | 1 |
| `first_name` | text | NOT NULL | Given name | "David" |
| `last_name` | text | NOT NULL | Surname | "Cohen" |
| `hebrew_first_name` | text | NULL | Hebrew given name | "דוד" |
| `hebrew_last_name` | text | NULL | Hebrew surname | "כהן" |
| `gender` | text(1) | NULL | Gender code | "M", "F", "O" |
| `birth_date` | date | NULL | Date of birth | "1990-05-15" |
| `email` | text | NULL | Personal email | "david@example.com" |
| `mobile_phone` | text | NULL | Cell phone | "917-555-0102" |
| `work_phone` | text | NULL | Work phone | "212-555-0103" |
| `member_type` | text | DEFAULT 'Adult' | Member category | "Adult", "Child" |
| `cohort_status` | text | NULL | Priestly designation | "Kohen", "Levi", "Yisrael" |
| `is_child` | boolean | DEFAULT false | Under 18 flag | true, false |
| `is_active` | boolean | DEFAULT true | Active status | true, false |
| `notes` | text | NULL | Internal notes | "Bar Mitzvah 2024" |
| `created_at` | timestamp | DEFAULT NOW() | Record creation | "2024-01-01T10:00:00Z" |
| `updated_at` | timestamp | DEFAULT NOW() | Last update | "2024-01-01T10:00:00Z" |

**Indexes**:
- Primary: `id`
- Foreign Key: `family_id` → `families.id`
- Performance: `family_id`, `last_name`, `first_name`
- Search: `email`, `mobile_phone`
- Hebrew: `hebrew_last_name`, `hebrew_first_name`

**Business Rules**:
- Members must belong to a family (family_id required)
- Deleting a family cascades to delete all members
- is_child automatically set based on birth_date if under 18
- cohort_status used for religious honors (aliyot)

---

## Future Schema Additions (Phase 2-4)

### 🕯️ yahrzeits (Phase 2)
```sql
CREATE TABLE yahrzeits (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id),
    deceased_name_english TEXT NOT NULL,
    deceased_name_hebrew TEXT,
    death_date_english DATE,
    death_date_hebrew TEXT,
    relationship TEXT,
    next_observance DATE,
    plaque_location TEXT,
    notes TEXT
);
```

### 💰 donations (Phase 3)
```sql
CREATE TABLE donations (
    id SERIAL PRIMARY KEY,
    family_id INTEGER REFERENCES families(id),
    member_id INTEGER REFERENCES members(id),
    amount DECIMAL(10,2) NOT NULL,
    donation_date DATE NOT NULL,
    fund_name TEXT,
    payment_method TEXT,
    check_number TEXT,
    tribute_type TEXT,
    honoree_name TEXT,
    acknowledged BOOLEAN DEFAULT false,
    tax_deductible BOOLEAN DEFAULT true,
    receipt_sent DATE,
    quickbooks_sync_date TIMESTAMP
);
```

### 📧 communications (Phase 4)
```sql
CREATE TABLE communications (
    id SERIAL PRIMARY KEY,
    family_id INTEGER REFERENCES families(id),
    member_id INTEGER REFERENCES members(id),
    communication_type TEXT,
    subject TEXT,
    content TEXT,
    sent_date TIMESTAMP,
    status TEXT,
    opened_date TIMESTAMP,
    clicked_date TIMESTAMP
);
```

---

## Data Types & Constraints

### Text Fields
- **Hebrew Text**: UTF-8 encoding with RTL support
- **Phone Numbers**: Stored as text for international formats
- **Email**: Validated at application level before storage

### Date Handling
- **Gregorian Dates**: PostgreSQL DATE type
- **Hebrew Dates**: Stored as text, calculated via HebCal API
- **Timestamps**: UTC timezone, converted at display

### Boolean Flags
- `is_active`: Soft delete pattern
- `is_child`: Age-based automation
- Future: `is_deceased`, `is_member`, `is_donor`

---

## Indexing Strategy

### Current Indexes
```sql
-- Performance indexes
CREATE INDEX idx_families_family_name ON families(family_name);
CREATE INDEX idx_families_city ON families(city);
CREATE INDEX idx_families_status ON families(status);
CREATE INDEX idx_members_family_id ON members(family_id);
CREATE INDEX idx_members_name ON members(last_name, first_name);

-- Search indexes
CREATE INDEX idx_families_email ON families(email_address);
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_members_hebrew ON members(hebrew_last_name, hebrew_first_name);
```

### Future Indexes
```sql
-- Full-text search
CREATE INDEX idx_families_search ON families USING gin(
    to_tsvector('english', family_name || ' ' || COALESCE(city, ''))
);

-- Yahrzeit lookups
CREATE INDEX idx_yahrzeits_next ON yahrzeits(next_observance);
CREATE INDEX idx_yahrzeits_member ON yahrzeits(member_id);

-- Donation reporting
CREATE INDEX idx_donations_date ON donations(donation_date);
CREATE INDEX idx_donations_family ON donations(family_id);
```

---

## Migration Strategy

### Drizzle ORM Migrations
```bash
# Generate migration from schema changes
npm run db:generate

# Apply migrations to database
npm run db:push

# View database in GUI
npm run db:studio
```

### Schema File Location
- **Development**: `/lib/db/schema.ts`
- **Migrations**: `/drizzle/` (auto-generated)
- **Seed Data**: `/lib/db/seed.ts`

---

## Data Integrity Rules

### Referential Integrity
1. **CASCADE DELETE**: Family deletion removes all members
2. **RESTRICT DELETE**: Cannot delete family with donations (Phase 3)
3. **SET NULL**: Member deletion nullifies donation member_id (Phase 3)

### Validation Rules
1. **Required Fields**: 
   - families: family_name
   - members: family_id, first_name, last_name

2. **Format Validation**:
   - Email: RFC 5322 compliant
   - Phone: E.164 format recommended
   - Dates: ISO 8601 format

3. **Business Logic**:
   - Family names unique within city
   - Member emails unique within family
   - Yahrzeit dates must be in past

---

## Performance Considerations

### Query Optimization
1. **Family Lists**: Eager load member counts
2. **Member Lists**: Include family name via JOIN
3. **Search**: Use indexed columns, limit results
4. **Reports**: Use materialized views for complex aggregations

### Database Settings
```sql
-- Connection pooling
max_connections = 100
shared_buffers = 256MB

-- Query optimization
work_mem = 4MB
effective_cache_size = 1GB

-- Maintenance
autovacuum = on
autovacuum_analyze_scale_factor = 0.05
```

---

## Backup & Recovery

### Backup Strategy
- **Frequency**: Daily automated backups
- **Retention**: 30 days rolling
- **Location**: Supabase managed backups
- **Testing**: Monthly restore verification

### Point-in-Time Recovery
- **WAL Archives**: 7 days retention
- **RPO**: < 5 minutes
- **RTO**: < 1 hour

---

## Security Considerations

### Access Control
- Row Level Security (RLS) enabled in Supabase
- Application-level authorization via middleware
- Audit logging for sensitive operations

### Data Protection
- Encryption at rest (Supabase managed)
- TLS 1.3 for data in transit
- PII handling compliance (CCPA/GDPR ready)

### Sensitive Data
- No password storage (OAuth/Magic links)
- Phone/email require user consent
- Hebrew names respect privacy settings

---

## Monitoring & Maintenance

### Health Checks
```sql
-- Table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables 
WHERE schemaname = 'public';

-- Slow queries
SELECT 
    query,
    calls,
    mean_exec_time,
    total_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

### Maintenance Tasks
- **Weekly**: VACUUM ANALYZE
- **Monthly**: Index rebuild for fragmented indexes
- **Quarterly**: Schema review and optimization
- **Yearly**: Data archival for inactive records

---

## Development Guidelines

### Naming Conventions
- Tables: Plural, snake_case (families, members)
- Columns: Snake_case (first_name, hebrew_first_name)
- Indexes: idx_table_column (idx_members_email)
- Foreign Keys: table_id (family_id)

### TypeScript Integration
```typescript
// Type inference from schema
import { families, members } from '@/lib/db/schema';
import { InferSelectModel, InferInsertModel } from 'drizzle-orm';

type Family = InferSelectModel<typeof families>;
type NewFamily = InferInsertModel<typeof families>;
type Member = InferSelectModel<typeof members>;
type NewMember = InferInsertModel<typeof members>;
```

---

*Last Updated: December 2024*
*Next Review: Before Phase 2 Implementation*