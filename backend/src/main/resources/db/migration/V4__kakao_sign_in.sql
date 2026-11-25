ALTER TABLE user_accounts ALTER COLUMN email DROP NOT NULL;
ALTER TABLE user_accounts ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE user_accounts ADD COLUMN kakao_id BIGINT UNIQUE;

CREATE TABLE kakao_login_attempts (
 state_hash VARCHAR(64) PRIMARY KEY,
 verifier_hash VARCHAR(64) NOT NULL,
 client VARCHAR(8) NOT NULL,
 status VARCHAR(16) NOT NULL,
 expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
 kakao_id BIGINT,
 nickname VARCHAR(60)
);
CREATE INDEX idx_kakao_attempts_expiry ON kakao_login_attempts(expires_at);
