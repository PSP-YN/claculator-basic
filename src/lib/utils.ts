import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number, decimalPlaces: number = 10): string {
  if (Number.isNaN(num)) return "Error"
  if (!Number.isFinite(num)) return num > 0 ? "∞" : "-∞"
  
  // Check if it's essentially an integer
  if (Math.abs(num - Math.round(num)) < 1e-10) {
    return Math.round(num).toString()
  }
  
  // Format with specified decimal places
  const formatted = num.toFixed(decimalPlaces)
  // Remove trailing zeros
  return formatted.replace(/\.?0+$/, "")
}

export function formatDate(timestamp: number): string {
  return format(timestamp, "MMM d, yyyy h:mm a")
}

export function formatTimeAgo(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (seconds < 60) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  
  return format(timestamp, "MMM d")
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function factorial(n: number): number {
  if (n < 0) return NaN
  if (n === 0 || n === 1) return 1
  if (n > 170) return Infinity // JavaScript limit
  
  let result = 1
  for (let i = 2; i <= n; i++) {
    result *= i
  }
  return result
}

export function permutation(n: number, r: number): number {
  if (r > n) return 0
  return factorial(n) / factorial(n - r)
}

export function combination(n: number, r: number): number {
  if (r > n) return 0
  return factorial(n) / (factorial(r) * factorial(n - r))
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b !== 0) {
    const temp = b
    b = a % b
    a = temp
  }
  return a
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b)
}

export function isPrime(n: number): boolean {
  if (n < 2) return false
  if (n === 2) return true
  if (n % 2 === 0) return false
  
  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    if (n % i === 0) return false
  }
  return true
}

export function toBinary(n: number): string {
  if (n < 0) return "-" + Math.abs(n).toString(2)
  return n.toString(2)
}

export function toOctal(n: number): string {
  if (n < 0) return "-" + Math.abs(n).toString(8)
  return n.toString(8)
}

export function toHex(n: number): string {
  if (n < 0) return "-" + Math.abs(n).toString(16).toUpperCase()
  return n.toString(16).toUpperCase()
}

export function fromBinary(s: string): number {
  return parseInt(s.replace(/^-/, ""), 2) * (s.startsWith("-") ? -1 : 1)
}

export function fromOctal(s: string): number {
  return parseInt(s.replace(/^-/, ""), 8) * (s.startsWith("-") ? -1 : 1)
}

export function fromHex(s: string): number {
  return parseInt(s.replace(/^-/, ""), 16) * (s.startsWith("-") ? -1 : 1)
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength - 3) + "..."
}

export function downloadFile(content: string, filename: string, mimeType: string = "text/plain"): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// XSS Sanitization - remove HTML tags and script content
export function sanitizeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '');
}

// Validate file input for security
export function validateFileUpload(file: File, allowedTypes: string[] = [], maxSizeMB: number = 10): { valid: boolean; error?: string } {
  // Check file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return { valid: false, error: `File too large. Maximum size is ${maxSizeMB}MB` };
  }
  
  // Check file type if specified
  if (allowedTypes.length > 0) {
    const isAllowed = allowedTypes.some(type => {
      if (type.includes('*')) {
        return file.type.startsWith(type.replace('/*', ''));
      }
      return file.type === type;
    });
    if (!isAllowed) {
      return { valid: false, error: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` };
    }
  }
  
  // Check for dangerous extensions
  const dangerousExtensions = ['.exe', '.dll', '.bat', '.cmd', '.sh', '.php', '.jsp', '.asp'];
  const fileName = file.name.toLowerCase();
  if (dangerousExtensions.some(ext => fileName.endsWith(ext))) {
    return { valid: false, error: 'Dangerous file type not allowed' };
  }
  
  return { valid: true };
}

export function copyToClipboard(text: string): Promise<boolean> {
  // Sanitize text to prevent clipboard hijacking
  const sanitizedText = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(sanitizedText).then(() => true).catch(() => false)
  }
  
  // Fallback - create textarea safely
  const textArea = document.createElement("textarea")
  textArea.value = sanitizedText
  textArea.setAttribute("readonly", "")
  textArea.style.position = "absolute"
  textArea.style.left = "-9999px"
  textArea.style.opacity = "0"
  document.body.appendChild(textArea)
  
  try {
    textArea.select()
    textArea.setSelectionRange(0, sanitizedText.length)
    const successful = document.execCommand("copy")
    document.body.removeChild(textArea)
    return Promise.resolve(successful)
  } catch (err) {
    if (textArea.parentNode) {
      document.body.removeChild(textArea)
    }
    return Promise.resolve(false)
  }
}
