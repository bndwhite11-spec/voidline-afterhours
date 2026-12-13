-- Future grants use the expanded policy. Existing editions and inventories keep their records.
DROP VIEW collectible_model_policies;
--> statement-breakpoint
CREATE VIEW collectible_model_policies AS
SELECT column1 AS model_id,'capsule-only' AS acquisition_policy FROM (VALUES
  ('gift-chudjak-original'),
  ('gift-chudjak-midnight-hoodie'),
  ('gift-chudjak-helmet'),
  ('gift-chudjak-patchwork'),
  ('gift-chudjak-silver-thread'),
  ('gift-chudjak-velvet-eclipse'),
  ('gift-pepe-desk-green'),
  ('gift-pepe-terminal-clear'),
  ('gift-pepe-night-shift'),
  ('gift-pepe-porcelain-pond'),
  ('gift-pepe-meteor-core'),
  ('gift-pepe-black-opal-eclipse'),
  ('gift-tape-graphite-session'),
  ('gift-tape-clear-leader'),
  ('gift-tape-splice-repair'),
  ('gift-tape-brushed-deck'),
  ('gift-tape-night-press'),
  ('gift-tank-field-enamel'),
  ('gift-tank-sight-glass'),
  ('gift-tank-field-repair'),
  ('gift-tank-kiln-white'),
  ('gift-edition-cartridge-text-back'),
  ('gift-edition-cartridge-one-more-game'),
  ('gift-edition-cartridge-next-in-queue'),
  ('gift-edition-cartridge-it-was-lag'),
  ('gift-edition-cartridge-still-early'),
  ('gift-edition-cartridge-last-excuse'),
  ('gift-terminal-greenline'),
  ('gift-terminal-amber-relay'),
  ('gift-terminal-field-service'),
  ('gift-terminal-glass-console'),
  ('gift-volume-marginalia'),
  ('gift-volume-clasped-copy'),
  ('gift-volume-night-binding'),
  ('gift-volume-opal-frontispiece'),
  ('gift-frogboard-office-beige'),
  ('gift-frogboard-smoke-circuit'),
  ('gift-frogboard-matcha-ceramic'),
  ('gift-buffer-cat-silver-crochet'),
  ('gift-buffer-cat-pumpkin-fleece'),
  ('gift-buffer-cat-midnight-velvet'),
  ('gift-touch-grass-terrarium-rainy-lawn'),
  ('gift-touch-grass-terrarium-moss-jar'),
  ('gift-touch-grass-terrarium-concrete-survivor'),
  ('gift-load-bearing-hamster-exam-carry'),
  ('gift-load-bearing-hamster-server-carry'),
  ('gift-load-bearing-hamster-night-shift'),
  ('gift-plot-armour-duck-kitchen-knight'),
  ('gift-plot-armour-duck-cardboard-champion'),
  ('gift-plot-armour-duck-orbital-survivor'),
  ('gift-shared-umbrella-clear-dome'),
  ('gift-shared-umbrella-storm-canvas'),
  ('gift-shared-umbrella-paper-parasol'),
  ('gift-five-more-minutes-nightstand-knit'),
  ('gift-five-more-minutes-travel-snooze'),
  ('gift-five-more-minutes-porcelain-sunday'),
  ('gift-pocket-applause-walnut-encore'),
  ('gift-pocket-applause-tin-matinee'),
  ('gift-pocket-applause-clear-mechanism'),
  ('gift-still-awake-pager-clear-circuit'),
  ('gift-still-awake-pager-brushed-aluminium'),
  ('gift-still-awake-pager-ivory-rubber'));
--> statement-breakpoint
DROP TRIGGER collector_first_week_keepsake;
--> statement-breakpoint
 CREATE TRIGGER collector_first_week_keepsake AFTER INSERT ON collectible_capsules
WHEN NEW.edition_id='afterhours-choice.v3' AND NEW.source='weekly' AND NOT EXISTS(
  SELECT 1 FROM collectible_capsules WHERE account_id=NEW.account_id AND source='weekly'
  AND edition_id IN ('afterhours-choice.v3','afterhours-choice.v4') AND id<>NEW.id)
BEGIN
  INSERT INTO gift_instances(id,catalog_id,owner_id,origin_kind,created_at,acquired_at)
    VALUES('milestone:'||NEW.id,'gift-copium-cartridge',NEW.account_id,'milestone',NEW.earned_at,NEW.earned_at);
END;
--> statement-breakpoint
CREATE TRIGGER afterhours_first_week_keepsake AFTER INSERT ON collectible_capsules
WHEN NEW.edition_id='afterhours-choice.v4' AND NEW.source='weekly' AND NOT EXISTS(
  SELECT 1 FROM collectible_capsules WHERE account_id=NEW.account_id AND source='weekly'
  AND edition_id IN ('afterhours-choice.v3','afterhours-choice.v4') AND id<>NEW.id)
BEGIN
  INSERT INTO gift_instances(id,catalog_id,owner_id,origin_kind,created_at,acquired_at)
    VALUES('milestone:'||NEW.id,'gift-copium-cartridge',NEW.account_id,'milestone',NEW.earned_at,NEW.earned_at);
END;
