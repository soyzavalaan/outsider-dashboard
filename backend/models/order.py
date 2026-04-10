from pydantic import BaseModel, field_validator
from typing import Optional, Literal

VALID_STATUSES = ('pending', 'transit', 'delivered', 'cancelled')

class OrderCreate(BaseModel):
    order_code: str
    client_name: str
    client_phone: Optional[str] = None
    client_address: Optional[str] = None
    product_name: str
    size: str
    total: float = 0.0
    notes: Optional[str] = None
    status: Literal['pending', 'transit', 'delivered', 'cancelled'] = 'pending'

class OrderUpdate(BaseModel):
    status: Optional[Literal['pending', 'transit', 'delivered', 'cancelled']] = None
    client_name: Optional[str] = None
    client_phone: Optional[str] = None
    client_address: Optional[str] = None
    product_name: Optional[str] = None
    size: Optional[str] = None
    total: Optional[float] = None
    notes: Optional[str] = None
