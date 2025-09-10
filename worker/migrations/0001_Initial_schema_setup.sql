-- Migration number: 0001 	 2025-09-09T19:24:58.068Z
-- Malee Beach Community Portal - Initial Schema Setup
-- Multi-tenant architecture with global tenant registry

-- Tenant registry and routing
CREATE TABLE tenants (
  id TEXT PRIMARY KEY,
  domain TEXT UNIQUE NOT NULL,           -- maleebeach.com
  organization_id TEXT UNIQUE NOT NULL,  -- Maps to Durable Object ID
  name TEXT NOT NULL,                     -- Display name: "Malee Beach Community"
  status TEXT DEFAULT 'active',          -- active, suspended, deleted
  plan TEXT DEFAULT 'starter',           -- pricing/feature tier
  settings TEXT DEFAULT '{}',            -- JSON blob for tenant settings
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Global user authentication
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,                     -- bcrypt hash for password auth
  name TEXT NOT NULL,
  phone TEXT,
  alternate_phone TEXT,
  preferred_language TEXT DEFAULT 'en',
  tenant_id TEXT NOT NULL,
  role TEXT DEFAULT 'owner',              -- owner, agent, admin, family
  status TEXT DEFAULT 'active',          -- active, inactive, suspended
  last_login_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- JWT session management
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,              -- SHA-256 hash of JWT token
  auth_method TEXT NOT NULL,             -- passkey, google, microsoft, magic_link
  device_name TEXT,                      -- Device name for identification
  expires_at DATETIME NOT NULL,
  last_used_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- User authentication methods (passkeys, OAuth, etc.)
CREATE TABLE user_auth_methods (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  method TEXT NOT NULL,                  -- passkey, google, microsoft
  credential_id TEXT,                    -- For passkeys: base64 credential ID
  public_key TEXT,                       -- For passkeys: base64 public key
  oauth_provider_id TEXT,                -- For OAuth: provider user ID
  device_name TEXT,
  last_used_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Magic link tokens for email authentication
CREATE TABLE magic_links (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL,              -- SHA-256 hash of token
  tenant_id TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Global analytics and billing (cross-tenant)
CREATE TABLE tenant_usage (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  metric_type TEXT NOT NULL,             -- api_calls, storage_mb, users_active
  value INTEGER NOT NULL,
  date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- System-wide configuration and feature flags
CREATE TABLE system_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,                   -- JSON blob for complex values
  description TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_tenants_domain ON tenants(domain);
CREATE INDEX idx_tenants_organization_id ON tenants(organization_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX idx_user_auth_methods_user_id ON user_auth_methods(user_id);
CREATE INDEX idx_magic_links_token_hash ON magic_links(token_hash);
CREATE INDEX idx_magic_links_email ON magic_links(email);
CREATE INDEX idx_tenant_usage_tenant_id ON tenant_usage(tenant_id);
CREATE INDEX idx_tenant_usage_date ON tenant_usage(date);

-- Insert initial tenant data
INSERT INTO tenants (id, domain, organization_id, name) VALUES 
('tenant-maleebeach', 'maleebeach.com', 'org-maleebeach-001', 'Malee Beach Community'),
('tenant-demo', 'demo.maleebeach.com', 'org-demo-001', 'Demo Community');

-- Insert initial admin user
INSERT INTO users (id, email, name, tenant_id, role) VALUES 
('admin-maleebeach', 'admin@maleebeach.com', 'Malee Beach Admin', 'tenant-maleebeach', 'admin'),
('demo-user', 'demo@maleebeach.com', 'Demo User', 'tenant-demo', 'owner');

-- Insert system configuration
INSERT INTO system_config (key, value, description) VALUES 
('jwt_secret_key', 'your-super-secret-jwt-key-here', 'JWT signing secret'),
('session_duration_days', '7', 'Default session duration in days'),
('magic_link_duration_minutes', '15', 'Magic link validity in minutes'),
('rate_limit_per_minute', '100', 'API rate limit per minute per user');
