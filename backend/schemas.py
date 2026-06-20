from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class UserBase(BaseModel):
    email: str
    name: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class ResumeBase(BaseModel):
    title: str
    content: Dict[str, Any]
    user_id: int

class ResumeCreate(ResumeBase):
    pass

class Resume(ResumeBase):
    id: int
    ats_score: Optional[int] = None
    feedback: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True
        
class GenerateBulletsRequest(BaseModel):
    job_description: str
    current_experience: str

class CoverLetterRequest(BaseModel):
    job_description: str
    resume_text: str

class Token(BaseModel):
    access_token: str
    token_type: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ChangePasswordRequest(BaseModel):
    email: str
    old_password: str
    new_password: str
