export function normalizeWebsiteUrl(value: string) {
  const url = new URL(value)
  url.hash = ''
  return url.toString()
}

export function getWebsiteHostname(value: string) {
  return new URL(value).hostname.replace(/^www\./, '')
}

export function getWebsiteFaviconUrl(value: string) {
  const hostname = new URL(value).hostname
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`
}
