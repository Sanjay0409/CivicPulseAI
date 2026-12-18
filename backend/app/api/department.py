
from app.core.security import hash_password
from app.schemas.department import DepartmentStaffCreate
from app.schemas.user import UserResponse, UserUpdate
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


# GET ALL DEPARTMENT STAFF (ADMIN ONLY)
# Keep this route before /{department_id}
@router.get("/staff", response_model=list[UserResponse])
def get_all_department_staff(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can view department staff"
        )

    staff_members = db.query(User).filter(
        User.role == "department_staff"
    ).order_by(User.name).all()

    return staff_members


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
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can create department staff"
        )

    department = db.query(Department).filter(
        Department.id == department_id,
        Department.is_active == True
    ).first()

    if not department:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active department not found"
        )

    existing_user = db.query(User).filter(
        User.email == staff_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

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


# UPDATE DEPARTMENT STAFF (ADMIN ONLY)
@router.patch("/staff/{staff_id}", response_model=UserResponse)
def update_department_staff(
    staff_id: int,
    staff_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can update department staff"
        )

    staff_member = db.query(User).filter(
        User.id == staff_id,
        User.role == "department_staff"
    ).first()

    if not staff_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department staff not found"
        )

    update_data = staff_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No update data provided"
        )

    if "name" in update_data:
        new_name = update_data["name"].strip()

        if not new_name:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Name cannot be empty"
            )

        staff_member.name = new_name

    if "email" in update_data:
        existing_user = db.query(User).filter(
            User.email == update_data["email"],
            User.id != staff_id
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered"
            )

        staff_member.email = update_data["email"]

    db.commit()
    db.refresh(staff_member)

    return staff_member


# RESET DEPARTMENT STAFF PASSWORD (ADMIN ONLY)
@router.patch("/staff/{staff_id}/password")
def reset_department_staff_password(
    staff_id: int,
    password_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can reset staff passwords"
        )

    staff_member = db.query(User).filter(
        User.id == staff_id,
        User.role == "department_staff"
    ).first()

    if not staff_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department staff not found"
        )

    new_password = password_data.get("new_password", "")

    if not isinstance(new_password, str) or len(new_password) < 12:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must contain at least 12 characters"
        )

    staff_member.hashed_password = hash_password(new_password)

    db.commit()

    return {
        "message": "Department staff password reset successfully"
    }


# ACTIVATE / DEACTIVATE DEPARTMENT STAFF (ADMIN ONLY)
@router.patch("/staff/{staff_id}/status", response_model=UserResponse)
def update_department_staff_status(
    staff_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can change staff status"
        )

    staff_member = db.query(User).filter(
        User.id == staff_id,
        User.role == "department_staff"
    ).first()

    if not staff_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department staff not found"
        )

    staff_member.is_active = not staff_member.is_active

    db.commit()
    db.refresh(staff_member)

    return staff_member
