'use client'

import { useMemo, useEffect, useCallback, useRef } from 'react'
import {
  Designer,
  DesignerToolsWidget,
  ViewToolsWidget,
  Workspace,
  OutlineTreeWidget,
  ResourceWidget,
  ComponentTreeWidget,
  SettingsPanel,
  ViewportPanel,
  OutlinePanel,
  ToolbarPanel,
  WorkspacePanel,
  StudioPanel,
  CompositePanel,
} from '@designable/react'
import { createDesigner } from '@designable/core'
import {
  transformToTreeNode,
  transformToSchema,
} from '@designable/formily-transformer'
import { SchemaSettingsWidget } from './settings/SchemaSettingsWidget'
import { SystemFieldWrapper } from './SystemFieldWrapper'
import {
  DEV_COMPONENTS,
  USER_COMPONENTS,
  REGISTERED_COMPONENTS,
} from '@/lib/designer/components'

interface FormDesignerProps {
  schema: Record<string, unknown>
  systemSchema: Record<string, unknown>
  version: number
  role: 'dev' | 'user'
  formId: string
  onSave?: (userSchema: Record<string, unknown>) => Promise<void>
}

export default function FormDesigner({
  schema,
  systemSchema,
  version,
  role,
  formId,
  onSave,
}: FormDesignerProps) {
  const isDev = role === 'dev'
  const engine = useMemo(() => createDesigner(), [])
  const isSaving = useRef(false)

  useEffect(() => {
    const tree = transformToTreeNode(schema)
    engine.setCurrentTree(tree)
  }, [schema, engine])

  useEffect(() => {
    if (isDev) return

    const BLOCKED_EVENTS = ['NODE_REMOVE', 'NODE_MOVE', 'NODE_DRAG_START']

    const unsubscribe = engine.subscribeTo('*', (event: unknown) => {
      const e = event as { type?: string; data?: { node?: unknown; target?: unknown }; preventDefault?: () => void }
      const node = e.data?.node ?? e.data?.target
      if (!node) return

      const nodeProps = (node as { props?: { 'x-designer-props'?: { __isSystem?: boolean } } })?.props
      const isSystem = nodeProps?.['x-designer-props']?.__isSystem

      if (isSystem && BLOCKED_EVENTS.includes(e.type ?? '')) {
        e.preventDefault?.()
      }
    })

    return unsubscribe
  }, [engine, isDev])

  const handleSave = useCallback(async () => {
    if (isSaving.current) return
    isSaving.current = true

    try {
      const tree = engine.getCurrentTree()
      const fullSchema = transformToSchema(tree)

      const userProperties: Record<string, unknown> = {}
      const sysProps = ((systemSchema as { properties?: Record<string, unknown> })?.properties) ?? {}

      if (fullSchema.schema?.properties) {
        for (const [key, value] of Object.entries(fullSchema.schema.properties)) {
          if (!sysProps[key]) {
            userProperties[key] = value
          }
        }
      }

      const userSchema = {
        type: 'object',
        properties: userProperties,
      }

      if (onSave) {
        await onSave(userSchema)
      } else {
        const res = await fetch(`/api/forms/${formId}/schema`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userSchema,
            version,
            systemSchema: isDev ? systemSchema : undefined,
          }),
        })

        if (res.status === 409) {
          const data = await res.json()
          alert(
            `Conflict: ${data.updatedBy} modified this form at ${data.updatedAt}. Please reload.`
          )
        }
      }
    } finally {
      isSaving.current = false
    }
  }, [engine, formId, version, systemSchema, isDev, onSave])

  return (
    <Designer engine={engine}>
      <StudioPanel>
        <CompositePanel>
          <CompositePanel.Item title="Components">
            <ResourceWidget
              title="Fields"
              sources={isDev ? DEV_COMPONENTS : USER_COMPONENTS}
            />
          </CompositePanel.Item>
          <CompositePanel.Item title="Outline">
            <OutlineTreeWidget />
          </CompositePanel.Item>
        </CompositePanel>

        <WorkspacePanel>
          <ToolbarPanel>
            <DesignerToolsWidget />
            <ViewToolsWidget />
            <button
              onClick={handleSave}
              style={{
                marginLeft: 8,
                padding: '4px 16px',
                background: '#1890ff',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
              }}
            >
              Save
            </button>
          </ToolbarPanel>

          <ViewportPanel>
            <ComponentTreeWidget
              components={REGISTERED_COMPONENTS}
              renderNode={(
                node: unknown,
                defaultRender: () => React.ReactNode
              ) => {
                const nodeProps = (node as { props?: { 'x-designer-props'?: { __isSystem?: boolean } } })?.props
                const isSystem = nodeProps?.['x-designer-props']?.__isSystem

                if (isSystem && !isDev) {
                  return (
                    <SystemFieldWrapper node={node}>
                      {defaultRender()}
                    </SystemFieldWrapper>
                  )
                }
                return defaultRender()
              }}
            />
          </ViewportPanel>
        </WorkspacePanel>

        <SettingsPanel title="Settings">
          <SchemaSettingsWidget role={role} />
        </SettingsPanel>
      </StudioPanel>
    </Designer>
  )
}
