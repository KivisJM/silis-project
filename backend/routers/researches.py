from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Research
from backend.schemas import ResearchCreate, ResearchOut, ResearchUpdate

router = APIRouter(prefix="/api/researches", tags=["Исследования"])


@router.get("", response_model=list[ResearchOut])
def list_researches(db: Session = Depends(get_db)):
    return db.query(Research).order_by(Research.updated_at.desc()).all()


@router.post("", response_model=ResearchOut, status_code=status.HTTP_201_CREATED)
def create_research(data: ResearchCreate, db: Session = Depends(get_db)):
    item = Research(**data.model_dump())
    db.add(item); db.commit(); db.refresh(item)
    return item


@router.get("/{research_id}", response_model=ResearchOut)
def get_research(research_id: int, db: Session = Depends(get_db)):
    item = db.get(Research, research_id)
    if not item: raise HTTPException(404, "Исследование не найдено")
    return item


@router.patch("/{research_id}", response_model=ResearchOut)
def update_research(research_id: int, data: ResearchUpdate, db: Session = Depends(get_db)):
    item = db.get(Research, research_id)
    if not item: raise HTTPException(404, "Исследование не найдено")
    for key, value in data.model_dump(exclude_unset=True).items(): setattr(item, key, value)
    db.commit(); db.refresh(item)
    return item


@router.delete("/{research_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_research(research_id: int, db: Session = Depends(get_db)):
    item = db.get(Research, research_id)
    if not item: raise HTTPException(404, "Исследование не найдено")
    db.delete(item); db.commit()
