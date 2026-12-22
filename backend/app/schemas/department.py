
from pydantic import BaseModel, EmailStr, Field
from typing import Optional


# Schema for creating a department
class DepartmentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=500)
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = Field(default=None, max_length=20)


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
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)

# Schema for resetting department staff password
class DepartmentStaffPasswordReset(BaseModel):
    new_password: str = Field(min_length=12, max_length=128)