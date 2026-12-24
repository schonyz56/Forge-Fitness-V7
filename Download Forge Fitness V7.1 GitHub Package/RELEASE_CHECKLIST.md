# V7.1 integration release checklist

This is an integration release candidate, not the final original V7.1 engine port.

| Area | Evidence | Status |
|---|---|---|
| Original Forge features | Core, strength, timer and acceptance smoke suites | Automated pass |
| Workout construction unchanged | V7.1 observer regression suite | Automated pass |
| Contextual review and suggested alternatives | V7.1 contextual suite | Automated pass |
| Shared athlete profiles | Existing profile passed to contextual assessor | Optional limits editable in Profiles; automated regression only |
| Strength / recovery coordination | Original strength and recent stress logic retained | Existing functionality; no new predictive integration |
| History | Original completed-WOD storage retained | No new V7.1 calibration from history |
| Accept/decline repair UI | Preview / apply / decline controls added | Browser workflow not fully verified |
| Responsive browser | Prior Stage 2 Chromium smoke only | Full device acceptance outstanding |
| Offline | V7.1 scripts and model added to service-worker precache | Not verified on physical device |
| GitHub | Root-level static files, no build step | Deployable for testing; not published |

## Before replacing an existing GitHub deployment
1. Back up current repo and app data (Settings/backup export).
2. Test a separate GitHub Pages branch or repo, including hard refresh and offline reload.
3. Verify profiles, strength set completion, partner/group sessions, timers, history, backup restore, and generated workouts on mobile and desktop.
4. Do not label the original experimental V7.1 constructor integrated until its exact source is recovered and regression-tested.

## RC3 verification
- Chromium 320/390/1280 px: generate, contextual display, reload, no JavaScript page errors or horizontal overflow: PASS.
- Offline reload, physical device, preview/apply/decline and GitHub live deployment: NOT VERIFIED.
