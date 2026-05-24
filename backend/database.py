import datetime
import json
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from config import settings

engine = create_engine(
    settings.DATABASE_URL, 
    connect_args={"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True)
    description = Column(String(255), nullable=True)
    input_type = Column(String(50))  # 'text', 'swagger', 'code', etc.
    input_content = Column(Text)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    generations = relationship("Generation", back_populates="project", cascade="all, delete-orphan")

class Generation(Base):
    __tablename__ = "generations"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    test_cases = Column(Text)  # JSON-encoded array of test cases
    coverage_score = Column(Text)  # JSON-encoded coverage metrics
    risk_analysis = Column(Text)  # JSON-encoded risks
    confidence_score = Column(Text)  # JSON-encoded confidence score
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="generations")

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
