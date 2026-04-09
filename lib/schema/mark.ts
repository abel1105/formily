import { cloneDeep } from 'lodash'

type Schema = Record<string, unknown>

export function markSystemFields(
  mergedSchema: Schema,
  systemSchema: Schema
): Schema {
  if (!mergedSchema.properties && !systemSchema.properties) return mergedSchema

  const result = cloneDeep(mergedSchema)
  const sysProps = (systemSchema.properties as Schema) ?? {}

  if (result.properties) {
    for (const key of Object.keys(result.properties)) {
      const isSystem = !!sysProps[key]

      const existingDesignerProps = (
        result.properties[key] as Schema
      )?.['x-designer-props'] as Schema | undefined

      result.properties[key] = {
        ...result.properties[key],
        'x-designer-props': {
          ...existingDesignerProps,
          __isSystem: isSystem,
        },
      }
    }
  }

  return result
}

export function hasSystemMarker(node: Schema): boolean {
  const designerProps = node['x-designer-props'] as Schema | undefined
  return designerProps?.__isSystem === true
}

export function getSystemFieldPaths(systemSchema: Schema): string[] {
  if (!systemSchema.properties) return []
  return Object.keys(systemSchema.properties)
}
