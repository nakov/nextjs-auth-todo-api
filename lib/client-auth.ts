export const authTokenKey = "todo-api-token";
export const authChangeEventName = "todo-api-auth-change";

function notifyAuthChange() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(authChangeEventName));
}

export function getStoredToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(authTokenKey);
}

export function setStoredToken(token: string) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(authTokenKey, token);
  notifyAuthChange();
}

export function clearStoredToken() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(authTokenKey);
  notifyAuthChange();
}
