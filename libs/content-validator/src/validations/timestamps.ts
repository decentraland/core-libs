function parseTimestamp(envVar: string | undefined, defaultValue: number): number {
  if (!envVar) return defaultValue
  const parsed = parseInt(envVar)
  return isNaN(parsed) ? defaultValue : parsed
}

/**
 * 1652191200000 = 2022-05-10T14:00:00Z
 * @public
 */
export const ADR_45_TIMESTAMP = parseTimestamp(process.env.ADR_45_TIMESTAMP, 1652191200000)

/**
 * 1658275200000 = 2022-07-20T00:00:00Z
 * @public
 */
export const ADR_75_TIMESTAMP = parseTimestamp(process.env.ADR_75_TIMESTAMP, 1658275200000)

/**
 * 1662987600000 = 2022-09-12T13:00:00Z
 * @public
 */
export const ADR_74_TIMESTAMP = parseTimestamp(process.env.ADR_74_TIMESTAMP, 1662987600000)

/**
 * 1674576000000 = 2023-01-24T15:00:00Z
 * @public
 */
export const ADR_158_TIMESTAMP = parseTimestamp(process.env.ADR_158_TIMESTAMP, 1674576000000)

/**
 * 1673967600000 = 2023-01-17T15:00:00Z
 * @public
 */
export const ADR_173_TIMESTAMP = parseTimestamp(process.env.ADR_173_TIMESTAMP, 1673967600000)

/**
 * 1686571200000 = 2023-06-12T12:00:00Z
 * @public
 */
export const ADR_232_TIMESTAMP = parseTimestamp(process.env.ADR_232_TIMESTAMP, 1686571200000)

/**
 * 1684497600000 = 2023-05-19T12:00:00Z
 * @public
 */
export const ADR_236_TIMESTAMP = parseTimestamp(process.env.ADR_236_TIMESTAMP, 1684497600000)

/**
 * 1710428400000 = 2024-03-14T15:00:00Z
 * @public
 */
export const ADR_244_TIMESTAMP = parseTimestamp(process.env.ADR_244_TIMESTAMP, 1710428400000)

const THREE_MONTHS_IN_MS = 3 * 30 * 24 * 60 * 60 * 1000

/**
 * 1762743600000 = 2025-11-10T00:00:00Z
 * @public
 */
export const ADR_290_OPTIONAL_TIMESTAMP = parseTimestamp(process.env.ADR_290_TIMESTAMP, 1762743600000)

export const ADR_290_REJECTED_TIMESTAMP = parseTimestamp(
  process.env.ADR_290_REJECTED_TIMESTAMP,
  ADR_290_OPTIONAL_TIMESTAMP + THREE_MONTHS_IN_MS
)

/**
 * Profile avatar identity fields must match the entity pointer from this timestamp on.
 * Profiles deployed before it keep validating.
 * 1786579200000 = 2026-08-13T00:00:00Z
 * @public
 */
export const PROFILE_IDENTITY_TIMESTAMP = parseTimestamp(process.env.PROFILE_IDENTITY_TIMESTAMP, 1786579200000)

/**
 * ADR-51: the entity file itself (pointers + metadata) counts toward the per-pointer size cap from
 * this timestamp on. Entities deployed before it keep validating under the old rule, where only the
 * referenced content files were counted and the entity file was free — which let metadata (never a
 * content file, and unbounded by the schemas) bypass the cap. Defaults to a future date so the new
 * rule can be rolled out without rejecting anything already deployed; override via env to change it.
 * The value must be the same on every node, and every node must run a version with this rule by then:
 * otherwise some accept an over-cap entity that others reject on sync, and they serve different content.
 * 1801440000000 = 2027-02-01T00:00:00Z
 * @public
 */
export const ADR_51_ENTITY_FILE_TIMESTAMP = parseTimestamp(process.env.ADR_51_ENTITY_FILE_TIMESTAMP, 1801440000000)

/**
 * DCL Launch Day
 * @public
 */
export const LEGACY_CONTENT_MIGRATION_TIMESTAMP = 1582167600000
