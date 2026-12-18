import { getToken } from "./storage.js";

const API_URL = "http://localhost:8000";
const TIMEOUT = 10000;

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  let response;
  try {
    response = await fetch(API_URL + path, { ...options, headers, signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("Сервер слишком долго отвечает, попробуйте ещё раз", 0);
    }
    throw new ApiError("Не удалось связаться с сервером. Проверьте, что бэкенд запущен", 0);
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const message = typeof data?.detail === "string" ? data.detail : `Ошибка сервера (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return data;
}

export async function registerUser(username, password) {
  return await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function loginUser(username, password) {
  return await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function createSession() {
  return await request("/chat/session", { method: "POST" });
}

export async function sendMessage(sessionId, text) {
  return await request("/chat/message", {
    method: "POST",
    body: JSON.stringify({ session_id: sessionId, text }),
  });
}

export async function getHistory(sessionId) {
  return await request(`/chat/history/${sessionId}`);
}
