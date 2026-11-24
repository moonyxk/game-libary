export function trackGameClick(gameId: string) {
  if (!import.meta.client) return

  const endpoint = `/api/games/${gameId}/click`
  if (navigator.sendBeacon(endpoint)) return

  void $fetch(endpoint, {
    method: 'POST',
    keepalive: true,
  }).catch((error) => {
    console.error('The game click could not be tracked.', error)
  })
}
