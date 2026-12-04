CREATE INDEX idx_user_roles_user_id ON user_roles (user_id);
CREATE INDEX idx_user_password_resets_user_id ON user_password_resets (user_id);
CREATE INDEX idx_email_verifications_user_id ON email_verifications (user_id);
CREATE INDEX idx_email_verifications_token ON email_verifications (token);