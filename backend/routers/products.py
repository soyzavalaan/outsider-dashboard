from fastapi import APIRouter, HTTPException
from db import get_supabase
from models.product import ProductCreate, ProductUpdate

router = APIRouter()

@router.get("/")
def list_products():
    sb = get_supabase()
    res = sb.table("products").select("*").order("name").execute()
    return res.data

@router.post("/", status_code=201)
def create_product(payload: ProductCreate):
    sb = get_supabase()
    res = sb.table("products").insert(payload.model_dump()).execute()
    return res.data[0]

@router.patch("/{product_id}")
def update_product(product_id: str, payload: ProductUpdate):
    sb = get_supabase()
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not data:
        raise HTTPException(status_code=400, detail="No hay campos para actualizar")
    res = sb.table("products").update(data).eq("id", product_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return res.data[0]

@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: str):
    sb = get_supabase()
    res = sb.table("products").delete().eq("id", product_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
