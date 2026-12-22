
def test_citizen_can_create_issue(client):
    from app.models.user import User
    from app.core.security import hash_password

    # Create a citizen account
    citizen = User(
        name="Issue Test Citizen",
        email="issuetest@example.com",
        hashed_password=hash_password("IssueTest@123"),
        role="citizen",
        is_active=True
    )

    client.post(
        "/auth/register",
        json={
            "name": "Issue Test Citizen",
            "email": "issuetest@example.com",
            "password": "IssueTest@123"
        }
    )

    # Login to obtain JWT
    login = client.post(
        "/auth/login",
        json={
            "email": "issuetest@example.com",
            "password": "IssueTest@123"
        }
    )

    token = login.json()["access_token"]

    # Create a civic complaint
    response = client.post(
        "/issues/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Large pothole near residential road",
            "description": "A large pothole is creating a safety risk for vehicles and pedestrians.",
            "category": "road_damage",
            "location": "Kondapur, Hyderabad",
            "latitude": 17.4615,
            "longitude": 78.3568
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Large pothole near residential road"
    assert data["category"] == "road_damage"
    assert data["status"] == "reported"
    assert data["reported_by"] > 0
    assert data["priority"] in ["critical", "high", "medium", "low"]

def test_admin_cannot_create_issue(client, db_session):
    from app.models.user import User
    from app.core.security import hash_password

    admin = User(
        name="Test Admin",
        email="testadmin@example.com",
        hashed_password=hash_password("AdminTest@123"),
        role="admin",
        is_active=True
    )

    db_session.add(admin)
    db_session.commit()

    login = client.post(
        "/auth/login",
        json={
            "email": "testadmin@example.com",
            "password": "AdminTest@123"
        }
    )

    token = login.json()["access_token"]

    response = client.post(
        "/issues/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Road damage near residential area",
            "description": "A damaged road is creating problems for nearby residents.",
            "category": "road_damage",
            "location": "Kondapur, Hyderabad"
        }
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Only citizens are authorized to report civic issues"

def test_department_staff_cannot_create_issue(client, db_session):
    from app.models.user import User
    from app.core.security import hash_password

    staff = User(
        name="Test Department Staff",
        email="stafftest@example.com",
        hashed_password=hash_password("StaffTest@123"),
        role="department_staff",
        is_active=True
    )

    db_session.add(staff)
    db_session.commit()

    login = client.post(
        "/auth/login",
        json={
            "email": "stafftest@example.com",
            "password": "StaffTest@123"
        }
    )

    token = login.json()["access_token"]

    response = client.post(
        "/issues/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Road damage near residential area",
            "description": "Testing whether department staff can create complaints.",
            "category": "road_damage",
            "location": "Kondapur, Hyderabad"
        }
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Only citizens are authorized to report civic issues"

def test_admin_cannot_create_issue(client, db_session):
    from app.models.user import User
    from app.core.security import hash_password

    admin = User(
        name="Test Administrator",
        email="admintest@example.com",
        hashed_password=hash_password("AdminTest@123"),
        role="admin",
        is_active=True
    )

    db_session.add(admin)
    db_session.commit()

    login = client.post(
        "/auth/login",
        json={
            "email": "admintest@example.com",
            "password": "AdminTest@123"
        }
    )

    token = login.json()["access_token"]

    response = client.post(
        "/issues/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Road damage near residential area",
            "description": "Testing whether administrators can create complaints.",
            "category": "road_damage",
            "location": "Kondapur, Hyderabad"
        }
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Only citizens are authorized to report civic issues"

def test_invalid_issue_data_returns_422(client):
    from app.models.user import User
    from app.core.security import hash_password

    client.post(
        "/auth/register",
        json={
            "name": "Validation Citizen",
            "email": "validation@example.com",
            "password": "Validation@123"
        }
    )

    login = client.post(
        "/auth/login",
        json={
            "email": "validation@example.com",
            "password": "Validation@123"
        }
    )

    token = login.json()["access_token"]

    response = client.post(
        "/issues/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Bad",
            "description": "This description is long enough for validation.",
            "category": "road_damage",
            "location": "Kondapur, Hyderabad"
        }
    )

    assert response.status_code == 422