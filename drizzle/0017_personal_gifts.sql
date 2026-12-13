ALTER TABLE cosmetic_profiles ADD receiving_scope text DEFAULT 'anyone' NOT NULL;
--> statement-breakpoint
ALTER TABLE cosmetic_profiles ADD wishlist_visibility text DEFAULT 'private' NOT NULL;
--> statement-breakpoint
ALTER TABLE cosmetic_profiles ADD wishlist_json text DEFAULT '[]' NOT NULL;
--> statement-breakpoint
ALTER TABLE cosmetic_gifts ADD wrapping text DEFAULT 'plain' NOT NULL;
--> statement-breakpoint
ALTER TABLE gift_transfers ADD wrapping text DEFAULT 'plain' NOT NULL;
--> statement-breakpoint
ALTER TABLE gift_transfers ADD expires_at integer;
--> statement-breakpoint
CREATE TRIGGER gift_expiry_release_copy AFTER UPDATE OF state ON gift_transfers
WHEN OLD.state='pending' AND NEW.state='expired' BEGIN
 UPDATE gift_instances SET pending_transfer_id=NULL WHERE id=NEW.instance_id AND pending_transfer_id=NEW.id;
END;
