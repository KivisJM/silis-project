from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class ResearchCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    subject: str | None = Field(default=None, max_length=80)
    description: str = Field(default="", max_length=5000)


class ResearchUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    subject: str | None = Field(default=None, max_length=80)
    description: str | None = Field(default=None, max_length=5000)
    conclusion: str | None = Field(default=None, max_length=10000)
    status: str | None = Field(default=None, pattern="^(active|done|paused|planned)$")
    progress: int | None = Field(default=None, ge=0, le=100)


class ResearchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    subject: str | None
    description: str
    conclusion: str
    status: str
    progress: int
    created_at: datetime
    updated_at: datetime


class SourceCreate(BaseModel):
    research_id: int | None = None
    title: str = Field(min_length=1, max_length=200)
    url: HttpUrl
    source_type: str = Field(default="Статья", max_length=80)


class SourceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    url: str | None = None
    source_type: str | None = None
    checked: bool | None = None
    author: str | None = Field(default=None, max_length=200)
    publication_date: str | None = Field(default=None, max_length=80)


class SourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    research_id: int | None
    title: str
    url: str
    source_type: str
    checked: bool
    author: str
    publication_date: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    stage: str = Field(default="think", pattern="^(think|search|mentor|verify|conclusion)$")
    research_title: str | None = Field(default=None, max_length=160)


class ChatResponse(BaseModel):
    answer: str
