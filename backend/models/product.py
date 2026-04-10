from pydantic import BaseModel
from typing import Optional, Dict

class ProductCreate(BaseModel):
    name: str
    category: str
    price: float = 0.0
    stock: Dict[str, int] = {}

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[Dict[str, int]] = None
