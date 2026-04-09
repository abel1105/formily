export type MergeStrategy = 'system-wins' | 'user-wins' | 'user-display-only'

export type FieldPolicy = {
  userEditable: boolean
  mergeStrategy: MergeStrategy
}

export const SCHEMA_FIELD_POLICIES: Record<string, FieldPolicy> = {
  title: { userEditable: true, mergeStrategy: 'user-display-only' },
  description: { userEditable: true, mergeStrategy: 'user-display-only' },
  'x-component-props.placeholder': {
    userEditable: true,
    mergeStrategy: 'user-wins',
  },
  'x-component-props.className': {
    userEditable: true,
    mergeStrategy: 'user-wins',
  },
  'x-component-props.style': {
    userEditable: true,
    mergeStrategy: 'user-wins',
  },
  'x-component-props.disabled': {
    userEditable: true,
    mergeStrategy: 'user-wins',
  },
  'x-component-props.maxLength': {
    userEditable: true,
    mergeStrategy: 'user-wins',
  },
  'x-component-props.allowClear': {
    userEditable: true,
    mergeStrategy: 'user-wins',
  },
  'x-validator': { userEditable: false, mergeStrategy: 'system-wins' },
  'x-reactions': { userEditable: false, mergeStrategy: 'system-wins' },
  required: { userEditable: false, mergeStrategy: 'system-wins' },
  'x-component': { userEditable: false, mergeStrategy: 'system-wins' },
  type: { userEditable: false, mergeStrategy: 'system-wins' },
  name: { userEditable: false, mergeStrategy: 'system-wins' },
  'x-display': { userEditable: false, mergeStrategy: 'system-wins' },
  'x-pattern': { userEditable: false, mergeStrategy: 'system-wins' },
  'x-decorator': { userEditable: false, mergeStrategy: 'system-wins' },
  'x-decorator-props': { userEditable: false, mergeStrategy: 'system-wins' },
}

export function getFieldPolicy(path: string): FieldPolicy | undefined {
  return SCHEMA_FIELD_POLICIES[path]
}
