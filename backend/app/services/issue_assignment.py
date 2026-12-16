
from sqlalchemy.orm import Session

from app.models.department import Department


# Map issue categories to department names
CATEGORY_DEPARTMENT_MAP = {
    "road_damage": "Roads and Infrastructure",
    "garbage": "Sanitation and Waste Management",
    "water_leakage": "Water Supply and Drainage",
    "streetlight": "Electricity and Street Lighting",
    "drainage": "Water Supply and Drainage",
    "other": "Roads and Infrastructure",
}


def assign_department(category: str, db: Session):
    department_name = CATEGORY_DEPARTMENT_MAP.get(
        category.strip().lower()
    )

    if not department_name:
        return None

    department = db.query(Department).filter(
        Department.name == department_name,
        Department.is_active.is_(True)
    ).first()

    if department is None:
        return None

    return department.id
