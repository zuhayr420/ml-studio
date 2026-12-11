from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
app=FastAPI(
    title="ML Studio API",
    description="Interactive Machine Learning Visualizer Backend",
    version="0.1.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://137.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def root():
    return{"message":"Welcome to ML Studio API"}
@app.get("/api/health")
def health_check():
    return{
        "status":"online",
        "service":"ML Studio Execution Engine",
        "version":"0.1.0",
    }