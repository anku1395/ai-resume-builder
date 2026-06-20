from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pdfplumber
import io
import requests

import models, schemas, auth
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Resume Builder API")

# Configure CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.1:latest" # Defaulting to llama3, user can adjust

def call_ollama(prompt: str) -> str:
    try:
        response = requests.post(OLLAMA_API_URL, json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False
        })
        response.raise_for_status()
        return response.json().get("response", "")
    except Exception as e:
        print(f"Ollama error: {e}")
        return f"Failed to connect to Ollama. Please ensure it is running locally with the '{MODEL_NAME}' model. Error: {e}"

@app.get("/")
def read_root():
    return {"message": "AI Resume API is running"}

@app.post("/api/signup", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(email=user.email, name=user.name, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/login", response_model=schemas.Token)
def login(login_data: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not auth.verify_password(login_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/change-password")
def change_password(request: schemas.ChangePasswordRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user or not auth.verify_password(request.old_password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or old password")
    
    user.hashed_password = auth.get_password_hash(request.new_password)
    db.commit()
    return {"message": "Password updated successfully"}

@app.post("/api/review")
async def review_resume(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    content = await file.read()
    
    # Extract text from PDF
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(content)) as pdf:
            for page in pdf.pages:
                text += page.extract_text() + "\n"
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error parsing PDF: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No readable text found in the PDF")

    # Call AI for review
    prompt = f"""
    You are an expert ATS (Applicant Tracking System) reviewer. Review the following resume text.
    Provide an ATS score out of 100, list missing keywords, and provide actionable feedback to improve the ATS compatibility.
    
    Resume Text:
    {text}
    """
    
    review_result = call_ollama(prompt)
    
    return {
        "filename": file.filename,
        "review": review_result
    }

@app.post("/api/generate-bullets")
def generate_bullets(request: schemas.GenerateBulletsRequest):
    prompt = f"""
    You are an expert resume writer. I need to improve my resume bullet points for the following job description.
    
    Job Description:
    {request.job_description}
    
    My Current Experience:
    {request.current_experience}
    
    Please generate 3-5 strong, action-oriented, ATS-optimized bullet points based on my experience that align with the job description. Do not include extra conversational text, just the bullet points.
    """
    
    bullets = call_ollama(prompt)
    return {"generated_bullets": bullets}

@app.post("/api/generate-cover-letter")
def generate_cover_letter(request: schemas.CoverLetterRequest):
    prompt = f"""
    You are an expert career coach and cover letter writer.
    Please write a professional, tailored cover letter based on the following resume and job description.
    Make it engaging, concise, and focused on the value the candidate brings.
    
    Job Description:
    {request.job_description}
    
    Resume Details:
    {request.resume_text}
    """
    
    cover_letter = call_ollama(prompt)
    return {"cover_letter": cover_letter}
