---
"@dcl/content-validator": minor
---

Count the entity file itself toward the per-pointer size cap (ADR-51).

Only the referenced content files were counted, so an entity with large metadata could exceed its cap and still pass. The new rule applies to entities with a timestamp after `ADR_51_ENTITY_FILE_TIMESTAMP` (2027-02-01T00:00:00Z by default, overridable through the environment variable of the same name, which must match on every node). Earlier entities validate as before.
