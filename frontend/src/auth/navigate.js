export const ROUTES = {
  home: '/',
  login: '/login',
  diagnostico: '/diagnostico',
}

export function currentPath() {
  return window.location.pathname
}

export function navigateTo(path) {
  if (currentPath() === path) return
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
