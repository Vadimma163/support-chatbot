const authSection = document.getElementById("auth-section");
const chatSection = document.getElementById("chat-section");
const authError = document.getElementById("auth-error");
const chatError = document.getElementById("chat-error");
const messagesBox = document.getElementById("messages");
const typingBox = document.getElementById("typing");
const userName = document.getElementById("user-name");
const authSubmit = document.getElementById("auth-submit");

export const authForm = document.getElementById("auth-form");
export const usernameInput = document.getElementById("username");
export const passwordInput = document.getElementById("password");
export const tabs = document.querySelectorAll(".tab");
export const chatForm = document.getElementById("chat-form");
export const messageInput = document.getElementById("message-input");
export const sendBtn = document.getElementById("send-btn");
export const clearBtn = document.getElementById("clear-btn");
export const logoutBtn = document.getElementById("logout-btn");

export function showAuth() {
  chatSection.classList.add("hidden");
  authSection.classList.remove("hidden");
}

export function showChat(username) {
  authSection.classList.add("hidden");
  chatSection.classList.remove("hidden");
  userName.textContent = username;
}

export function setAuthMode(mode) {
  tabs.forEach((tab) => {
    tab.classList.toggle("tab--active", tab.dataset.mode === mode);
  });
  authSubmit.textContent = mode === "login" ? "Войти" : "Зарегистрироваться";
  passwordInput.autocomplete = mode === "login" ? "current-password" : "new-password";
  clearAuthError();
}

export function setAuthBusy(busy) {
  authSubmit.disabled = busy;
}

export function showAuthError(text) {
  authError.textContent = text;
  authError.classList.remove("hidden");
}

export function clearAuthError() {
  authError.textContent = "";
  authError.classList.add("hidden");
}

export function showChatError(text) {
  chatError.textContent = text;
  chatError.classList.remove("hidden");
}

export function clearChatError() {
  chatError.textContent = "";
  chatError.classList.add("hidden");
}

function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export function addMessage(message) {
  const item = document.createElement("article");
  item.className = `message message--${message.sender}`;

  const text = document.createElement("p");
  text.textContent = message.text;

  const time = document.createElement("span");
  time.className = "message__time";
  time.textContent = formatTime(message.created_at);

  item.append(text, time);
  messagesBox.append(item);
  scrollToBottom();
}

export function renderMessages(messages) {
  messagesBox.innerHTML = "";
  messages.forEach(addMessage);
}

export function removeLastMessage() {
  if (messagesBox.lastElementChild) {
    messagesBox.lastElementChild.remove();
  }
}

function scrollToBottom() {
  messagesBox.scrollTop = messagesBox.scrollHeight;
}

// индикатор "бот печатает" и блокировка ввода
export function setWaiting(waiting) {
  typingBox.classList.toggle("hidden", !waiting);
  messageInput.disabled = waiting;
  sendBtn.disabled = waiting;
  clearBtn.disabled = waiting;

  if (waiting) {
    scrollToBottom();
  } else {
    messageInput.focus();
  }
}
