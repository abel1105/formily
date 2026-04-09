'use client'

import { observer } from '@formily/react'
import { useSelectedNode } from '@designable/react'
import { PolicyAwareField } from './PolicyAwareField'
import { TextSetter, BooleanSetter } from '@designable/react-settings-form'

interface SchemaSettingsWidgetProps {
  role: 'dev' | 'user'
}

export const SchemaSettingsWidget = observer(
  ({ role }: SchemaSettingsWidgetProps) => {
    const node = useSelectedNode()
    const isDev = role === 'dev'

    if (!node) {
      return (
        <div style={{ padding: 16, color: '#999' }}>Select a field</div>
      )
    }

    const isSystem = node.props?.['x-designer-props']?.__isSystem

    return (
      <div style={{ padding: 16 }}>
        {isSystem && !isDev && (
          <div
            style={{
              padding: '8px 12px',
              background: '#fff7e6',
              border: '1px solid #ffd591',
              borderRadius: 4,
              marginBottom: 12,
              fontSize: 12,
              color: '#874d00',
            }}
          >
            Some settings are locked for system fields.
          </div>
        )}

        <PolicyAwareField
          path="title"
          label="Title"
          isDev={isDev}
          node={node}
        >
          <TextSetter path="title" />
        </PolicyAwareField>

        <PolicyAwareField
          path="description"
          label="Description"
          isDev={isDev}
          node={node}
        >
          <TextSetter path="description" />
        </PolicyAwareField>

        <PolicyAwareField
          path="x-component-props.placeholder"
          label="Placeholder"
          isDev={isDev}
          node={node}
        >
          <TextSetter path="x-component-props.placeholder" />
        </PolicyAwareField>

        <PolicyAwareField
          path="required"
          label="Required"
          isDev={isDev}
          node={node}
        >
          <BooleanSetter path="required" />
        </PolicyAwareField>
      </div>
    )
  }
)
