const TOKEN_KEY = "boxing_token";
const SESSION_KEY = "boxing_session_id";
const USERNAME_KEY = "boxing_username";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getSessionId() {
  const value = localStorage.getItem(SESSION_KEY);
  return value ? Number(value) : null;
}

export function setSessionId(id) {
  localStorage.setItem(SESSION_KEY, String(id));
}

export function removeSessionId() {
  localStorage.removeItem(SESSION_KEY);
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY);
}

export function setUsername(name) {
  localStorage.setItem(USERNAME_KEY, name);
}
