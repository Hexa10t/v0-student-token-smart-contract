# Sistema de Cafetería Escolar con Blockchain

*Automatically synced with your [v0.app](https://v0.app) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/sfigueroa-1915s-projects/v0-student-token-smart-contract)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/mD0PzS0cygE)

## 🚀 Características

Sistema completo de gestión de cafetería escolar con integración blockchain usando el token MXNB (ERC20).

- **Autenticación Multi-Rol**: Padres, Empleados y Administradores
- **Integración Blockchain**: Smart contract MXNB para gestión de saldos y transacciones
- **Base de Datos**: Supabase con Row Level Security (RLS)
- **Interfaces Especializadas**:
  - App para Padres (gestión de hijos, pedidos, saldo)
  - POS para Empleados (despacho de pedidos)
  - Panel de Administración (gestión de menús)

## 📋 Requisitos Previos

- Node.js 18+
- Cuenta de Supabase (ya configurada)
- MetaMask u otra wallet Web3
- Contrato MXNB desplegado en blockchain

## 🔧 Configuración

### 1. Variables de Entorno Requeridas

Agrega estas variables en la sección **Vars** del sidebar de v0:

\`\`\`env
# Blockchain Configuration
NEXT_PUBLIC_NETWORK=testnet
NEXT_PUBLIC_RPC_URL=https://rpc.sepolia.org
\`\`\`

**Las siguientes ya están configuradas:**
- `NEXT_PUBLIC_MXNB_CONTRACT_ADDRESS_MAINNET`
- `NEXT_PUBLIC_MXNB_CONTRACT_ADDRESS_TESTINET`
- Variables de Supabase

### 2. Configuración de RPC según la Red

**Para Testnet (Sepolia - Recomendado para desarrollo):**
\`\`\`env
NEXT_PUBLIC_NETWORK=testnet
NEXT_PUBLIC_RPC_URL=https://rpc.sepolia.org
\`\`\`

**Para Mainnet (Producción):**

Necesitarás obtener una API key de un proveedor RPC:
- **Infura**: Crea una cuenta gratuita en infura.io
- **Alchemy**: Crea una cuenta gratuita en alchemy.com
- **Otros**: QuickNode, Ankr, etc.

Luego configura:
\`\`\`env
NEXT_PUBLIC_NETWORK=mainnet
NEXT_PUBLIC_RPC_URL=[tu-url-rpc-con-api-key]
\`\`\`

### 3. Ejecutar Scripts de Base de Datos

Ejecuta los scripts SQL en orden desde la interfaz de v0:

1. `scripts/001_create_tables.sql` - Crea todas las tablas
2. `scripts/002_create_triggers.sql` - Configura triggers automáticos
3. `scripts/003_seed_data.sql` - Datos de ejemplo (opcional)

## 👥 Roles y Permisos

### PARENT (Padre/Tutor)
- Ver información de sus hijos
- Consultar saldo blockchain
- Realizar pedidos de comida
- Ver historial de transacciones
- Depositar saldo (requiere wallet)

### EMPLOYEE (Empleado de Cafetería)
- Buscar estudiantes por nombre o wallet
- Ver pedidos pendientes
- Despachar pedidos
- Completar transacciones en blockchain

### ADMIN (Administrador)
- Gestionar menús diarios
- Agregar/editar alimentos
- Ver reportes y estadísticas
- Gestionar usuarios

## 🔐 Seguridad

- **Row Level Security (RLS)**: Todas las tablas protegidas
- **Autenticación**: Supabase Auth con email/password
- **Blockchain**: Transacciones firmadas con wallet del usuario
- **Roles**: Permisos granulares por tipo de usuario

## 📱 Flujo de Uso

### Para Padres:
1. Registrarse en la plataforma
2. Agregar información de sus hijos (nombre, grado, alergias)
3. Registrar estudiante en blockchain (requiere wallet)
4. Depositar saldo MXNB
5. Realizar pedidos diarios del menú
6. Monitorear consumo y saldo

### Para Empleados:
1. Login con cuenta de empleado
2. Buscar estudiante por nombre o dirección wallet
3. Ver pedidos pendientes del día
4. Despachar pedidos
5. Completar transacción en blockchain

### Para Administradores:
1. Crear menús diarios
2. Agregar alimentos con precios
3. Gestionar disponibilidad
4. Ver reportes de consumo

## 🛠️ Tecnologías

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Base de Datos**: Supabase (PostgreSQL)
- **Blockchain**: Ethers.js + Smart Contract MXNB (ERC20)
- **Autenticación**: Supabase Auth

## 📄 Estructura del Proyecto

\`\`\`
├── app/
│   ├── auth/              # Páginas de autenticación
│   ├── dashboard/         # Dashboard principal
│   └── setup/             # Configuración inicial
├── components/
│   ├── ui/                # Componentes shadcn/ui
│   └── ...                # Componentes personalizados
├── lib/
│   ├── supabase/          # Clientes Supabase
│   ├── web3/              # Utilidades blockchain
│   └── types.ts           # Tipos TypeScript
└── scripts/               # Scripts SQL para base de datos
\`\`\`

## 🚀 Deployment

Your project is live at:

**[https://vercel.com/sfigueroa-1915s-projects/v0-student-token-smart-contract](https://vercel.com/sfigueroa-1915s-projects/v0-student-token-smart-contract)**

## 🔨 Build your app

Continue building your app on:

**[https://v0.app/chat/mD0PzS0cygE](https://v0.app/chat/mD0PzS0cygE)**

## 📝 Licencia

Proyecto privado - Todos los derechos reservados
