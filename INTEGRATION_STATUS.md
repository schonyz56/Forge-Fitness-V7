# Forge V7.1 recovered-source integration checkpoint

## Completed
- Recovered original V7.1 browser modules from user-uploaded systems integration checkpoint: `original-v71/engine.js`, `coach.js`, `profile.js` and 178-movement model.
- The original modules are included without retuning their workout-generation algorithms.
- Original V7.1 coaching `assess()` is connected to the full Forge generated workout via a shape/profile adapter and displayed in Today.
- Original V7.1 constructor is included and callable as `ForgeV71` but NOT substituted for the existing full Forge generator, following the user's explicit instruction to freeze generation.
- Existing Forge profiles, strength progression, plate calculations, history, partner/group and timers remain in the full app.
- Both full Forge and recovered original V7.1 tests pass.

## Limitations
- This is a non-destructive source integration, not an engine replacement. No claim that original V7.1 constructor drives the Generate WOD button.
- Original V7.1 profile storage is preserved as source, but full Forge's profile schema remains authoritative. The adapter maps current capability and prescription limits into the original coach.
- Workout quality and fatigue/time predictions are not independently validated.
- GitHub Pages live deployment and physical-device/offline acceptance are outstanding.
