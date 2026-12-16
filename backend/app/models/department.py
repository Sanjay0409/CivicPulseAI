
from sqlalchemy import Column, Integer, String, Boolean
from app.core.database import Base


class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(255), nullable=True)
    contact_email = Column(String(150), nullable=True)
    contact_phone = Column(String(15), nullable=True)
    is_active = Column(Boolean, default=True)
