# DocMind AI

Plataforma inteligente de análise de documentos com OCR, extração de dados, chat RAG e busca semântica.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14, Tailwind CSS, shadcn/ui |
| Backend | Bun + Fastify |
| IA Chat/Extração | Anthropic Claude (claude-sonnet-4-6) |
| IA Embeddings | OpenAI text-embedding-3-small |
| OCR | Tesseract.js |
| Banco | PostgreSQL 16 + pgvector |
| Filas | Redis 7 + BullMQ |
| Infra | Docker Compose |

## Pré-requisitos

- Bun 1.2+
- Docker Desktop (Windows)
- Chave de API Anthropic: https://console.anthropic.com
- Chave de API OpenAI: https://platform.openai.com

## Setup Rápido (Windows)

```powershell
# 1. Clone e entre na pasta
cd C:\Users\danie\Desktop\Document_IA

# 2. Configure as variáveis de ambiente
Copy-Item .env.example .env
# Edite .env e adicione suas API keys:
#   ANTHROPIC_API_KEY=sk-ant-...
#   OPENAI_API_KEY=sk-...

# 3. Inicie o banco de dados e Redis
docker compose up -d

# 4. Instale dependências e migre o banco
cd apps/api
bun install
bun run prisma migrate dev --name init
cd ../..

# 5. Instale dependências do frontend
cd apps/web
npm install
cd ../..
```

## Rodando em Desenvolvimento

```powershell
# Terminal 1 — Backend (porta 3001)
cd apps/api
bun run dev

# Terminal 2 — Frontend (porta 3000)
cd apps/web
npm run dev
```

Acesse: http://localhost:3000

## Funcionalidades

### Upload de Documentos
- Suporte a PDF, JPEG, PNG, WebP, TIFF
- Drag and drop
- OCR automático com Tesseract.js
- Máximo 50 MB por arquivo

### Pipeline de Processamento
1. **OCR** — extração de texto do PDF/imagem
2. **Chunking** — divisão em partes de 512 tokens com overlap
3. **Embeddings** — vetorização com text-embedding-3-small
4. **Classificação** — Claude identifica o tipo de documento
5. **Extração** — CPF, CNPJ, datas, valores, cláusulas
6. **Resumos** — jurídico, financeiro e simples

### Chat com Documento (RAG)
- Perguntas em linguagem natural
- Busca vetorial nos chunks relevantes
- Resposta contextualizada com Claude
- Streaming em tempo real

### Busca Semântica
- Busca por conteúdo, não apenas nome
- Resultados ranqueados por similaridade
- Trechos relevantes destacados

### Dashboard
- Métricas de documentos
- Gráfico de tipos por categoria
- Atividade recente

## Estrutura do Projeto

```
Document_IA/
├── apps/
│   ├── api/          # Bun + Fastify (porta 3001)
│   └── web/          # Next.js 14 (porta 3000)
├── packages/
│   └── shared/       # Tipos TypeScript compartilhados
├── scripts/
│   └── init-db.sql   # Extensões PostgreSQL
└── uploads/          # Arquivos enviados (gitignored)
```

## API Endpoints

```
POST   /auth/register          Criar conta
POST   /auth/login             Login
GET    /auth/me                Dados do usuário logado

POST   /documents/upload       Upload de documento
GET    /documents              Listar documentos
GET    /documents/:id          Detalhes do documento
DELETE /documents/:id          Remover documento

GET    /chat/:id/stream?q=...  Chat RAG com streaming SSE

GET    /search?q=...           Busca semântica

GET    /extraction/:id         Entidades extraídas
GET    /summary/:id?mode=...   Resumo (simples/juridico/financeiro)
GET    /summary/:id/all        Todos os resumos

GET    /dashboard              Métricas do dashboard
```

## Verificação

```powershell
# Verificar extensão pgvector
docker exec docmind_postgres psql -U docmind -d docmind_db -c "\dx"

# Testar API
curl http://localhost:3001/health

# Testar registro
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'
```
