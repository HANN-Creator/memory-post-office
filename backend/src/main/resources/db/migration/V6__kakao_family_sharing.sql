ALTER TABLE kakao_login_attempts ADD COLUMN family_owner_id UUID REFERENCES user_accounts(id) ON DELETE CASCADE;
ALTER TABLE kakao_login_attempts ADD COLUMN family_purpose VARCHAR(8);
ALTER TABLE kakao_login_attempts ADD COLUMN family_credentials VARCHAR(8192);
ALTER TABLE kakao_login_attempts ADD COLUMN family_error VARCHAR(40);

ALTER TABLE user_accounts ADD COLUMN kakao_family_receiving BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_accounts ADD COLUMN kakao_family_credentials VARCHAR(8192);
ALTER TABLE user_accounts ADD COLUMN kakao_family_recipient_id UUID REFERENCES user_accounts(id) ON DELETE SET NULL;
ALTER TABLE user_accounts ADD COLUMN kakao_family_recipient_name VARCHAR(120);
ALTER TABLE user_accounts ADD COLUMN kakao_family_last_message_id UUID;
ALTER TABLE user_accounts ADD COLUMN kakao_family_last_message_sent BOOLEAN NOT NULL DEFAULT FALSE;
