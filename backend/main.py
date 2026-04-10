from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

import os

load_dotenv()

from routers import orders, products

app = FastAPI(title="Outsider API", version="1.0.0")

# Orígenes permitidos
origins = [
    "http://localhost:5173",
]
# Agregar dominio de producción si está configurado
frontend_url = os.environ.get("FRONTEND_URL")
if frontend_url:
    origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(orders.router,   prefix="/api/orders",   tags=["Orders"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "outsider-api"}
