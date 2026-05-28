// Robust JSON extraction from model output.
// The legacy regex (`/^```[\w]*\n?/`) only matched a newline after the language
// tag — it broke on ` ```json { ` where the model emits a space. This walks the
// string to find the first balanced JSON object, ignoring fences, prose, or
// whitespace around it.
export function extractJson(raw: string): unknown {
  const text = raw.trim()

  // Fast path: the whole thing parses.
  try {
    return JSON.parse(text)
  } catch {
    /* fall through */
  }

  const start = findFirst(text, ["{", "["])
  if (start === -1) {
    throw new Error("No JSON object/array found in model response")
  }

  const end = findMatchingClose(text, start)
  const candidate = text.slice(start, end + 1)
  return JSON.parse(candidate)
}

function findFirst(text: string, chars: string[]): number {
  for (let i = 0; i < text.length; i++) {
    if (chars.includes(text[i])) return i
  }
  return -1
}

function findMatchingClose(text: string, start: number): number {
  const open = text[start]
  const close = open === "{" ? "}" : "]"
  let depth = 0
  let inString = false
  let escape = false

  for (let i = start; i < text.length; i++) {
    const ch = text[i]

    if (escape) {
      escape = false
      continue
    }
    if (ch === "\\" && inString) {
      escape = true
      continue
    }
    if (ch === '"') {
      inString = !inString
      continue
    }
    if (inString) continue

    if (ch === open) depth++
    else if (ch === close) {
      depth--
      if (depth === 0) return i
    }
  }

  throw new Error("Unbalanced JSON in model response")
}
