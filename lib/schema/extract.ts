import { cloneDeep } from 'lodash'

type Schema = Record<string, unknown>

export function extractUserSchema(
  fullSchema: Schema,
  systemSchema: Schema
): Schema {
  const userProperties: Schema = {}
  const sysProps = (systemSchema.properties as Schema) ?? {}

  if (fullSchema.properties) {
    for (const [key, value] of Object.entries(fullSchema.properties)) {
      if (!sysProps[key]) {
        userProperties[key] = cloneDeep(value)
      }
    }
  }

  return {
    type: 'object',
    properties: userProperties,
  }
}

export function extractChangedUserFields(
  fullSchema: Schema,
  systemSchema: Schema
): Schema {
  const userProperties: Schema = {}
  const sysProps = (systemSchema.properties as Schema) ?? {}

  if (fullSchema.properties) {
    for (const [key, value] of Object.entries(fullSchema.properties)) {
      if (!sysProps[key]) {
        userProperties[key] = cloneDeep(value)
      } else {
        const userOverrides = extractFieldOverrides(
          value as Schema,
          sysProps[key] as Schema
        )
        if (Object.keys(userOverrides).length > 0) {
          userProperties[key] = userOverrides
        }
      }
    }
  }

  return {
    type: 'object',
    properties: userProperties,
  }
}

function extractFieldOverrides(
  userField: Schema,
  systemField: Schema
): Schema {
  const overrides: Schema = {}

  const userProps = (userField['x-component-props'] as Schema) ?? {}
  const sysProps = (systemField['x-component-props'] as Schema) ?? {}

  for (const key of Object.keys(userProps)) {
    if (userProps[key] !== sysProps[key]) {
      overrides['x-component-props'] = overrides['x-component-props'] ?? {}
      ;(overrides['x-component-props'] as Schema)[key] = userProps[key]
    }
  }

  if (userField.title !== systemField.title) {
    overrides.title = userField.title
  }

  if (userField.description !== systemField.description) {
    overrides.description = userField.description
  }

  return overrides
}
