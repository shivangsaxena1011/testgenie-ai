import json
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from database import get_db, Project, Generation

router = APIRouter(prefix="/api/projects", tags=["projects"])

@router.get("")
def list_projects(db: Session = Depends(get_db)):
    """
    Lists recent projects and their latest generated stats.
    """
    projects = db.query(Project).order_by(Project.created_at.desc()).all()
    results = []
    for p in projects:
        # Get latest generation
        latest_gen = db.query(Generation).filter(Generation.project_id == p.id).order_by(Generation.created_at.desc()).first()
        gen_data = None
        if latest_gen:
            try:
                gen_data = {
                    "id": latest_gen.id,
                    "coverage": json.loads(latest_gen.coverage_score),
                    "confidence": json.loads(latest_gen.confidence_score) if latest_gen.confidence_score else None,
                    "test_count": len(json.loads(latest_gen.test_cases)),
                    "created_at": latest_gen.created_at.isoformat()
                }
            except Exception:
                pass
        results.append({
            "id": p.id,
            "name": p.name,
            "description": p.description,
            "input_type": p.input_type,
            "input_content": p.input_content,
            "created_at": p.created_at.isoformat(),
            "latest_generation": gen_data
        })
    return results

@router.post("")
def create_project(
    name: str = Body(...),
    description: str = Body(None),
    input_type: str = Body(...),
    input_content: str = Body(...),
    test_cases: list = Body(...),
    coverage: dict = Body(...),
    risks: list = Body(...),
    confidence: dict = Body(None),
    db: Session = Depends(get_db)
):
    """
    Saves a generated project, coverage score, risks, and generated test cases to the DB.
    """
    # Check if project exists by name, update it if so, otherwise create new
    project = db.query(Project).filter(Project.name == name).first()
    if not project:
        project = Project(
            name=name,
            description=description,
            input_type=input_type,
            input_content=input_content
        )
        db.add(project)
        db.commit()
        db.refresh(project)
    else:
        # Update project input details
        project.description = description
        project.input_type = input_type
        project.input_content = input_content
        db.commit()

    # Save generation details
    generation = Generation(
        project_id=project.id,
        test_cases=json.dumps(test_cases),
        coverage_score=json.dumps(coverage),
        risk_analysis=json.dumps(risks),
        confidence_score=json.dumps(confidence) if confidence else "{}"
    )
    db.add(generation)
    db.commit()
    db.refresh(generation)

    return {
        "status": "success",
        "project_id": project.id,
        "generation_id": generation.id
    }

@router.get("/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db)):
    """
    Retrieve project details and all associated generations.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    generations = db.query(Generation).filter(Generation.project_id == project.id).order_by(Generation.created_at.desc()).all()
    
    gen_list = []
    for g in generations:
        try:
            gen_list.append({
                "id": g.id,
                "test_cases": json.loads(g.test_cases),
                "coverage": json.loads(g.coverage_score),
                "risks": json.loads(g.risk_analysis),
                "confidence": json.loads(g.confidence_score) if g.confidence_score else {},
                "created_at": g.created_at.isoformat()
            })
        except Exception:
            pass

    return {
        "id": project.id,
        "name": project.name,
        "description": project.description,
        "input_type": project.input_type,
        "input_content": project.input_content,
        "created_at": project.created_at.isoformat(),
        "generations": gen_list
    }

@router.delete("/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db)):
    """
    Deletes a project and its run history.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    db.delete(project)
    db.commit()
    return {"status": "deleted"}
