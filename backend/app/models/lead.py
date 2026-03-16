import enum
from datetime import datetime

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String, Text

from app.database import Base


class LeadSource(str, enum.Enum):
    website = "website"
    referral = "referral"
    linkedin = "linkedin"
    cold_call = "cold_call"
    advertisement = "advertisement"
    other = "other"


class LeadStatus(str, enum.Enum):
    new = "new"
    contacted = "contacted"
    qualified = "qualified"
    proposal_sent = "proposal_sent"
    won = "won"
    lost = "lost"


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    company = Column(String(255), nullable=True)
    email = Column(String(255), index=True, nullable=True)
    phone = Column(String(50), nullable=True)
    source = Column(Enum(LeadSource), default=LeadSource.other, nullable=False)
    status = Column(Enum(LeadStatus), default=LeadStatus.new, nullable=False)
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    score = Column(Integer, default=0, nullable=False)
    notes = Column(Text, nullable=True)
    company_size = Column(Integer, nullable=True)
    industry = Column(String(100), nullable=True)
    engagement_level = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    def __repr__(self) -> str:
        return f"<Lead(id={self.id}, name='{self.name}', status='{self.status}')>"
