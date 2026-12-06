CREATE TABLE family_share_images (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES user_accounts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    jpeg BYTEA NOT NULL
);

CREATE INDEX family_share_images_created_idx ON family_share_images(created_at);
CREATE INDEX family_share_images_owner_idx ON family_share_images(owner_id, created_at);
