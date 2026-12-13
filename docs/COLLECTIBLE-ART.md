# Gift artwork and motion

All 99 gifts have layered animations. The catalog includes 62 capsule models across 16 families, 32 original gifts and five free Copium Cartridge designs. The 49 name decorations and two earned awards are separate. Artwork changes preserve existing inventory IDs and acquisition rules.

[Watch nine updated gifts](gift-motion.webp) in a looping capture from the browser player. In VOIDLINE, open a gift and select Play for the full sequence or tap a gift in a profile showcase for a short gesture. Each plays once. Reduced motion keeps the poster still.

Workshop 03 revises 29 free gifts. Small Surprise lifts the lid and releases a star, the performer in Curtain Call takes a bow, and Doomer Bloom folds its petals around the skull before reopening. The capsule player also animates additional details on the five Midnight Tapes, four Pocket Terminals, four Egoist’s Volumes, Sight Glass, Last Excuse and Concrete Survivor. These extra movements use the existing edition files.

The five free-edition cartridges are directly claimable and giftable. Their IDs and issued copies stay separate from the six capsule-edition cartridges. The original Copium Cartridge also links to the five designs. Each design keeps the green original’s cigar-shaped pressure barrel and gauge. Its foil band, filling and ember give the excuse a different look. The original green cartridge now has a separate 2.68-second pressure cycle. Its valve turns, the plunger compresses the liquid, the needle swings and the outlet releases a mint-colored ring. They’ll Text Back puffs three typing dots, One More Game curls into a retry arrow, Next in Queue puffs a music note, It Was Lag releases broken signal arcs, and Still Early draws a rising chart in smoke. [Design sheet](collectible-proof/copium-cartridges.png) · [Motion study](collectible-proof/copium-cartridges.mp4)

The capsule edition adds a rain collector, spring return rod, listening horn, loose jumper or exposed opal to the five familiar cartridge designs. Last Excuse has two pressure chambers and a balance beam. The four Pocket Terminals use a disk drive, receipt roller, test probe or tape reel. Each Egoist’s Volume opens at its spine onto an illustrated leaf. The softcover shows handwritten marginalia, while the guarded leather, midnight vellum and opal editions move a clasp, ribbon and nacre lens. [Resting and moving poses with optical miniatures](collectible-proof/choice-v3-models.png)

## What ships

Each model has four fingerprinted assets. The optical miniature is drawn on a 24-unit stage for dense lists. The poster and silhouette are static. The inspection file adds detailed geometry and a finite timeline. Grid cells load posters as they approach the viewport. A deliberate preview loads one inspection file. If the file is missing or its identity fails validation, the player keeps the matching poster or displays an unavailable mark with the supplied model name. Each capsule model pairs its art with a specific backdrop and motif. The generated backdrop uses local SVG paint and works under the site's existing content security policy.

Every family has editable silhouettes, materials and named moving parts in `src/art`. In the Atelier 02 drawings, Chudjak’s shoulder gesture pulls at the stitches in his fabric. Original Chudjak wears a folded pocket, Helmet Chudjak wears a keeper and Silver Thread has a small satin feather. Each of the six Pepe keycaps has its own skirt treatment. Its contact leaf bends as the moving stem reaches the fixed socket. A Midnight Tape exposes a spring-loaded felt pad behind the head aperture. A Copium Reserve tank seats its pressure piston as the valve shuts.

The small LARP emblem has a slotted steel visor. Chudjak has square glasses and a flat mouth, while Stirner has a single wire lens and high collar. The two earned emblems use a pierced pen nib and a star held by folded ribbons. The inventory and public gallery use the same profile miniatures. [Enamel proofs at 16, 20 and 24 px](collectible-proof/profile-emblems.png)

The following studies show the first capsule edition. The older Last Tab Open, Chudjak Plush, Midnight Tape and Copium Reserve Tank retain their own distinct product IDs.

| Family | Models | Full-size objects | Sampled motion | Playback |
| --- | ---: | --- | --- | --- |
| Chudjak Plush | 6 | [Objects](collectible-proof/chudjak-plush-details.png) | [Poses](collectible-proof/chudjak-plush-poses.png) | [Clip](collectible-proof/chudjak-plush.mp4) |
| Pepe Keycap | 6 | [Objects](collectible-proof/pepe-keycap-details.png) | [Poses](collectible-proof/pepe-keycap-poses.png) | [Clip](collectible-proof/pepe-keycap.mp4) |
| Midnight Tape | 5 | [Objects](collectible-proof/midnight-tape-details.png) | [Poses](collectible-proof/midnight-tape-poses.png) | [Clip](collectible-proof/midnight-tape.mp4) |
| Copium Reserve | 4 | [Objects](collectible-proof/copium-reserve-details.png) | [Poses](collectible-proof/copium-reserve-poses.png) | [Clip](collectible-proof/copium-reserve.mp4) |

