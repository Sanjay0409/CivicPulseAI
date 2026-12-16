
from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.issue import Issue
from app.models.user import User
from app.models.status_history import StatusHistory

from app.schemas.status_history import (
    StatusUpdate,
    StatusHistoryResponse
)


router = APIRouter(
    prefix="/issues",
    tags=["Issue Status Management"]
)


# Allowed status transitions
STATUS_TRANSITIONS = {
    "reported": ["assigned"],
    "assigned": ["in_progress"],
    "in_progress": ["resolved"],
    "resolved": ["closed"],
    "closed": []
}


# ADMIN ANALYTICS: AVERAGE RESOLUTION TIME
@router.get("/analytics/resolution-time")
def get_average_resolution_time(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only administrators can access analytics
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can access analytics"
        )

    # Get all first resolution timestamps for issues
    resolved_records = (
        db.query(
            Issue.created_at,
            StatusHistory.changed_at
        )
        .join(
            StatusHistory,
            StatusHistory.issue_id == Issue.id
        )
        .filter(
            StatusHistory.new_status == "resolved"
        )
        .order_by(StatusHistory.changed_at.asc())
        .all()
    )

    durations = []
    processed_issue_ids = set()

    for record in resolved_records:
        created_at = record.created_at
        resolved_at = record.changed_at

        if not created_at or not resolved_at:
            continue

        # Avoid counting an issue more than once
        # if it has multiple resolved history records
        # (normally prevented by the status workflow).
        if created_at.tzinfo is None:
            created_at = created_at.replace(
                tzinfo=timezone.utc
            )

        if resolved_at.tzinfo is None:
            resolved_at = resolved_at.replace(
                tzinfo=timezone.utc
            )

        duration_hours = (
            resolved_at - created_at
        ).total_seconds() / 3600

        if duration_hours >= 0:
            durations.append(duration_hours)

    average_hours = (
        sum(durations) / len(durations)
        if durations else None
    )

    return {
        "resolved_complaints": len(durations),
        "average_resolution_hours": (
            round(average_hours, 2)
            if average_hours is not None
            else None
        )
    }


# UPDATE ISSUE STATUS
@router.patch(
    "/{issue_id}/status",
    status_code=status.HTTP_200_OK
)
def update_issue_status(
    issue_id: int,
    status_data: StatusUpdate,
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

    # Check permissions
    if current_user.role == "department_staff":
        if (
            current_user.department_id is None
            or issue.department_id != current_user.department_id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot update issues outside your department"
            )

    elif current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update issue statuses"
        )

    old_status = issue.status
    new_status = status_data.new_status.strip().lower()

    # Department staff can only progress assigned issues
    if current_user.role == "department_staff":
        if new_status not in ["in_progress", "resolved"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Department staff can only mark assigned issues as in_progress or resolved"
            )

    # Validate status transition
    allowed_statuses = STATUS_TRANSITIONS.get(old_status, [])

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot change status from {old_status} to {new_status}"
        )

    # An issue must have a department before assignment
    if new_status == "assigned" and issue.department_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot assign an issue without a department"
        )

    try:
        issue.status = new_status

        history = StatusHistory(
            issue_id=issue.id,
            old_status=old_status,
            new_status=new_status,
            changed_by=current_user.id,
            remarks=status_data.remarks
        )

        db.add(history)
        db.commit()
        db.refresh(issue)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update issue status"
        )

    return {
        "message": "Issue status updated successfully",
        "issue_id": issue.id,
        "old_status": old_status,
        "new_status": issue.status
    }


# GET ISSUE STATUS HISTORY
@router.get(
    "/{issue_id}/history",
    response_model=list[StatusHistoryResponse]
)
def get_issue_status_history(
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

    # Admins can view all issue histories
    if current_user.role == "admin":
        pass

    # Department staff can view their department's histories
    elif current_user.role == "department_staff":
        if (
            current_user.department_id is None
            or issue.department_id != current_user.department_id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot view this issue's history"
            )

    # Citizens can view only their own histories
    elif issue.reported_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot view this issue's history"
        )

    history = db.query(StatusHistory).filter(
        StatusHistory.issue_id == issue_id
    ).order_by(
        StatusHistory.changed_at.asc()
    ).all()

    return history
