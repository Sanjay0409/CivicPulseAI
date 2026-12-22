
def test_citizen_registration(client):
    response = client.post(
        "/auth/register",
        json={
            "name": "Test Citizen",
            "email": "testcitizen@example.com",
            "password": "TestCitizen@123"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Test Citizen"
    assert data["email"] == "testcitizen@example.com"
    assert data["role"] == "citizen"
    assert "hashed_password" not in data

def test_duplicate_email_registration(client):
    user_data = {
        "name": "Test Citizen",
        "email": "duplicate@example.com",
        "password": "TestCitizen@123"
    }

    # Register the user once
    first_response = client.post(
        "/auth/register",
        json=user_data
    )

    assert first_response.status_code == 201

    # Try registering with the same email again
    second_response = client.post(
        "/auth/register",
        json=user_data
    )

    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Email already registered"

def test_successful_login(client):
    user_data = {
        "name": "Login Test Citizen",
        "email": "login@example.com",
        "password": "LoginTest@123"
    }

    # Register a user first
    registration = client.post(
        "/auth/register",
        json=user_data
    )

    assert registration.status_code == 201

    # Login using the registered credentials
    response = client.post(
        "/auth/login",
        json={
            "email": user_data["email"],
            "password": user_data["password"]
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Login successful"
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["email"] == user_data["email"]
    assert data["user"]["role"] == "citizen"

def test_login_with_wrong_password(client):
    # Create a test account
    client.post(
        "/auth/register",
        json={
            "name": "Wrong Password Test",
            "email": "wrongpass@example.com",
            "password": "CorrectPass@123"
        }
    )

    # Attempt login with an incorrect password
    response = client.post(
        "/auth/login",
        json={
            "email": "wrongpass@example.com",
            "password": "IncorrectPass@123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"

def test_inactive_user_cannot_login(client, db_session):
    from app.core.security import hash_password
    from app.models.user import User

    inactive_user = User(
        name="Inactive Citizen",
        email="inactive@example.com",
        hashed_password=hash_password("InactiveUser@123"),
        role="citizen",
        is_active=False
    )

    db_session.add(inactive_user)
    db_session.commit()

    response = client.post(
        "/auth/login",
        json={
            "email": "inactive@example.com",
            "password": "InactiveUser@123"
        }
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Your account is inactive"

def test_authenticated_user_can_view_profile(client):
    user_data = {
        "name": "Profile Test Citizen",
        "email": "profile@example.com",
        "password": "ProfileTest@123"
    }

    # Register
    client.post("/auth/register", json=user_data)

    # Login
    login_response = client.post(
        "/auth/login",
        json={
            "email": user_data["email"],
            "password": user_data["password"]
        }
    )

    token = login_response.json()["access_token"]

    # Access profile using JWT
    response = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 200
    assert response.json()["email"] == user_data["email"]
    assert response.json()["role"] == "citizen"
    assert response.json()["name"] == user_data["name"]

def test_profile_access_without_token(client):
    response = client.get("/auth/me")

    assert response.status_code == 401
