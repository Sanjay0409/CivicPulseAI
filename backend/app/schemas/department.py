from pydantic import BaseModel, EmailStr
from pydantic import BaseModel
from typing import Optional


# Schema for creating a department
class DepartmentCreate(BaseModel):
    name: str
    description: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None


# Schema for returning department details
class DepartmentResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True

# Schema for creating department staff
class DepartmentStaffCreate(BaseModel):
    name: str
    email: EmailStr
    password: str