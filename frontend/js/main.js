import {
  registerUser, loginUser, createSession, sendMessage, getHistory,
} from "./api.js";
import {
  getToken, setToken, removeToken,
  getSessionId, setSessionId, removeSessionId,
  getUsername, setUsername,
} from "./storage.js";
import * as ui from "./ui.js";

const BOT_DELAY = 1200;
const WELCOME_TEXT =
  "Привет! Я помощник клуба «Железный хук» 🥊\nМогу рассказать про абонементы, расписание, тренировки и пробное занятие.";

let authMode = "login";
let sessionId = null;
let isWaiting = false;

function getWelcomeMessage() {
  return { sender: "bot", text: WELCOME_TEXT, created_at: new Date().toISOString() };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// валидация форм
function validateAuth(username, password) {
  if (username.length < 3) {
    return "Логин должен быть не короче 3 символов";
  }
  if (!/^\w+$/u.test(username)) {
    return "Логин может содержать только буквы, цифры и _";
  }
  if (password.length < 6) {
    return "Пароль должен быть не короче 6 символов";
  }
  return null;
}

function validateMessage(text) {
  if (!text) {
    return "Введите сообщение перед отправкой";
  }
  if (text.length > 500) {
    return "Сообщение не должно быть длиннее 500 символов";
  }
  return null;
}

// обработка ошибок
function handleError(error) {
  if (error.status === 401) {
    logout("Сессия истекла, войдите снова");
    return;
  }
  ui.showChatError(error.message);
}

function logout(notice) {
  removeToken();
  sessionId = null;
  ui.renderMessages([]);
  ui.showAuth();
  if (notice) {
    ui.showAuthError(notice);
  }
}

async function openChat() {
  ui.showChat(getUsername());
  ui.clearChatError();
  ui.renderMessages([getWelcomeMessage()]);
  sessionId = null;

  try {
    let history = [];
    const savedId = getSessionId();

    // пробуем продолжить прошлый диалог
    if (savedId) {
      try {
        const data = await getHistory(savedId);
        sessionId = savedId;
        history = data.messages;
      } catch (error) {
        if (error.status === 401) {
          throw error;
        }
      }
    }

    if (!sessionId) {
      const session = await createSession();
      sessionId = session.id;
      setSessionId(sessionId);
    }

    ui.renderMessages([getWelcomeMessage(), ...history]);
  } catch (error) {
    handleError(error);
  }
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  ui.clearAuthError();

  const username = ui.usernameInput.value.trim();
  const password = ui.passwordInput.value;

  const error = validateAuth(username, password);
  if (error) {
    ui.showAuthError(error);
    return;
  }

  ui.setAuthBusy(true);
  try {
    if (authMode === "register") {
      await registerUser(username, password);
    }
    const data = await loginUser(username, password);
    setToken(data.access_token);

    // если зашёл другой пользователь, старую сессию не берём
    if (getUsername() !== username) {
      removeSessionId();
    }
    setUsername(username);

    ui.passwordInput.value = "";
    await openChat();
  } catch (error) {
    ui.showAuthError(error.message);
  } finally {
    ui.setAuthBusy(false);
  }
}

// отправка сообщения - кнопка и Enter вызывают submit формы
async function handleSend(event) {
  event.preventDefault();
  if (isWaiting) {
    return;
  }
  ui.clearChatError();

  const text = ui.messageInput.value.trim();
  const error = validateMessage(text);
  if (error) {
    ui.showChatError(error);
    return;
  }

  ui.addMessage({ sender: "user", text, created_at: new Date().toISOString() });
  ui.messageInput.value = "";

  isWaiting = true;
  ui.setWaiting(true);

  try {
    if (!sessionId) {
      const session = await createSession();
      sessionId = session.id;
      setSessionId(sessionId);
    }

    // задержка, чтобы индикатор печати был виден
    const [data] = await Promise.all([sendMessage(sessionId, text), delay(BOT_DELAY)]);
    ui.addMessage(data.bot_message);
  } catch (error) {
    ui.removeLastMessage();
    ui.messageInput.value = text;
    handleError(error);
  } finally {
    isWaiting = false;
    ui.setWaiting(false);
  }
}

// очистка чата: начинаем новую сессию
async function handleClear() {
  if (isWaiting) {
    return;
  }
  ui.clearChatError();

  try {
    const session = await createSession();
    sessionId = session.id;
    setSessionId(sessionId);
    ui.renderMessages([getWelcomeMessage()]);
  } catch (error) {
    handleError(error);
  }
}

ui.tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    authMode = tab.dataset.mode;
    ui.setAuthMode(authMode);
  });
});

ui.authForm.addEventListener("submit", handleAuthSubmit);
ui.chatForm.addEventListener("submit", handleSend);
ui.clearBtn.addEventListener("click", handleClear);
ui.logoutBtn.addEventListener("click", () => logout());

if (getToken()) {
  openChat();
} else {
  ui.showAuth();
}
