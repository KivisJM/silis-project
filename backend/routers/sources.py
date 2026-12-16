from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Research, Source
from backend.schemas import SourceCreate, SourceOut, SourceUpdate

router = APIRouter(prefix="/api/sources", tags=["Источники"])


@router.get("", response_model=list[SourceOut])
def list_sources(research_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Source)
    if research_id is not None: query = query.filter(Source.research_id == research_id)
    return query.order_by(Source.id.desc()).all()


@router.post("", response_model=SourceOut, status_code=status.HTTP_201_CREATED)
def create_source(data: SourceCreate, db: Session = Depends(get_db)):
    if data.research_id is not None and not db.get(Research, data.research_id):
        raise HTTPException(404, "Исследование не найдено")
    item = Source(**data.model_dump(mode="json"))
    db.add(item); db.commit(); db.refresh(item)
    return item


@router.patch("/{source_id}", response_model=SourceOut)
def update_source(source_id: int, data: SourceUpdate, db: Session = Depends(get_db)):
    item = db.get(Source, source_id)
    if not item: raise HTTPException(404, "Источник не найден")
    for key, value in data.model_dump(exclude_unset=True).items(): setattr(item, key, value)
    db.commit(); db.refresh(item)
    return item


@router.delete("/{source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_source(source_id: int, db: Session = Depends(get_db)):
    item = db.get(Source, source_id)
    if not item: raise HTTPException(404, "Источник не найден")
    db.delete(item); db.commit()
