# Choice Capsules

An active, onboarded account can claim one welcome capsule. This includes users who signed up before the release. Open Collectibles and use the welcome action. The server checks the same `onboarding_complete` field written by local password registration and provider onboarding. Browsing a collection, signing in again or editing a profile cannot issue an extra award.

A Standard community-channel post counts once toward weekly participation on its UTC date. Replies and posts with attachments qualify. Reaching three different dates in one Monday-to-Sunday UTC week creates one capsule automatically. Read receipts, heartbeats, DMs, invites, edits and background polling do not qualify. Private text is never inspected to compute eligibility. Each capsule gives one collectible from a family the user selects before confirming. Duplicate copies are distinct, transferable instances. Capsules themselves stay with their earning accounts and do not expire.

## Afterhours edition

New installations with migrations through `0019_afterhours_edition` issue `afterhours-choice.v4`. Its 16 family tables include all 35 outcomes from v3 and 27 new outcomes. Each new family uses the following conditional odds, fixed at issuance. The player chooses the family. The theme and the wrapping have no effect on the outcome.

| Family | Common · 50% | Uncommon · 35% | Rare · 15% |
| --- | --- | --- | --- |
| Frogboard | Office Beige | Smoke Circuit | Matcha Ceramic |
| Buffer Cat | Silver Crochet | Pumpkin Fleece | Midnight Velvet |
| Touch Grass Terrarium | Rainy Lawn | Moss Jar | Concrete Survivor |
| Load-Bearing Hamster | Exam Carry | Server Carry | Night Shift |
| Plot Armour Duck | Kitchen Knight | Cardboard Champion | Orbital Survivor |
| Shared Umbrella | Clear Dome | Storm Canvas | Paper Parasol |
| Five More Minutes | Nightstand Knit | Travel Snooze | Porcelain Sunday |
| Pocket Applause | Walnut Encore | Tin Matinee | Clear Mechanism |
| Still Awake? Pager | Clear Circuit | Brushed Aluminium | Ivory Rubber |

[Compare the 27 posters](afterhours-variants.png) in table order, [see Pepe on all three keyboards](frogboard.png) or view [the mobile result](afterhours-mobile.png) from a test account.

See [the frozen tables](../src/collectibles/choice-v4-tables.json) and [new artwork digests](../src/collectibles/choice-v4-assets.json). Keep v1–v3 tables and asset maps available. Publish changes to an existing pool under a new edition ID. The original 37 free gifts remain separate.

### Opening a capsule

[Watch four openings with sound](capsule-motion.mp4). The earlier silent comparisons show the [16 capsule families](capsule-families.mp4) and [six Standard series](capsule-standard.mp4) open side by side. You can also compare the [illustrated rarity finishes](capsule-rarities.mp4). In the app, enable **Gift sounds on this device** to hear the mechanism and the musical cue.

