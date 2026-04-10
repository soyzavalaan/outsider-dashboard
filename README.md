# Outsider — Panel de Gestión

Dashboard para gestión de pedidos e inventario de Outsider Shop.

## Stack

| Capa       | Tecnología                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite + Tailwind CSS      |
| Backend    | FastAPI + Uvicorn                   |
| Base datos | Supabase (PostgreSQL)               |
| Deploy FE  | Vercel                              |
| Deploy BE  | Railway / Render                    |

---

## 1. Base de datos — Supabase

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ir a **SQL Editor** y ejecutar `supabase_schema.sql`
3. Guardar las credenciales:
   - `Project URL` → `SUPABASE_URL`
   - `anon public key` → `VITE_SUPABASE_ANON_KEY` (frontend)
   - `service_role key` → `SUPABASE_SERVICE_KEY` (backend)

---

## 2. Frontend

```bash
cd frontend
cp .env.example .env          # Agregar tus keys de Supabase
npm install
npm run dev                   # http://localhost:5173
```

### Deploy en Vercel
```bash
# Variables de entorno en Vercel:
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

---

## 3. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # Agregar tus keys de Supabase
uvicorn main:app --reload     # http://localhost:8000
```

Docs automáticas: `http://localhost:8000/docs`

### Deploy en Railway
1. Conectar repo en [railway.app](https://railway.app)
2. Agregar variables: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`
3. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

---

## Estructura del proyecto

```
outsider-dashboard/
├── frontend/
│   ├── src/
│   │   ├── components/     # Layout, Modal, StatusBadge, MetricCard
│   │   ├── hooks/          # useOrders, useProducts
│   │   ├── lib/            # supabase.js, constants.js
│   │   └── pages/          # Dashboard, Orders, Stock
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── routers/            # orders.py, products.py
│   ├── models/             # order.py, product.py
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
└── supabase_schema.sql
```

## Estatus de pedidos

| Estatus     | Descripción              |
|-------------|--------------------------|
| `pending`   | Pendiente de preparar    |
| `transit`   | En camino al cliente     |
| `delivered` | Entregado                |
| `cancelled` | Cancelado                |
