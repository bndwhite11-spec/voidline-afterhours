ALTER TABLE `profile_preferences` ADD `showcase_scene` text DEFAULT 'desk' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile_preferences` ADD `showcase_finish` text DEFAULT 'graphite' NOT NULL;--> statement-breakpoint
CREATE TRIGGER profile_revision_scene_update AFTER UPDATE OF showcase_scene,showcase_finish ON profile_preferences
WHEN (NEW.showcase_scene IS NOT OLD.showcase_scene OR NEW.showcase_finish IS NOT OLD.showcase_finish)
 AND EXISTS(SELECT 1 FROM live_accounts WHERE id=NEW.account_id AND account_status<>'deleted')
BEGIN
 INSERT INTO profile_save_state(account_id,revision,write_token) VALUES(NEW.account_id,1,'') ON CONFLICT(account_id) DO UPDATE SET revision=profile_save_state.revision+1;
END;
