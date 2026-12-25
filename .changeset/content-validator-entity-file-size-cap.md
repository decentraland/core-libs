---
"@dcl/content-validator": minor
---

Count the entity file toward the per-pointer deployment size cap. `calculateDeploymentSize` previously summed only the referenced content files, so the entity file itself (its pointers and metadata) did not count against the ADR-51 per-pointer limit. The stricter accounting is gated behind `ADR_51_ENTITY_FILE_TIMESTAMP` (future default, env-overridable), so entities deployed before activation keep validating unchanged.