Open **Collection → Preview all openings** or visit [the gallery](https://voidline-afterhours.pipedcactus1.chatgpt.site/capsules.html). Search by gift name, family or rarity. Select a case to see its variants, switch between the sealed case and gift, or play through the catalog. Copy the URL to share a specific design. For example, `/capsules.html#gift-buffer-cat-midnight-velvet` opens Midnight Velvet.

The gallery includes all 99 designs. The 16 capsule families contain 62 outcomes. The other 37 gifts belong to six Standard series and have their own preview cases. Standard gifts have no tier or drop chance. The viewer uses public artwork and has no account or award operations. The contents of an earned capsule always follow its original edition.

Each capsule family has a single sealed appearance. Only after release does the receipt select the color, motion, music and small objects that accompany the gift.

| Rarity | Release |
| --- | --- |
| Common | Pearl ripples expand above the rim. |
| Uncommon | Green leaves grow along two curving branches. |
| Rare | Blue prisms spread into a ring. |
| Epic | A violet helix uncoils around the gift. |
| Legendary | Gold wings open around a rising sun. |
| Mythic | Six comets sweep around a multicolored eclipse. |

The server saves the award before the case opens. On a WebGL 2 device, the catch rolls along the rim and the lid opens on its family mechanism. The gift begins moving after 780 milliseconds while the case is still beneath it. The illustrated fallback has a shorter 820 millisecond handoff. Reduced motion shows the resting artwork immediately. Switching away, skipping or closing the dialog releases the animation resources.

For an offline copy, run `npm run build` and then `npm run preview:capsules`. Open `VOIDLINE-Capsules.html` in a browser. The file embeds the renderer and both artwork sizes. No external graphics service is required.

Choose **Skip reveal** to go straight to the receipt or **Replay reveal** to see the same gift again. Neither action spends a capsule or changes the outcome. If the artwork loads slowly, the receipt becomes available first.

### Stamps and completion

Every committed earned opening contributes one credit to its family. The ledger reads the original opening itself. The same rule covers historical and current openings, even after a copy has moved. Weekly participation records do not enter the ledger. Receiving, replaying or claiming gifts and choosing a model with stamps earn zero credits.

A target is a free preference. Choosing an exact copy spends 2 stamps for Common, 3 for Uncommon, 4 for Rare, 6 for Epic, 8 for Legendary or 12 for Mythic. The server checks the reviewed balance, catalogue version, session and model before inserting a choice. Its trigger creates the instance in the same transaction. Retry with the same client UUID and original review to retrieve a committed result. A stale balance requires a new review. Family finishes remain earned after transfers. Future extensions need a separate finish and a separate set of qualifying models.

### Upgrading an existing workspace

1. Back up D1 and media together. Test the restore in isolation. Keep existing asset paths accessible.
2. Apply the migrations in order to an existing database through 0015. Migration 0016 adds the stamp ledger, targets, choice receipts and family finishes. Migration 0017 adds personal gift settings, wishlist entries, wrapping and transfer expiry. Migration 0018 stores profile scenes. Migration 0019 protects the expanded pool and keeps the first-week reward unique across v3 and v4.
3. Run `npm run build` and deploy compatible assets and Worker together. Set `CAPSULE_AFTERHOURS_EDITION=1` explicitly for v4 when upgrading from older release flags. With no edition flags the default is v4. For a rollback, set that flag to 0 and select v3 with `CAPSULE_COLLECTOR_EDITION=1`, v2 with only `CAPSULE_EXPANDED_FAMILIES=1`, or v1 with all three at 0. This changes future awards only. Keep all migrations and frozen data.
4. Check an old receipt and an unopened capsule from each previously enabled edition. Verify a new welcome or weekly award, a stamp choice, and an accepted transfer in an isolated account before enabling general issuance.

### Personal gifts and privacy

New copy offers expire seven days after creation. Existing undated offers keep their original terms. The server checks deadlines before acceptance and clears expired reservations during relevant reads and writes. Wishlist visibility, full inventory visibility, receiving settings and showcase sender disclosure are independent.

A dedication or pager phrase requires the enrolled Matrix integration, an accepted friend and an existing verified encrypted direct chat. The app commits the gift request first. The authorization endpoint receives receipt identifiers and device information only. The private text travels separately through Matrix. A failed delivery leaves the gift request intact. The composer keeps unsent text in tab memory and asks before omitting it. Until encrypted delivery starts, reloading or closing the tab can lose the unsent text. Public posters, profile scenes and gift transfers use neutral artwork. Only a separate recipient action can copy dedication text to an editable bio draft. Publishing that copy requires a profile save and uses the profile details audience. The pager phrase, receipt and sender stay out of the draft.

Run `node backend/family-stamps-test.mjs`, `node backend/capsule-runtime-test.mjs`, `node backend/cosmetics-test.mjs`, `node backend/afterhours-art-test.mjs` and `npm run test:client` against the built workspace. For Matrix deployment also test two enrolled accounts on real devices, including a blocked sender and an interrupted send.

## Collector edition

With v4 disabled, migration `0012_collector_edition` applied and `CAPSULE_COLLECTOR_EDITION=1`, new capsules carry `afterhours-choice.v3`. The original four families retain their probability distributions. Their updated artwork is pinned in family table revision 2. Earlier earned capsules continue to open and replay against their own immutable database table and artwork references.

| Selected family | Models in tier order | Conditional probabilities |
| --- | --- | --- |
| Copium Cartridges · Capsule Edition | They’ll Text Back, One More Game, Next in Queue, It Was Lag, Still Early, Last Excuse | 50%, 28%, 14%, 6%, 1.5%, 0.5% |
| Pocket Terminal | Greenline, Amber Relay, Field Service, Glass Console | 50%, 30%, 15%, 5% |
| Egoist’s Volume | Marginalia, Clasped Copy, Night Binding, Opal Frontispiece | 50%, 30%, 15%, 5% |

The original green Copium Cartridge and its five free siblings retain their separate design IDs and ownership records. Choosing the cartridge family in Discover or My gifts can show both free and capsule editions. Only the six models above enter a cartridge capsule draw.

Accounts earning a v3 or v4 capsule can also check in from Earn on three separate UTC days in a Monday-to-Sunday week. The same daily record covers a deliberate check-in or an eligible Standard community post. A check-in uses a current session, CSRF protection and the server’s UTC date. It does not inspect encrypted traffic, record conversation metadata or assert that the participant sent a message. The first completed v3 or v4 week also grants one separately owned, transferable copy of the original green Copium Cartridge. The database awards this milestone atomically with the weekly capsule, with no draw or further claim. Transferring the gift does not reset milestone eligibility.

Turning off the collector edition changes future issuance. Keep its migration, frozen tables and static artwork available so existing receipts, pending transfers and unopened capsules remain usable. Both pause switches continue to apply.

## What the server records

| Event | Required evidence | Committed effect |
| --- | --- | --- |
| Welcome reconciliation | Authenticated POST, CSRF, expected account, active database-time session, completed onboarding | Unique `(account_id,'welcome','onboarding')` capsule with the release edition active at issuance |
| Community participation | Fresh, permission-checked `POST /api/live/channels/:id/messages` in the original D1 batch | One `(account_id,utc_day)` participation record from the server-authored message creation time, without saving its text, channel or message ID in reward records. The third-day trigger creates the uniquely keyed weekly capsule and freezes its edition |
| Open | Account-owned capsule, allowed family in its frozen edition, active session, CSRF and a client-generated request UUID | One opening, one exact gift instance and a discovery event in the same D1 transaction |
| Acknowledge | Deliberate authenticated action on the opening account’s receipt | Idempotent receipt acknowledgment. An original copy’s arrival marker can clear only in its initial ownership period |
| Accept transfer | The gift service verifies both participants, the active recipient, current ownership period and the exact pending reservation | The same instance moves once. Its ownership period advances, old showcase and group placements clear, and its original opening receipt stays private to the original opener |

A send retry uses the original message ID and adds no extra day. The posting transaction rolls back if its reward record cannot complete. The weekly uniqueness key records the period, independently of the edition version. The account can open an earlier week’s earned capsule at any time.

## Frozen odds and progression

Edition `afterhours-choice.v1` includes `chudjak-plush.v1` and `pepe-keycap.v1`. Each family has six models. Their integer weights, in ascending tier order, are 5,000, 2,800, 1,400, 600, 150 and 50 out of 10,000. The public-facing backdrop and motif are fixed design choices. Each opening uses a Web Crypto integer with rejection sampling. The draw is independent across opens. No paid keys, pity rules, rerolls or duplicate protection participate.

With later editions disabled and `CAPSULE_EXPANDED_FAMILIES=1`, newly earned capsules receive edition `afterhours-choice.v2`. This keeps both original tables and adds `midnight-tape.v1` (Graphite Session, Clear Leader, Splice Repair, Brushed Deck, Night Press, at 50%, 27%, 14.5%, 6.5%, 2%) and `copium-reserve.v1` (Field Enamel, Sight Glass, Field Repair, Kiln White, at 52%, 30%, 14%, 4%). These conditional weights total 10,000 separately for each selected family. Earlier capsules keep their two original choices. Returning the setting to 0 changes future issuance; previously issued four-family capsules keep all four choices.

At a weekly cadence and a constant choice of one hero family, a 0.5% Mythic chance has the following consequences. The welcome award, gifts received and gifts sent are excluded.

| Openings | Chance of any Mythic | Expected models owned | Expected additional copies | Chance of all six |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 1.99% | 2.42 | 1.58 | 0% |
| 12 | 5.84% | 3.56 | 8.44 | 0.30% |
| 26 | 12.22% | 4.23 | 21.77 | 2.91% |
| 52 | 22.95% | 4.73 | 47.27 | 11.80% |

The cumulative chance first exceeds half at 139 openings, about 2.7 years at one opening a week. This release implements the provisional rates in the brief. The owner has not designated that time horizon as a progression target. A future cadence or odds change requires explicit new issuance settings. Existing earned capsules keep their frozen choices.

## Recovery and integrity

Each release edition contains an immutable serialized list of family tables and the identities, model metadata and original artwork references for their outcomes. Its row is installed from pinned source data within a guarded award transaction. Every capsule references its exact edition. The stored opening contains the frozen award snapshot, odds, art references and earned instance ID. Its private projection separately rechecks current possession and reservation status without disclosing other owners.

`GET /api/capsules/:id` recovers the original outcome after a lost response, refresh, skipped animation or subsequent transfer. Retrying `POST /api/capsules/:id/open` with its original key and family returns that outcome. An account reusing the key with changed contents gets a conflict. A second key racing on the same capsule can recover the winning outcome even if it requested another eligible family. No prospective random winner travels to the client.

A unique opening row is the durable consumption marker. Conditional SQL inserts that row only for the matching account, capsule, request and family under a current session. An insert trigger creates the unique gift instance in the same transaction, and another trigger records its discovery. A failed award insert aborts the entire D1 batch. SQL rejects capsule model IDs entering through a free legacy claim, grant or inventory insert without a matching committed opening or stamp choice. Normal transfer acceptance changes one ownership row. Artwork inspection and receipt replay never mint a copy.

## Rollout, migration and recovery tests

The schema-only migration is `0011_choice_capsules`. Existing instance IDs, original creation times, pending transfers, showcases and named collections stay intact. Older instances start with a “previously seen” marker and ownership period zero. The current owner’s known acquisition date can be recovered from accepted transfers or the original creation record. No legacy row becomes a newly rolled model. Public display preferences retain their previous values. The newly introduced full inventory has its own private default.

`CAPSULE_ISSUANCE_PAUSED=1` suspends new weekly participation records and capsule awards. `CAPSULE_OPENING_PAUSED=1` suspends new openings independently. An already committed receipt remains recoverable under either setting. Changing the service settings requires deploying the same compatible Worker configuration. During rollback keep the additive migration, immutable editions, openings, receipts, requests and owned gift records. Chat, profile and legacy support can operate independently of opening. Restore database backups in isolation before taking any action on a production store.

Run `node backend/capsule-runtime-test.mjs` for actual workerd/D1 HTTP, migration, earning, race, committed-result recovery and transactional rollback checks. The test uses fresh accounts and simulated historical event dates in a private database. It does not mutate a real user’s inventory. Browser, artwork and platform delivery evidence are separate.
