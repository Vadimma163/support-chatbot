from tests.conftest import get_headers


def test_create_session(client, headers):
    response = client.post("/chat/session", headers=headers)

    assert response.status_code == 201
    assert response.json()["id"] > 0


def test_send_message_saves_both_messages(client, headers, session_id):
    response = client.post(
        "/chat/message",
        json={"session_id": session_id, "text": "Сколько стоит абонемент?"},
        headers=headers,
    )

    assert response.status_code == 200
    data = response.json()
    assert data["user_message"]["sender"] == "user"
    assert data["bot_message"]["sender"] == "bot"
    assert "3 200" in data["bot_message"]["text"]

    history = client.get(f"/chat/history/{session_id}", headers=headers).json()
    assert len(history["messages"]) == 2
    assert history["messages"][0]["text"] == "Сколько стоит абонемент?"
    assert history["messages"][1]["sender"] == "bot"


def test_get_history(client, headers, session_id):
    client.post("/chat/message", json={"session_id": session_id, "text": "Привет"}, headers=headers)
    client.post("/chat/message", json={"session_id": session_id, "text": "Какое расписание?"}, headers=headers)

    response = client.get(f"/chat/history/{session_id}", headers=headers)

    assert response.status_code == 200
    assert response.json()["session_id"] == session_id
    assert len(response.json()["messages"]) == 4


def test_default_answer(client, headers, session_id):
    response = client.post(
        "/chat/message",
        json={"session_id": session_id, "text": "абракадабра"},
        headers=headers,
    )

    assert "Не совсем понял" in response.json()["bot_message"]["text"]


def test_empty_message(client, headers, session_id):
    response = client.post(
        "/chat/message",
        json={"session_id": session_id, "text": "   "},
        headers=headers,
    )

    assert response.status_code == 422


def test_session_not_found(client, headers):
    response = client.get("/chat/history/999", headers=headers)

    assert response.status_code == 404


def test_invalid_session_id(client, headers):
    response = client.get("/chat/history/abc", headers=headers)

    assert response.status_code == 422


def test_history_without_token(client, session_id):
    response = client.get(f"/chat/history/{session_id}")

    assert response.status_code == 401


def test_foreign_session(client, session_id):
    other_headers = get_headers(client, "other_user")

    response = client.get(f"/chat/history/{session_id}", headers=other_headers)

    assert response.status_code == 403
