from app.core.security import hash_password
from app.schemas.department import DepartmentStaffCreate
from app.schemas.user import UserResponse
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.department import Department
from app.models.user import User
from app.schemas.department import DepartmentCreate, DepartmentResponse

router = APIRouter(
    prefix="/departments",
    tags=["Departments"]
)


# CREATE A DEPARTMENT
@router.post(
    "/",
    response_model=DepartmentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_department(
    department_data: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only administrators can create departments
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can create departments"
        )

    existing_department = db.query(Department).filter(
        Department.name == department_data.name
    ).first()

    if existing_department:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Department already exists"
        )

    new_department = Department(
        name=department_data.name,
        description=department_data.description,
        contact_email=department_data.contact_email,
        contact_phone=department_data.contact_phone,
        is_active=True
    )

    db.add(new_department)
    db.commit()
    db.refresh(new_department)

    return new_department


# GET ALL ACTIVE DEPARTMENTS
@router.get("/", response_model=list[DepartmentResponse])
def get_departments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    departments = db.query(Department).filter(
        Department.is_active == True
    ).order_by(Department.name).all()

    return departments


# GET A DEPARTMENT BY ID
@router.get("/{department_id}", response_model=DepartmentResponse)
def get_department_by_id(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    department = db.query(Department).filter(
        Department.id == department_id,
        Department.is_active == True
    ).first()

    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found"
        )

    return department


# CREATE DEPARTMENT STAFF (ADMIN ONLY)
@router.post(
    "/{department_id}/staff",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_department_staff(
    department_id: int,
    staff_data: DepartmentStaffCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only administrators can create department staff
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can create department staff"
        )

    # Check whether the department exists and is active
    department = db.query(Department).filter(
        Department.id == department_id,
        Department.is_active == True
    ).first()

    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active department not found"
        )

    # Prevent duplicate email addresses
    existing_user = db.query(User).filter(
        User.email == staff_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    # Create the department staff account
    new_staff = User(
        name=staff_data.name,
        email=staff_data.email,
        hashed_password=hash_password(staff_data.password),
        role="department_staff",
        department_id=department_id,
        is_active=True
    )

    db.add(new_staff)
    db.commit()
    db.refresh(new_staff)

    return new_staff
