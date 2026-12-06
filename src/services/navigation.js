// Back buttons: go to the page the person really came from.
// Only when there is no earlier page inside the app (for example a page opened in a new tab
// or a link someone sent) do we go to a fixed page instead.
export function canGoBack(historyState) {
  const state = historyState !== undefined ? historyState : (typeof window !== 'undefined' ? window.history.state : null)
  return !!(state && state.back)
}

export function goBackOr(router, fallback, historyState) {
  if (canGoBack(historyState)) {
    router.back()
    return 'back'
  }
  router.push(fallback)
  return 'fallback'
}
