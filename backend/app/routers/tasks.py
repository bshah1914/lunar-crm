from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskCreate, TaskResponse, TaskUpdate
from app.utils.audit import create_audit_log
from app.utils.auth import get_current_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get("/my/today", response_model=list[TaskResponse])
async def my_tasks_today(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get current user's tasks that are due today or overdue."""
    today = date.today()
    tasks = (
        db.query(Task)
        .filter(
            Task.assigned_to == current_user.id,
            Task.due_date <= today,
            Task.status.notin_(["completed", "cancelled"]),
        )
        .order_by(Task.due_date.asc(), Task.priority.desc())
        .all()
    )
    return tasks


@router.get("/", response_model=list[TaskResponse])
async def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    task_status: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = Query(None),
    assigned_to: Optional[int] = Query(None),
    due_date: Optional[date] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List tasks with optional filters."""
    query = db.query(Task)

    if task_status is not None:
        query = query.filter(Task.status == task_status)
    if priority is not None:
        query = query.filter(Task.priority == priority)
    if assigned_to is not None:
        query = query.filter(Task.assigned_to == assigned_to)
    if due_date is not None:
        query = query.filter(Task.due_date == due_date)

    tasks = query.order_by(Task.due_date.asc().nullslast(), Task.created_at.desc()).offset(skip).limit(limit).all()
    return tasks


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_in: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new task."""
    task = Task(**task_in.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="create",
        entity_type="task",
        entity_id=task.id,
        details={"title": task.title},
    )
    return task


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single task by ID."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    task_in: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing task."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    update_data = task_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(task, field, value)

    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)

    create_audit_log(
        db,
        user_id=current_user.id,
        action="update",
        entity_type="task",
        entity_id=task.id,
        details={"updated_fields": list(update_data.keys())},
    )
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a task."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    create_audit_log(
        db,
        user_id=current_user.id,
        action="delete",
        entity_type="task",
        entity_id=task.id,
        details={"title": task.title},
    )

    db.delete(task)
    db.commit()
    return None
