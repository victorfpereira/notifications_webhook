# Sistema de Notificações (Portfolio)

Sistema de notificações em tempo real com autenticação, perfis USER/ADMIN e WebSocket (backend envia para o frontend, sem polling).

## Stack

- **Backend**: NestJS, Prisma, SQLite, JWT, Socket.IO (WebSocket)
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, Socket.IO Client, React Hot Toast

## Requisitos

- Node.js 18+
- npm

## Como rodar

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # ajuste JWT_SECRET e DATABASE_URL se quiser
npx prisma migrate dev
npm run prisma:seed    # cria usuário admin@example.com / Admin@123
npm run start:dev
```

Backend sobe em **http://localhost:3000**.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend sobe em **http://localhost:5173** e usa proxy para `/api` e `/socket.io` no backend.

### 3. Acesso

- **Login admin**: `admin@example.com` / `Admin@123`
- **Usuários comuns**: cadastre em "Cadastrar" (senha: mínimo 8 caracteres, 1 maiúscula, 1 minúscula, 1 número, 1 especial)
- Para tornar um usuário ADMIN: use a tela "Usuários" logado como admin e altere o perfil, ou use `npx prisma studio` e mude o campo `role` para `ADMIN`

## Funcionalidades

- **Login/Cadastro**: validação de senha forte (8+ caracteres, maiúscula, minúscula, número, especial)
- **Usuário (USER)**: lista de notificações, filtros (todas/lidas/não lidas), marcar como lida ao abrir, marcar todas como lidas, excluir (uma, selecionadas ou todas), paginação, badge de não lidas no header, toast ao receber nova notificação via WebSocket
- **Administrador (ADMIN)**: gerenciar usuários (listar, alterar perfil), criar notificação (título, corpo, destinatários individuais ou “todos”), listar mensagens enviadas (data, título, corpo, destinatários)
- **Tempo real**: ao criar uma notificação, o backend envia o evento via WebSocket apenas para os destinatários; o front atualiza a lista e exibe toast sem polling

## Estrutura

```
notifications/
├── backend/          # NestJS + Prisma
│   ├── prisma/      # schema, migrations, seed
│   └── src/
│       ├── auth/    # login, registro, JWT, guards
│       ├── users/    # CRUD usuários (admin)
│       ├── notifications/  # CRUD + WebSocket gateway
│       └── common/   # decorators, guards, validators, types
├── frontend/        # React + Vite
│   └── src/
│       ├── components/
│       ├── context/ # AuthContext
│       ├── hooks/   # useWebSocket
│       ├── pages/   # Login, Register, NotificationList, Admin*
│       ├── services/# api
│       └── utils/   # validação senha
└── README.md
```

## Variáveis de ambiente

**Backend** (`.env`):

- `DATABASE_URL`: ex. `file:./dev.db` (SQLite)
- `JWT_SECRET`: segredo para assinatura do JWT

**Frontend** (`.env`):

- `VITE_API_URL`: em dev com proxy use `/api`
- `VITE_WS_URL`: em dev pode ficar vazio (usa mesmo origin + proxy)
