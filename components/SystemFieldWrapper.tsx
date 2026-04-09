'use client'

import React from 'react'

interface SystemFieldWrapperProps {
  node: unknown
  children: React.ReactNode
}

export function SystemFieldWrapper({
  node,
  children,
}: SystemFieldWrapperProps) {
  const nodeProps = (node as { props?: Record<string, unknown> })?.props ?? {}
  const fieldName = nodeProps.name as string | undefined

  return (
    <div style={{ position: 'relative' }}>
      {children}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          cursor: 'not-allowed',
          zIndex: 10,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 4,
          right: 4,
          background: 'rgba(0,0,0,0.55)',
          color: '#fff',
          fontSize: 11,
          padding: '2px 6px',
          borderRadius: 4,
          pointerEvents: 'none',
          zIndex: 20,
        }}
      >
        {fieldName ? `🔒 ${fieldName}` : '🔒 System field'}
      </div>
    </div>
  )
}
