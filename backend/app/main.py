from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers.auth import router as auth_router
from app.routers.leads import router as leads_router
from app.routers.customers import router as customers_router
from app.routers.deals import router as deals_router
from app.routers.tasks import router as tasks_router
from app.routers.activities import router as activities_router
from app.routers.campaigns import router as campaigns_router
from app.routers.dashboard import router as dashboard_router
from app.routers.ai_router import router as ai_router
from app.routers.notifications import router as notifications_router
from app.routers.automations import router as automations_router
from app.routers.attachments import router as attachments_router

app = FastAPI(
    title="AI-Powered CRM API",
    description="CRM Backend with AI capabilities",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(leads_router)
app.include_router(customers_router)
app.include_router(deals_router)
app.include_router(tasks_router)
app.include_router(activities_router)
app.include_router(campaigns_router)
app.include_router(dashboard_router)
app.include_router(ai_router)
app.include_router(notifications_router)
app.include_router(automations_router)
app.include_router(attachments_router)


@app.get("/")
def root():
    return {"message": "AI-Powered CRM API", "version": "1.0.0"}


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
