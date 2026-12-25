import type { Wearable } from '@dcl/schemas'
import { EntityType, WearableCategory } from '@dcl/schemas'
import { entityParameters, skinMaxSizeInMb } from './ADR51'
import { ADR_45_TIMESTAMP, ADR_51_ENTITY_FILE_TIMESTAMP, LEGACY_CONTENT_MIGRATION_TIMESTAMP } from './timestamps'
import { OK, validationFailed } from '../types'
import { calculateDeploymentSize } from '.'
import type {
  ContentValidatorComponents,
  DeploymentToValidate,
  ExternalCalls,
  ValidateFn,
  ValidationResponse
} from '../types'

/**
 * The byte size of the entity file itself (the JSON holding the pointers and all metadata), which is
 * stored and uploaded under the entity's own hash (entity.id). Prefers the uploaded bytes (the entity
 * file is in `files` on the deploy and sync paths, even when sync passes no content files) and falls
 * back to the stored size for an already-persisted entity. Returns undefined if neither is available, so the caller fails the
 * deployment rather than silently undercount — matching how calculateDeploymentSize treats a content
 * file whose size it cannot resolve.
 */
async function fetchEntityFileSize(
  deployment: DeploymentToValidate,
  externalCalls: ExternalCalls
): Promise<number | undefined> {
  const uploaded = deployment.files.get(deployment.entity.id)
  if (uploaded) return uploaded.byteLength
  return externalCalls.fetchContentFileSize(deployment.entity.id)
}

/** Validate that the full request size is within limits
 *
 * ADR 45: After given TIMESTAMP will also include previous deployments in the validation
 * @public
 */
export function createSizeValidateFn(components: ContentValidatorComponents): ValidateFn {
  return async function validateFn(deployment: DeploymentToValidate): Promise<ValidationResponse> {
    const { entity } = deployment
    if (entity.timestamp <= LEGACY_CONTENT_MIGRATION_TIMESTAMP) return OK

    let maxSizeInMB = entityParameters[entity.type]?.maxSizeInMB
    let errors: string[] = []
    if (!maxSizeInMB) {
      return validationFailed(`Type ${entity.type} is not supported yet`)
    }

    if (entity.type === EntityType.WEARABLE) {
      const wearable = entity.metadata as Wearable
      if (wearable.data?.category === WearableCategory.SKIN) {
        maxSizeInMB = skinMaxSizeInMb
      }
    }

    const maxSizeInBytes = maxSizeInMB * 1024 * 1024
    let totalSize = 0
    if (entity.timestamp > ADR_45_TIMESTAMP) {
      const result = await calculateDeploymentSize(deployment, components.externalCalls)
      if (typeof result === 'string') return validationFailed(result)
      totalSize = result

      // ADR-51: from ADR_51_ENTITY_FILE_TIMESTAMP on, also count the entity file itself.
      // calculateDeploymentSize sums only the referenced content files, so the entity file — the
      // pointers plus all metadata, never a content file and unbounded by the metadata schemas —
      // contributed zero bytes and let an entity many times over its cap pass this check. Entities
      // deployed before the timestamp keep validating under the old rule, so nothing already deployed
      // (or syncing in from before activation) is newly rejected.
      if (entity.timestamp > ADR_51_ENTITY_FILE_TIMESTAMP) {
        const entityFileSize = await fetchEntityFileSize(deployment, components.externalCalls)
        if (entityFileSize === undefined) {
          return validationFailed(`Couldn't fetch the entity file with hash: ${entity.id}`)
        }
        totalSize += entityFileSize
      }
    } else {
      totalSize = Array.from(deployment.files.values()).reduce((acc, file) => acc + file.byteLength, 0)
    }
    const sizePerPointer = totalSize / entity.pointers.length
    if (sizePerPointer > maxSizeInBytes) {
      errors = [
        `The deployment is too big. The maximum allowed size per pointer is ${maxSizeInMB} MB for ${
          entity.type
        }. You can upload up to ${entity.pointers.length * maxSizeInBytes} bytes but you tried to upload ${totalSize}.`
      ]
    }
    return errors.length > 0 ? validationFailed(...errors) : OK
  }
}
