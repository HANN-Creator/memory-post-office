ALTER TABLE user_accounts ADD COLUMN username VARCHAR(20);
CREATE UNIQUE INDEX idx_user_accounts_username ON user_accounts(username);
