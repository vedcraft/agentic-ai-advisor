-- A saved key is now named by connection and provider, such as "decision:microsoft-decision-1".
ALTER TABLE user_api_keys ALTER COLUMN connection TYPE varchar(64);
