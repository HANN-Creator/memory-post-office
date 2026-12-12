CREATE TABLE centers (
 id UUID PRIMARY KEY, name VARCHAR(80) NOT NULL
);
ALTER TABLE user_accounts ADD COLUMN account_role VARCHAR(20) NOT NULL DEFAULT 'LEGACY';
ALTER TABLE user_accounts ADD COLUMN center_id UUID REFERENCES centers(id);
ALTER TABLE user_accounts ADD COLUMN phone VARCHAR(11);
ALTER TABLE user_accounts ADD COLUMN login_name VARCHAR(60);
ALTER TABLE user_accounts ADD CONSTRAINT uq_registered_member UNIQUE (phone, login_name);
ALTER TABLE user_accounts ADD CONSTRAINT chk_center_role CHECK (
 (account_role IN ('MASTER','LEGACY') AND center_id IS NULL AND phone IS NULL AND login_name IS NULL)
 OR (account_role = 'CENTER_ADMIN' AND center_id IS NOT NULL AND username IS NOT NULL AND password_hash IS NOT NULL AND phone IS NULL AND login_name IS NULL)
 OR (account_role = 'MEMBER' AND center_id IS NOT NULL AND phone IS NOT NULL AND login_name IS NOT NULL)
);
CREATE INDEX idx_accounts_center_role ON user_accounts(center_id, account_role);

CREATE TABLE question_outcomes (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES user_accounts(id),
 request_id UUID NOT NULL, exercise_id VARCHAR(60) NOT NULL,
 question_number INTEGER NOT NULL CHECK (question_number BETWEEN 1 AND 100),
 correct BOOLEAN NOT NULL,
 UNIQUE (user_id, request_id)
);
