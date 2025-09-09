-- Performance indexes for Gabbai CRM

-- Families table indexes
CREATE INDEX IF NOT EXISTS idx_families_family_name ON families(family_name);
CREATE INDEX IF NOT EXISTS idx_families_city ON families(city);
CREATE INDEX IF NOT EXISTS idx_families_status ON families(status);
CREATE INDEX IF NOT EXISTS idx_families_email ON families(email);
CREATE INDEX IF NOT EXISTS idx_families_created_at ON families(created_at DESC);

-- Members table indexes
CREATE INDEX IF NOT EXISTS idx_members_family_id ON members(family_id);
CREATE INDEX IF NOT EXISTS idx_members_name ON members(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_members_email ON members(email);
CREATE INDEX IF NOT EXISTS idx_members_hebrew_name ON members(hebrew_last_name, hebrew_first_name);
CREATE INDEX IF NOT EXISTS idx_members_birth_date ON members(birth_date);
CREATE INDEX IF NOT EXISTS idx_members_member_type ON members(member_type);
CREATE INDEX IF NOT EXISTS idx_members_is_deceased ON members(is_deceased);

-- Users table indexes (for auth)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Sessions table indexes
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_families_city_status ON families(city, status);
CREATE INDEX IF NOT EXISTS idx_members_family_type ON members(family_id, member_type);

-- Full-text search indexes (PostgreSQL specific)
CREATE INDEX IF NOT EXISTS idx_families_search ON families USING gin(
  to_tsvector('english', 
    COALESCE(family_name, '') || ' ' || 
    COALESCE(city, '') || ' ' || 
    COALESCE(email, '')
  )
);

CREATE INDEX IF NOT EXISTS idx_members_search ON members USING gin(
  to_tsvector('english', 
    COALESCE(first_name, '') || ' ' || 
    COALESCE(last_name, '') || ' ' || 
    COALESCE(email, '')
  )
);

-- Analyze tables to update statistics
ANALYZE families;
ANALYZE members;
ANALYZE users;
ANALYZE sessions;