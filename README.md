# USERAMA — Moda Feminina

Loja virtual minimalista de moda feminina focada em **Roupas** e **Sapatos**, desenvolvida em React, TypeScript, Tailwind CSS e Node.js + Express integrado ao **Supabase** (PostgreSQL + Storage), com painel administrativo para gestão de fotos e preços e finalização de pedidos pelo WhatsApp.

## Identidade Visual

- **Fundo principal (`userama-bg`)**: `#9A8B84`
- **Texto principal (`userama-text`)**: `#F1D8DF`
- **Tipografia**: Poppins (Google Fonts)

## Funcionalidades Principais

- **Vitrine e Catálogo (`/catalogo`)**: filtros pelas categorias **Roupas** e **Sapatos**, busca por nome/descrição e ordenação por preço ou novidades.
- **Página do Produto (`/produto/:id`)**: galeria de fotos, seleção de tamanho e cor, quantidade e adição à sacola.
- **Carrinho com WhatsApp**: gaveta lateral persistida em `localStorage` com resumo e envio direto via `wa.me`.
- **Painel Administrativo (`/admin`)**: acesso protegido por senha com rate limiting, upload de fotos para o **Supabase Storage** (com otimização automática de fotos grandes no navegador), cadastro de peças, edição rápida de preços e remoção automática de imagens antigas do bucket.

## Estrutura Principal

```text
├── server.ts
├── supabase/
│   └── schema.sql
├── scripts/
│   └── import-products.ts
├── .env.example
└── src/
    ├── pages/
    ├── components/
    ├── services/api.ts
    └── server/
        ├── lib/
        │   ├── envGuard.ts
        │   ├── errors.ts
        │   └── supabase.ts
        ├── controllers/
        ├── middleware/
        ├── routes/
        ├── services/
        └── data/
```

## Configuração de Ambiente (`.env`)

1. Execute [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor do projeto Supabase (cria a tabela `public.products`, índices, RLS/permissões e o bucket público `product-images`).
2. Copie `.env.example` para `.env` e preencha:
   ```env
   PORT="3000"
   SUPABASE_URL="https://seu-projeto.supabase.co"
   SUPABASE_SECRET_KEY="sb_secret_..."
   VITE_WHATSAPP_NUMBER="5588999999999"
   ADMIN_PASSWORD="sua_senha_segura_aqui"
   ADMIN_SESSION_SECRET="chave_longa_aleatoria"
   ```

## Instalação, Importação e Execução

```bash
npm install
npm run import:products   # opcional: importa src/server/data/products.json via upsert
npm run dev
```

Para build e execução em produção (Node >= 22.18):

```bash
npm run lint
npm run build
NODE_ENV=production npm start
```
