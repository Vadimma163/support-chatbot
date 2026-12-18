def test_register_and_login(client):
    response = client.post("/auth/register", json={"username": "ivan", "password": "123456"})
    assert response.status_code == 201
    assert response.json()["username"] == "ivan"
    assert "password" not in response.json()

    response = client.post("/auth/login", json={"username": "ivan", "password": "123456"})
    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]


def test_register_duplicate(client):
    data = {"username": "ivan", "password": "123456"}
    client.post("/auth/register", json=data)

    response = client.post("/auth/register", json=data)

    assert response.status_code == 409


def test_login_wrong_password(client):
    client.post("/auth/register", json={"username": "ivan", "password": "123456"})

    response = client.post("/auth/login", json={"username": "ivan", "password": "wrong-pass"})

    assert response.status_code == 401


def test_register_short_password(client):
    response = client.post("/auth/register", json={"username": "ivan", "password": "123"})

    assert response.status_code == 422
