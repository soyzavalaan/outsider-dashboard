export const DEMO_ORDERS = [
  { id: '1', order_code: 'ORD-001', client_name: 'Sofía Ramírez',  client_phone: '+52 55 1234 5678', client_address: 'Narvarte, CDMX',   product_name: 'Hoodie Urban Black',  size: 'M',  total: 850,  status: 'transit',   notes: '', created_at: '2026-04-07T10:00:00Z' },
  { id: '2', order_code: 'ORD-002', client_name: 'Miguel Torres',  client_phone: '+52 55 9876 5432', client_address: 'Roma Norte, CDMX', product_name: 'Tee Oversized White', size: 'L',  total: 480,  status: 'pending',   notes: '', created_at: '2026-04-08T14:30:00Z' },
  { id: '3', order_code: 'ORD-003', client_name: 'Daniela Cruz',   client_phone: '+52 55 5555 1212', client_address: 'Condesa, CDMX',    product_name: 'Cargo Pant Beige',    size: 'S',  total: 1100, status: 'delivered', notes: 'Entrega en puerta', created_at: '2026-04-05T09:15:00Z' },
  { id: '4', order_code: 'ORD-004', client_name: 'Carlos Mendoza', client_phone: '+52 55 3333 4444', client_address: 'Tlalpan, CDMX',    product_name: 'Hoodie Urban Black',  size: 'XL', total: 850,  status: 'pending',   notes: '', created_at: '2026-04-09T16:00:00Z' },
  { id: '5', order_code: 'ORD-005', client_name: 'Valentina Ruiz', client_phone: '+52 55 7777 8888', client_address: 'Del Valle, CDMX',  product_name: 'Gorra Snapback',      size: 'M',  total: 350,  status: 'delivered', notes: '', created_at: '2026-04-04T11:45:00Z' },
  { id: '6', order_code: 'ORD-006', client_name: 'Andrea López',   client_phone: '+52 55 2222 3333', client_address: 'Polanco, CDMX',    product_name: 'Jogger Outsider',     size: 'M',  total: 950,  status: 'transit',   notes: 'Segundo piso', created_at: '2026-04-09T08:20:00Z' },
  { id: '7', order_code: 'ORD-007', client_name: 'Diego Herrera',  client_phone: '+52 55 6666 9999', client_address: 'Coyoacán, CDMX',   product_name: 'Tee Oversized White', size: 'M',  total: 480,  status: 'cancelled', notes: 'Cliente canceló', created_at: '2026-04-06T13:00:00Z' },
]

export const DEMO_PRODUCTS = [
  { id: '1', name: 'Hoodie Urban Black',  category: 'Hoodies',    price: 850,  stock: { XS: 2, S: 8,  M: 3,  L: 12, XL: 5, XXL: 1 }, created_at: '2026-03-01T00:00:00Z' },
  { id: '2', name: 'Tee Oversized White', category: 'Camisetas',  price: 480,  stock: { XS: 0, S: 0,  M: 15, L: 9,  XL: 4, XXL: 0 }, created_at: '2026-03-01T00:00:00Z' },
  { id: '3', name: 'Cargo Pant Beige',    category: 'Pantalones', price: 1100, stock: { XS: 0, S: 6,  M: 6,  L: 2,  XL: 0, XXL: 0 }, created_at: '2026-03-01T00:00:00Z' },
  { id: '4', name: 'Gorra Snapback',      category: 'Gorras',     price: 350,  stock: { XS: 0, S: 0,  M: 20, L: 0,  XL: 0, XXL: 0 }, created_at: '2026-03-01T00:00:00Z' },
  { id: '5', name: 'Collar Chain',        category: 'Accesorios', price: 280,  stock: { XS: 0, S: 0,  M: 30, L: 0,  XL: 0, XXL: 0 }, created_at: '2026-03-01T00:00:00Z' },
  { id: '6', name: 'Jogger Outsider',     category: 'Pantalones', price: 950,  stock: { XS: 0, S: 5,  M: 8,  L: 5,  XL: 2, XXL: 0 }, created_at: '2026-03-01T00:00:00Z' },
]
