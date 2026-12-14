# VOIDLINE reliability checks

14 December 2026

The public site and the GitHub branch are separate release lines. This pass applied fixes to each in place. It added no database migrations and made no changes to live accounts, stored attachments, gift ownership or capsule odds.

## What the checks cover

| Area | Evidence |
| --- | --- |
| Account access | The packaged client registered disposable accounts through an isolated verification mailbox, signed out, signed back in and linked an email to a legacy account. Separate tests cover password reset, expired links, invitations, verification codes and session revocation. |
| Friends and DMs | One account found another by handle and sent a request. The other accepted. Both reopened the same DM. Checks cover multiline text, reactions, private bookmarks, replies, edits, a file upload with byte-for-byte download, deletion markers and history order. |
| Communities | The UI created a community and sent a Standard message. Database tests cover membership, role restrictions, moderation, audit search, invite use limits and access to history. |
| Recovery and media | Tests exercise interrupted requests, duplicate sends, delayed updates, switching conversations, offline drafts and attachment permissions. Microphone tests use simulated devices. |
| Profiles and gifts | Tests cover editing, image validation, conflict handling, redeeming a capsule through a lost response, showcasing the award, transfer review and acceptance. Each transfer left one copy and one receipt. Replay granted nothing. All 99 gallery designs were exercised. The site includes 27 preview-only designs alongside 72 account-catalog gifts. |
| Notifications and installation | Tests cover permission timing, subscription ownership, single-device tests, message links, icons and the manifest. The public Android and Windows files matched published checksums. The release source ZIP passed an integrity check. |
| Backup and encryption | Controlled tests check backup integrity, restore failures, Matrix enrollment and recovery, and call state changes. No production restore or live call was attempted. |

## How to reproduce

Use the repository's supported Node version with dependencies installed. The workspace checks use the compiled Worker, local D1 and R2, IndexedDB, a simulated browser document and a controlled mail transport. Each run starts from fresh data.

```sh
npm run build
node scripts/check-build.mjs
npm run check:restore
npm run test:server
npm run test:client
node scripts/verify-web-workspace.mjs --messaging --pairs 2
node scripts/verify-web-workspace.mjs --legacy-email-code --collectibles --missing-art
node scripts/verify-web-workspace.mjs --collector-edition --collectible-transfer --lost-opening-response
node scripts/verify-web-workspace.mjs --collector-edition --collectible-transfer --expanded --lost-opening-response --reduced-motion
```

The site build has 58 server suites, 55 client suites and 992 packaged assets. The GitHub build has 60 server suites, 61 client suites and 1,176 packaged assets. The two builds share many tests.

## What remains unverified

- The managed browser preview timed out. Visual layout, touch, software keyboards, accessibility on real assistive devices and installation still need physical-browser checks.
- The public configuration enables email and disables Google sign-in and Matrix. No message went to a real inbox. Live encrypted chats and calls need configured services, two verified devices and a reachable relay. Group calls and screen sharing are unavailable in this release.
- Real browser push, unattended queue processing and hosted backups require separate operational checks. No live alerts were sent, operator privileges changed or backup secrets provisioned.

See [operational setup](OPERATIONS.md), [push delivery](PUSH-NOTIFICATIONS.md) and [encryption setup](ENCRYPTED-SETUP.md) for service requirements.
