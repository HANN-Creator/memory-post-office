CREATE TABLE user_accounts (
 id UUID PRIMARY KEY, name VARCHAR(60) NOT NULL, email VARCHAR(254) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL, created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE TABLE login_sessions (
 token_hash VARCHAR(64) PRIMARY KEY, user_id UUID NOT NULL REFERENCES user_accounts(id),
 expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_sessions_user ON login_sessions(user_id);
CREATE INDEX idx_sessions_expiry ON login_sessions(expires_at);
CREATE TABLE recovery_challenges (
 id UUID PRIMARY KEY, email VARCHAR(254) NOT NULL, code_hash VARCHAR(100) NOT NULL,
 expires_at TIMESTAMP WITH TIME ZONE NOT NULL, attempts INTEGER NOT NULL, used BOOLEAN NOT NULL
);
CREATE TABLE activity_attempts (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES user_accounts(id), request_id UUID NOT NULL,
 exercise_id VARCHAR(60) NOT NULL, answer VARCHAR(30) NOT NULL, correct BOOLEAN NOT NULL,
 created_at TIMESTAMP WITH TIME ZONE NOT NULL, UNIQUE(user_id, request_id)
);
CREATE INDEX idx_attempts_user_date ON activity_attempts(user_id, created_at);
CREATE TABLE walk_records (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES user_accounts(id), request_id UUID NOT NULL,
 course_id VARCHAR(60) NOT NULL, duration_seconds INTEGER NOT NULL CHECK(duration_seconds BETWEEN 0 AND 86400),
 mode VARCHAR(16) NOT NULL, created_at TIMESTAMP WITH TIME ZONE NOT NULL, UNIQUE(user_id, request_id)
);
CREATE INDEX idx_walks_user_date ON walk_records(user_id, created_at);
CREATE TABLE postcards (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES user_accounts(id), title VARCHAR(80) NOT NULL,
 message VARCHAR(2000) NOT NULL, theme VARCHAR(30) NOT NULL, version BIGINT NOT NULL,
 created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_postcards_user_date ON postcards(user_id, created_at);
CREATE TABLE payment_orders (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES user_accounts(id), request_id UUID NOT NULL,
 plan_id VARCHAR(30) NOT NULL, amount INTEGER NOT NULL CHECK(amount > 0), currency VARCHAR(3) NOT NULL,
 status VARCHAR(20) NOT NULL, payment_key VARCHAR(200) UNIQUE, created_at TIMESTAMP WITH TIME ZONE NOT NULL,
 paid_at TIMESTAMP WITH TIME ZONE, UNIQUE(user_id, request_id)
);
CREATE TABLE memberships (
 user_id UUID PRIMARY KEY REFERENCES user_accounts(id), valid_until TIMESTAMP WITH TIME ZONE NOT NULL
);
