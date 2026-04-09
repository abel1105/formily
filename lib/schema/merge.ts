import { get, set, cloneDeep } from 'lodash'
import { SCHEMA_FIELD_POLICIES, MergeStrategy } from './policy'

type Schema = Record<string, unknown>
type Context = 'production' | 'editor'

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
}

export function deepMerge(
  userSchema: Schema,
  systemSchema: Schema,
  context: Context = 'production'
): Schema {
  if (!userSchema) return cloneDeep(systemSchema)
  if (!systemSchema) return cloneDeep(userSchema)

  const result: Schema = cloneDeep(userSchema)

  for (const key of Object.keys(systemSchema)) {
    const sysVal = systemSchema[key]
    const userVal = userSchema[key]

    if (key === 'properties') {
      result[key] = mergeProperties(
        (userVal as Schema) ?? {},
        (sysVal as Schema) ?? {},
        context
      )
    } else if (isPlainObject(sysVal) && isPlainObject(userVal)) {
      result[key] = deepMerge(userVal as Schema, sysVal as Schema, context)
    } else {
      result[key] = sysVal
    }
  }

  return result
}

function mergeProperties(
  userProps: Schema,
  systemProps: Schema,
  context: Context
): Schema {
  const result: Schema = {}

  for (const key of Object.keys(userProps)) {
    if (!systemProps[key]) {
      result[key] = cloneDeep(userProps[key])
    }
  }

  for (const key of Object.keys(systemProps)) {
    if (userProps[key]) {
      result[key] = mergeFieldByPolicy(
        userProps[key] as Schema,
        systemProps[key] as Schema,
        context
      )
    } else {
      result[key] = cloneDeep(systemProps[key])
    }
  }

  return result
}

export function mergeFieldByPolicy(
  userField: Schema,
  systemField: Schema,
  context: Context
): Schema {
  const result: Schema = cloneDeep(userField)

  for (const [path, policy] of Object.entries(SCHEMA_FIELD_POLICIES)) {
    const sysVal = get(systemField, path)
    const userVal = get(userField, path)

    if (sysVal === undefined) continue

    switch (policy.mergeStrategy) {
      case 'system-wins':
        set(result, path, sysVal)
        break

      case 'user-wins':
        set(result, path, userVal !== undefined ? userVal : sysVal)
        break

      case 'user-display-only':
        if (context === 'production') {
          set(result, path, sysVal)
        } else {
          set(result, path, userVal !== undefined ? userVal : sysVal)
          set(result, `x-designer-props.__system_${path}`, sysVal)
        }
        break
    }
  }

  return result
}

export function applyMergeStrategy(
  userVal: unknown,
  systemVal: unknown,
  strategy: MergeStrategy,
  context: Context
): unknown {
  switch (strategy) {
    case 'system-wins':
      return systemVal

    case 'user-wins':
      return userVal !== undefined ? userVal : systemVal

    case 'user-display-only':
      return context === 'production' ? systemVal : userVal

    default:
      return systemVal
  }
}
