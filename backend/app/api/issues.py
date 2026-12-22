
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.issue import Issue
from app.models.user import User

from app.schemas.issue import IssueCreate, IssueResponse

from app.services.issue_assignment import assign_department
from ml.predict_priority import predict_priority


router = APIRouter(
    prefix="/issues",
    tags=["Civic Issues"]
)


# CREATE A NEW CIVIC ISSUE
@router.post(
    "/",
    response_model=IssueResponse,
    status_code=status.HTTP_201_CREATED
)
def create_issue(
    issue_data: IssueCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only citizens can report civic issues
    if current_user.role != "citizen":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only citizens are authorized to report civic issues"
        )

    department_id = assign_department(
        issue_data.category,
        db
    )

    priority = predict_priority(
        issue_data.title,
        issue_data.description,
        issue_data.category
    )

    new_issue = Issue(
        title=issue_data.title,
        description=issue_data.description,
        category=issue_data.category,
        location=issue_data.location,
        latitude=issue_data.latitude,
        longitude=issue_data.longitude,
        reported_by=current_user.id,
        department_id=department_id,
        priority=priority
    )

    db.add(new_issue)
    db.commit()
    db.refresh(new_issue)

    return new_issue


# GET ALL ISSUES OR DEPARTMENT-ASSIGNED ISSUES
@router.get("/", response_model=list[IssueResponse])
def get_all_issues(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "admin":
        issues = db.query(Issue).order_by(
            Issue.created_at.desc()
        ).all()

    elif current_user.role == "department_staff":
        if current_user.department_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not assigned to any department"
            )

        issues = db.query(Issue).filter(
            Issue.department_id == current_user.department_id
        ).order_by(
            Issue.created_at.desc()
        ).all()

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view all issues"
        )

    return issues


# GET ISSUES REPORTED BY THE LOGGED-IN USER
@router.get("/my", response_model=list[IssueResponse])
def get_my_issues(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    issues = db.query(Issue).filter(
        Issue.reported_by == current_user.id
    ).order_by(
        Issue.created_at.desc()
    ).all()

    return issues


# GET A SINGLE ISSUE BY ID
@router.get("/{issue_id}", response_model=IssueResponse)
def get_issue_by_id(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    issue = db.query(Issue).filter(
        Issue.id == issue_id
    ).first()

    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )

    if current_user.role == "admin":
        return issue

    if current_user.role == "department_staff":
        if (
            current_user.department_id is None
            or issue.department_id != current_user.department_id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not authorized to view this issue"
            )

        return issue

    if issue.reported_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this issue"
        )

    return issue
