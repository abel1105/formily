export function resolveExpression(
  expression: string | undefined,
  t: (key: string) => string
): string {
  if (!expression) return ''

  const match = expression.match(/\{\{\s*t\(["'](.+?)["']\)\s*\}\}/)
  if (match) {
    try {
      return t(match[1])
    } catch {
      return expression
    }
  }

  return expression
}

export function extractI18nKeys(schema: Record<string, unknown>): string[] {
  const keys: string[] = []

  function traverse(obj: unknown): void {
    if (typeof obj !== 'string') return

    const matches = obj.matchAll(/\{\{\s*t\(["'](.+?)["']\)\s*\}\}/g)
    for (const match of matches) {
      keys.push(match[1])
    }
  }

  function walk(obj: unknown): void {
    if (typeof obj === 'string') {
      traverse(obj)
    } else if (Array.isArray(obj)) {
      obj.forEach(walk)
    } else if (obj && typeof obj === 'object') {
      Object.values(obj).forEach(walk)
    }
  }

  walk(schema)
  return [...new Set(keys)]
}

export function hasExpression(value: unknown): boolean {
  if (typeof value !== 'string') return false
  return /\{\{.*\}\}/.test(value)
}

export function interpolateExpression(
  template: string,
  context: Record<string, unknown>
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
    return context[key] !== undefined ? String(context[key]) : `{{${key}}}`
  })
}