The proof folder also contains 16, 20 and 24 px miniature sheets against dark and light grounds, direct hero-family comparisons and JSON pose measurements. The following four sheets document Workshop 01. Each row compares the original and revised 64 px posters with five poses from that release. [Legacy 1](collectible-proof/legacy-curation-01.png) · [Legacy 2](collectible-proof/legacy-curation-02.png) · [Legacy 3](collectible-proof/legacy-curation-03.png) · [Legacy 4](collectible-proof/legacy-curation-04.png)

The Telegram research covers the relationship among model, backdrop and repeating symbol. Public gift studies and the original reference links live in the research record. Production models, materials and motion use VOIDLINE's own catalog. [Telegram gift model](https://core.telegram.org/constructor/starGiftAttributeModel) · [Backdrop](https://core.telegram.org/constructor/starGiftAttributeBackdrop) · [Pattern](https://core.telegram.org/constructor/starGiftAttributePattern) · [Prior reference studies](COLLECTIBLE-RESEARCH.md)

## Validation, provenance and history

The build compares the server catalog and the artwork registry by ID. Curated legacy materials, descriptions, alternative text, names and revisions must agree with the served account metadata. The 109 original layered scenes permit a restricted set of SVG primitives, locally resolved paint references and finite numeric tracks bound to named parts. The 41 active source-image compositions use a separate validator for their credited embedded raster and optical miniature. The public manifest carries asset kind, revision, rights, sources, variant sizes and full SHA-256 digests. Superseded raster credits on a Workshop model remain labeled as historical.

The player checks the same-origin URL, byte budget and full SHA-256 of the inspection file before importing its geometry. Source-image compositions also check the embedded raster digest. The player namespaces IDs per mount. Hidden tabs, offscreen stages, replaced or removed DOM, reduced motion and interrupted previews stop the active sequence. There is one foreground animation at a time. The client retains up to eight idle detail responses totaling at most 640 KiB. The still poster remains usable without motion.

Choice v1 pins all 48 original hero variant URLs and digests. Choice v2 pins the 36 expansion variants. Choice v3 adds the fourteen new models and records the Atelier 02 finishes separately. Choice v4 adds 27 models across nine families. The family source can render both the original and current revisions. The full art build checks every frozen entry. Future visual revisions retain prior immutable bytes under the published fingerprint. Where an authored source no longer recreates a pinned output, place those exact historical bytes in `src/art/historical-variants/` before cutting a revised release. Site 32's 128 gift variants and the earlier Studio fingerprints remain reachable. Compatibility routes for older clients preserve their expected image format. [Capsule transactions and snapshots](CAPSULES.md)

## Reproducing the checks

Run from the project directory with locked dependencies installed.

```sh
node scripts/build-art.mjs
node backend/art-assets-test.mjs
node tests/art-runtime-test.cjs
node tests/collectible-model-player-test.cjs
node tests/gift-stage-test.cjs
node tests/voidline-art-review-test.cjs
node tests/voidline-cassette-reveal-test.cjs
node scripts/review-collectible-models.mjs
node scripts/review-curated-gifts.mjs
node scripts/review-profile-emblems.mjs
node scripts/review-choice-three.mjs
node scripts/measure-collectible-delivery.mjs
```

For a motion movie, pass `--family <family-id> --video` to the family review script with ffmpeg installed. The optical sheets use actual compiled files and software rasterization. The runtime tests exercise shipped JavaScript in jsdom with real immutable source bytes, Web Crypto and controlled Web Animations API behavior. Device GPU performance and native browser playback need independent observation.

The previously measured baseline and comparison initial parser dependency sets have the same 11 JS/CSS requests, 412,457 bytes raw and 106,586 bytes at gzip level 6. Opening the collection brings its lazy JS/CSS group from nine requests and 56,452 compressed bytes to 13 requests and 79,113 compressed bytes in that release. The on-demand renderer was 44,269 compressed bytes. Per-model posters range from 846 to 4,452 compressed bytes and inspection assets including motion range from 1,068 to 5,023 compressed bytes. These local measurements exclude HTTP headers, HTML, account API traffic, decoding and paint. A warm replay of the most recent validated scene issued zero additional GETs in the player fixture. [Per-model transfer measurements](collectible-proof/payloads.json)
