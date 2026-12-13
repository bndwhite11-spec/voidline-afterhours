-- Family stamp spending and goals. The capsule_openings row is itself the
-- +1 receipt, for both pre-migration and future awards. No mutable counter
-- or separate credit job can drift from the item mint.
CREATE TABLE family_stamp_choices (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL REFERENCES live_accounts(id),
  client_id TEXT NOT NULL,
  family_id TEXT NOT NULL,
  model_id TEXT NOT NULL,
  version TEXT NOT NULL,
  cost INTEGER NOT NULL,
  reviewed_balance INTEGER NOT NULL,
  instance_id TEXT NOT NULL,
  chosen_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX family_choice_request ON family_stamp_choices(account_id,client_id);
--> statement-breakpoint
CREATE UNIQUE INDEX family_choice_instance ON family_stamp_choices(instance_id);
--> statement-breakpoint
CREATE TABLE family_stamp_targets (
  account_id TEXT NOT NULL REFERENCES live_accounts(id),
  family_id TEXT NOT NULL,
  model_id TEXT NOT NULL,
  PRIMARY KEY(account_id,family_id)
);
--> statement-breakpoint
CREATE TABLE family_stamp_summary (
  account_id TEXT NOT NULL REFERENCES live_accounts(id),
  family_id TEXT NOT NULL,
  credits INTEGER NOT NULL,
  PRIMARY KEY(account_id,family_id)
);
--> statement-breakpoint
CREATE TABLE family_finishes (
  account_id TEXT NOT NULL REFERENCES live_accounts(id),
  finish_id TEXT NOT NULL,
  earned_at INTEGER NOT NULL,
  PRIMARY KEY(account_id,finish_id)
);
--> statement-breakpoint
-- This catalogue is independent of draw weights. Freeze each completion set.
-- Add a distinct finish ID for an expansion without extending any older set.
CREATE VIEW family_stamp_catalogue AS
SELECT 'choice.1' AS version,column1 AS family_id,column2 AS model_id,
  column3 AS tier,column4 AS cost,column1||'.v1' AS finish_id FROM (VALUES
  ('chudjak-plush','gift-chudjak-original','Common',2),
  ('chudjak-plush','gift-chudjak-midnight-hoodie','Uncommon',3),
  ('chudjak-plush','gift-chudjak-helmet','Rare',4),
  ('chudjak-plush','gift-chudjak-patchwork','Epic',6),
  ('chudjak-plush','gift-chudjak-silver-thread','Legendary',8),
  ('chudjak-plush','gift-chudjak-velvet-eclipse','Mythic',12),
  ('pepe-keycap','gift-pepe-desk-green','Common',2),
  ('pepe-keycap','gift-pepe-terminal-clear','Uncommon',3),
  ('pepe-keycap','gift-pepe-night-shift','Rare',4),
  ('pepe-keycap','gift-pepe-porcelain-pond','Epic',6),
  ('pepe-keycap','gift-pepe-meteor-core','Legendary',8),
  ('pepe-keycap','gift-pepe-black-opal-eclipse','Mythic',12),
  ('midnight-tape','gift-tape-graphite-session','Common',2),
  ('midnight-tape','gift-tape-clear-leader','Uncommon',3),
  ('midnight-tape','gift-tape-splice-repair','Rare',4),
  ('midnight-tape','gift-tape-brushed-deck','Epic',6),
  ('midnight-tape','gift-tape-night-press','Legendary',8),
  ('copium-reserve','gift-tank-field-enamel','Common',2),
  ('copium-reserve','gift-tank-sight-glass','Uncommon',3),
  ('copium-reserve','gift-tank-field-repair','Rare',4),
  ('copium-reserve','gift-tank-kiln-white','Epic',6),
  ('copium-cartridge','gift-edition-cartridge-text-back','Common',2),
  ('copium-cartridge','gift-edition-cartridge-one-more-game','Uncommon',3),
  ('copium-cartridge','gift-edition-cartridge-next-in-queue','Rare',4),
  ('copium-cartridge','gift-edition-cartridge-it-was-lag','Epic',6),
  ('copium-cartridge','gift-edition-cartridge-still-early','Legendary',8),
  ('copium-cartridge','gift-edition-cartridge-last-excuse','Mythic',12),
  ('pocket-terminal','gift-terminal-greenline','Common',2),
  ('pocket-terminal','gift-terminal-amber-relay','Uncommon',3),
  ('pocket-terminal','gift-terminal-field-service','Rare',4),
  ('pocket-terminal','gift-terminal-glass-console','Epic',6),
  ('egoists-volume','gift-volume-marginalia','Common',2),
  ('egoists-volume','gift-volume-clasped-copy','Uncommon',3),
  ('egoists-volume','gift-volume-night-binding','Rare',4),
  ('egoists-volume','gift-volume-opal-frontispiece','Epic',6),
  ('frogboard','gift-frogboard-office-beige','Common',2),
  ('frogboard','gift-frogboard-smoke-circuit','Uncommon',3),
  ('frogboard','gift-frogboard-matcha-ceramic','Rare',4),
  ('buffer-cat','gift-buffer-cat-silver-crochet','Common',2),
  ('buffer-cat','gift-buffer-cat-pumpkin-fleece','Uncommon',3),
  ('buffer-cat','gift-buffer-cat-midnight-velvet','Rare',4),
  ('touch-grass-terrarium','gift-touch-grass-terrarium-rainy-lawn','Common',2),
  ('touch-grass-terrarium','gift-touch-grass-terrarium-moss-jar','Uncommon',3),
  ('touch-grass-terrarium','gift-touch-grass-terrarium-concrete-survivor','Rare',4),
  ('load-bearing-hamster','gift-load-bearing-hamster-exam-carry','Common',2),
  ('load-bearing-hamster','gift-load-bearing-hamster-server-carry','Uncommon',3),
  ('load-bearing-hamster','gift-load-bearing-hamster-night-shift','Rare',4),
  ('plot-armour-duck','gift-plot-armour-duck-kitchen-knight','Common',2),
  ('plot-armour-duck','gift-plot-armour-duck-cardboard-champion','Uncommon',3),
  ('plot-armour-duck','gift-plot-armour-duck-orbital-survivor','Rare',4),
  ('shared-umbrella','gift-shared-umbrella-clear-dome','Common',2),
  ('shared-umbrella','gift-shared-umbrella-storm-canvas','Uncommon',3),
  ('shared-umbrella','gift-shared-umbrella-paper-parasol','Rare',4),
  ('five-more-minutes','gift-five-more-minutes-nightstand-knit','Common',2),
  ('five-more-minutes','gift-five-more-minutes-travel-snooze','Uncommon',3),
  ('five-more-minutes','gift-five-more-minutes-porcelain-sunday','Rare',4),
  ('pocket-applause','gift-pocket-applause-walnut-encore','Common',2),
  ('pocket-applause','gift-pocket-applause-tin-matinee','Uncommon',3),
  ('pocket-applause','gift-pocket-applause-clear-mechanism','Rare',4),
  ('still-awake-pager','gift-still-awake-pager-clear-circuit','Common',2),
  ('still-awake-pager','gift-still-awake-pager-brushed-aluminium','Uncommon',3),
  ('still-awake-pager','gift-still-awake-pager-ivory-rubber','Rare',4));
--> statement-breakpoint
CREATE VIEW family_stamp_ledger AS
SELECT c.account_id,o.family_id,o.model_id,o.id,o.instance_id,o.opened_at AS at,
  1 AS amount,'opening' AS source
FROM collectible_capsules c JOIN capsule_openings o ON o.capsule_id=c.id
UNION ALL
SELECT account_id,family_id,model_id,id,instance_id,chosen_at,-cost,'choice'
FROM family_stamp_choices;
--> statement-breakpoint
-- This snapshot drives a dismissible notice only. A transfer never changes
-- the original opening account or its spendable credits.
INSERT INTO family_stamp_summary(account_id,family_id,credits)
SELECT account_id,family_id,COUNT(*) FROM family_stamp_ledger
WHERE source='opening' GROUP BY account_id,family_id;
--> statement-breakpoint
CREATE TRIGGER stamp_preserve_opening BEFORE DELETE ON capsule_openings BEGIN
  SELECT RAISE(ABORT,'opening_is_immutable');
END;
--> statement-breakpoint
CREATE TRIGGER stamp_preserve_choice BEFORE DELETE ON family_stamp_choices BEGIN
  SELECT RAISE(ABORT,'choice_is_immutable');
END;
--> statement-breakpoint
CREATE TRIGGER stamp_choice_immutable BEFORE UPDATE ON family_stamp_choices BEGIN
  SELECT RAISE(ABORT,'choice_is_immutable');
END;
--> statement-breakpoint
-- Materialize any early gift history once, including designs since gifted
-- away. All later mints and transfers already write collectible_discoveries.
INSERT INTO collectible_discoveries(account_id,model_id,discovered_at)
SELECT account_id,model_id,discovered_at FROM collectible_discovery_history
WHERE model_id IN (SELECT model_id FROM family_stamp_catalogue)
ON CONFLICT(account_id,model_id) DO NOTHING;
--> statement-breakpoint
INSERT INTO family_finishes(account_id,finish_id,earned_at)
SELECT d.account_id,c.finish_id,MAX(d.discovered_at)
FROM collectible_discoveries d JOIN family_stamp_catalogue c ON c.model_id=d.model_id
GROUP BY d.account_id,c.finish_id HAVING count(*)=(
  SELECT count(*) FROM family_stamp_catalogue f WHERE f.finish_id=c.finish_id);
--> statement-breakpoint
CREATE TRIGGER stamp_discovery_finish AFTER INSERT ON collectible_discoveries BEGIN
  INSERT INTO family_finishes(account_id,finish_id,earned_at)
  SELECT NEW.account_id,c.finish_id,NEW.discovered_at
  FROM family_stamp_catalogue c WHERE c.model_id=NEW.model_id AND NOT EXISTS(
    SELECT 1 FROM family_stamp_catalogue f WHERE f.finish_id=c.finish_id
      AND NOT EXISTS(SELECT 1 FROM collectible_discoveries d
                     WHERE d.account_id=NEW.account_id AND d.model_id=f.model_id))
  ON CONFLICT(account_id,finish_id) DO NOTHING;
END;
--> statement-breakpoint
DROP TRIGGER collectible_enforce_issuance;
--> statement-breakpoint
CREATE TRIGGER collectible_enforce_issuance BEFORE INSERT ON gift_instances
WHEN NEW.capsule_id IS NOT NULL OR NEW.origin_kind IN ('capsule','choice')
  OR EXISTS(SELECT 1 FROM collectible_model_policies WHERE model_id=NEW.catalog_id)
BEGIN
  SELECT CASE WHEN NEW.origin_gift_id IS NOT NULL OR NOT (
    (NEW.origin_kind='capsule' AND EXISTS(
      SELECT 1 FROM capsule_openings o JOIN collectible_capsules c ON c.id=o.capsule_id
      WHERE o.capsule_id=NEW.capsule_id AND o.instance_id=NEW.id AND o.model_id=NEW.catalog_id AND c.account_id=NEW.owner_id))
    OR (NEW.origin_kind='choice' AND NEW.capsule_id IS NULL AND EXISTS(
      SELECT 1 FROM family_stamp_choices r WHERE r.instance_id=NEW.id AND r.model_id=NEW.catalog_id
        AND r.account_id=NEW.owner_id AND r.chosen_at=NEW.created_at)))
    THEN RAISE(ABORT,'authorized_capsule_opening_required') END;
END;
--> statement-breakpoint
CREATE TRIGGER stamp_choice_review BEFORE INSERT ON family_stamp_choices BEGIN
  SELECT CASE WHEN NOT EXISTS(
    SELECT 1 FROM family_stamp_catalogue c WHERE c.family_id=NEW.family_id
      AND c.model_id=NEW.model_id AND c.version=NEW.version AND c.cost=NEW.cost)
    OR NEW.cost>NEW.reviewed_balance OR NEW.reviewed_balance<>(
      SELECT coalesce(sum(amount),0) FROM family_stamp_ledger
      WHERE account_id=NEW.account_id AND family_id=NEW.family_id)
    THEN RAISE(ABORT,'stamp_review_changed') END;
END;
--> statement-breakpoint
CREATE TRIGGER stamp_choice_awards_copy AFTER INSERT ON family_stamp_choices BEGIN
  INSERT INTO gift_instances(id,catalog_id,owner_id,origin_kind,created_at,acquired_at)
    VALUES(NEW.instance_id,NEW.model_id,NEW.account_id,'choice',NEW.chosen_at,NEW.chosen_at);
END;
--> statement-breakpoint
CREATE TRIGGER stamp_clear_private_preferences AFTER UPDATE OF account_status ON live_accounts
WHEN NEW.account_status='deleted' BEGIN
  DELETE FROM family_stamp_targets WHERE account_id=NEW.id;
  DELETE FROM family_stamp_summary WHERE account_id=NEW.id;
END;
