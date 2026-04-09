import useSWR from 'swr'
import { useCallback, useRef } from 'react'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface FormSchemaData {
  schema: Record<string, unknown>
  systemSchema: Record<string, unknown>
  version: number
  role: 'dev' | 'user'
  updatedBy?: string
  updatedAt?: string
  name?: string
  error?: string
}

export function useFormSchema(formId: string) {
  const { data, error, isLoading, mutate } = useSWR<FormSchemaData>(
    `/api/forms/${formId}/schema/edit`,
    fetcher
  )

  return {
    data,
    isLoading,
    isError: !!error || !!data?.error,
    mutate,
  }
}

export function useSaveFormSchema(formId: string) {
  const isSaving = useRef(false)

  const save = useCallback(
    async (
      userSchema: Record<string, unknown>,
      version: number
    ): Promise<{ success: boolean; newVersion?: number; conflict?: { updatedBy: string; updatedAt: string } }> => {
      if (isSaving.current) {
        return { success: false }
      }
      isSaving.current = true

      try {
        const res = await fetch(`/api/forms/${formId}/schema`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userSchema, version }),
        })

        if (res.status === 409) {
          const data = await res.json()
          return {
            success: false,
            conflict: {
              updatedBy: data.updatedBy ?? 'Unknown',
              updatedAt: data.updatedAt ?? new Date().toISOString(),
            },
          }
        }

        if (!res.ok) {
          return { success: false }
        }

        const data = await res.json()
        return { success: true, newVersion: data.version }
      } finally {
        isSaving.current = false
      }
    },
    [formId]
  )

  return { save, isSaving: isSaving.current }
}
