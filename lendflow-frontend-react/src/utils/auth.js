export const AUTH_CHANGED_EVENT = 'lendflow-auth-changed';

export function isAuthenticated() {
  return localStorage.getItem('token') !== null && localStorage.getItem('isLoggedIn') === 'true';
}

export function persistAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('isLoggedIn', 'true');
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.setItem('isLoggedIn', 'false');
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}');
  } catch {
    return {};
  }
}
