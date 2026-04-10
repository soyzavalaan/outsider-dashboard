from fastapi import APIRouter, HTTPException
from db import get_supabase
from models.order import OrderCreate, OrderUpdate

router = APIRouter()

@router.get("/")
def list_orders():
    sb = get_supabase()
    res = sb.table("orders").select("*").order("created_at", desc=True).execute()
    return res.data

@router.post("/", status_code=201)
def create_order(payload: OrderCreate):
    sb = get_supabase()
    res = sb.table("orders").insert(payload.model_dump()).execute()
    return res.data[0]

@router.patch("/{order_id}")
def update_order(order_id: str, payload: OrderUpdate):
    sb = get_supabase()
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not data:
        raise HTTPException(status_code=400, detail="No hay campos para actualizar")
    res = sb.table("orders").update(data).eq("id", order_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    return res.data[0]

@router.delete("/{order_id}", status_code=204)
def delete_order(order_id: str):
    sb = get_supabase()
    res = sb.table("orders").delete().eq("id", order_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
