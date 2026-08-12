from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.predictor import predict_url


app = FastAPI(
    title="PhishGuard AI API",
    version="2.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class URLRequest(BaseModel):
    url: str


@app.get("/")
def home():
    return {
        "message": "PhishGuard AI API is running"
    }


@app.post("/predict")
def predict(request: URLRequest):
    return predict_url(request.url)