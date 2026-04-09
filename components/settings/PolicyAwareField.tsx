'use client'

import React from 'react'
import { SCHEMA_FIELD_POLICIES, getFieldPolicy } from '@/lib/schema/policy'
import { resolveExpression } from '@/lib/schema/expression'

interface PolicyAwareFieldProps {
  path: string
  label: string
  isDev: boolean
  node: {
    props?: {
      title?: string
      description?: string
      'x-component-props'?: Record<string, unknown>
      'x-designer-props'?: Record<string, unknown>
    }
  }
  children: React.ReactNode
}

function SettingField({
  label,
  disabled,
  tooltip,
  children,
}: {
  label: string
  disabled?: boolean
  tooltip?: string
  children: React.ReactNode
}) {
  return (
    <div style={{ marginBottom: 12, opacity: disabled ? 0.5 : 1 }}>
      <label
        title={tooltip}
        style={{ display: 'block', fontSize: 12, marginBottom: 4 }}
      >
        {label}
        {tooltip && (
          <span style={{ marginLeft: 4, cursor: 'help' }}>ⓘ</span>
        )}
      </label>
      <div style={{ pointerEvents: disabled ? 'none' : 'auto' }}>
        {children}
      </div>
    </div>
  )
}

export function PolicyAwareField({
  path,
  label,
  isDev,
  node,
  children,
}: PolicyAwareFieldProps) {
  const isSystem = node?.props?.['x-designer-props']?.__isSystem
  const policy = getFieldPolicy(path)

  if (isDev) {
    return <SettingField label={label}>{children}</SettingField>
  }

  if (!policy || !isSystem) {
    return <SettingField label={label}>{children}</SettingField>
  }

  if (!policy.userEditable) {
    return (
      <SettingField label={label} disabled tooltip="Managed by system">
        {children}
      </SettingField>
    )
  }

  if (policy.mergeStrategy === 'user-display-only') {
    const rawExpression =
      node?.props?.['x-designer-props']?.[`__system_${path}`]
    const resolvedValue = resolveExpression(
      rawExpression as string | undefined,
      (key: string) => key
    )

    return (
      <SettingField label={label}>
        {children}
        <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
          Production will use: &quot;{resolvedValue}&quot;
        </div>
      </SettingField>
    )
  }

  return <SettingField label={label}>{children}</SettingField>
}
