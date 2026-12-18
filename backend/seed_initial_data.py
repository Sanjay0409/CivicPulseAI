
from getpass import getpass

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.department import Department
from app.models.user import User


DEPARTMENTS = [
    {
        "name": "Electricity and Street Lighting",
        "description": "Electricity and street lighting maintenance",
    },
    {
        "name": "Roads and Infrastructure",
        "description": "Road maintenance and public infrastructure",
    },
    {
        "name": "Water Supply and Drainage",
        "description": "Water supply and drainage maintenance",
    },
    {
    "name": "Sanitation and Waste Management",
    "description": "Garbage collection and sanitation maintenance",
    },
]

ADMIN_EMAIL = "civicpulse_login_test@example.com"
ADMIN_NAME = "CivicPulse Administrator"


def seed_data():
    db = SessionLocal()

    try:
        # Create departments if they don't exist
        for item in DEPARTMENTS:
            existing = db.query(Department).filter(
                Department.name == item["name"]
            ).first()

            if not existing:
                db.add(Department(**item))
                print("Created department:", item["name"])
            else:
                print("Department already exists:", item["name"])

        db.commit()

        # Check administrator account
        admin = db.query(User).filter(
            User.email == ADMIN_EMAIL
        ).first()

        if admin:
            if admin.role != "admin":
                raise ValueError(
                    "This email already belongs to a non-admin account."
                )

            print("Admin account already exists. Password unchanged.")

        else:
            password = getpass("Enter a new admin password: ")
            confirm = getpass("Confirm admin password: ")

            if len(password) < 8:
                raise ValueError("Password must be at least 8 characters.")

            if password != confirm:
                raise ValueError("Passwords do not match.")

            admin = User(
                name=ADMIN_NAME,
                email=ADMIN_EMAIL,
                hashed_password=hash_password(password),
                role="admin",
                is_active=True,
            )

            db.add(admin)
            db.commit()

            print("Administrator account created successfully!")

        print("\nINITIAL DATABASE SETUP COMPLETED!")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
