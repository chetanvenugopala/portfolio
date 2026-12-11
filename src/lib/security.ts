const SAFE_HTTP_PROTOCOLS = new Set(["https:", "http:"])
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']+$/

export const SAFE_EXTERNAL_REL = "noopener noreferrer"

type SanitizeHrefOptions = {
  allowRelative?: boolean
  allowMailto?: boolean
  allowTel?: boolean
}

/**
 * Validates URLs before rendering them in anchor, object, or iframe attributes
 * to prevent javascript:, data:, or vbscript: URI injection.
 */
export function sanitizeHref(
  rawUrl: string | null | undefined,
  options: SanitizeHrefOptions = {},
): string | undefined {
  if (!rawUrl) return undefined
  const trimmed = rawUrl.trim()
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return undefined

  if (options.allowRelative) {
    const isSingleSlashPath = trimmed.startsWith("/") && !trimmed.startsWith("//")
    const isDotRelative = trimmed.startsWith("./") || trimmed.startsWith("../")
    if (isSingleSlashPath || isDotRelative) return trimmed
  }

  try {
    const parsed = new URL(trimmed, "https://example.invalid")
    const protocol = parsed.protocol.toLowerCase()

    // Reject implicit relative URLs unless explicitly opted in above
    if (parsed.origin === "https://example.invalid" && !/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
      return undefined
    }

    if (SAFE_HTTP_PROTOCOLS.has(protocol)) return trimmed
    if (options.allowMailto && protocol === "mailto:") return trimmed
    if (options.allowTel && protocol === "tel:") return trimmed
  } catch {
    return undefined
  }

  return undefined
}

/** Validates an email address before constructing mailto: or webmail links. */
export function sanitizeEmail(rawEmail: string | null | undefined): string {
  if (!rawEmail) return ""
  const trimmed = rawEmail.trim()
  return EMAIL_PATTERN.test(trimmed) ? trimmed : ""
}

/** Escapes XML/SVG metacharacters before interpolating text into generated SVG data URIs. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Sanitizes plain-text form input by stripping control characters and enforcing a length cap. */
export function sanitizeInputText(value: FormDataEntryValue | null, maxLength: number): string {
  if (typeof value !== "string") return ""
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength)
}
