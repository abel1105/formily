import { useCallback, useRef } from 'react'

interface UseSaveSchemaOptions {
  formId: string
  systemSchema: Record<string, unknown>
  onConflict: (info: { updatedBy: string; updatedAt: string }) => void
  onSuccess: (newVersion: number) => void
  onError?: (error: Error) => void
}

export function useSaveSchema(
  engine: unknown,
  version: number,
  options: UseSaveSchemaOptions
) {
  const isSaving = useRef(false)

  const save = useCallback(
    async (userSchema: Record<string, unknown>) => {
      if (isSaving.current) return
      isSaving.current = true

      try {
        const res = await fetch(`/api/forms/${options.formId}/schema`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userSchema,
            version,
          }),
        })

        if (res.status === 409) {
          const data = await res.json()
          options.onConflict({
            updatedBy: data.updatedBy ?? 'Unknown',
            updatedAt: data.updatedAt ?? new Date().toISOString(),
          })
          return
        }

        if (!res.ok) {
          throw new Error('Failed to save schema')
        }

        const data = await res.json()
        options.onSuccess(data.version)
      } catch (error) {
        options.onError?.(error as Error)
      } finally {
        isSaving.current = false
      }
    },
    [engine, version, options]
  )

  return { save, isSaving: isSaving.current }
}
