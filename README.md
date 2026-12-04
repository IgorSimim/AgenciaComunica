<div align="center">
  <img src="public/logo.png" alt="Logo da Agência Comunica" width="150">

  # Agência Comunica

  Plataforma web para gestão de agência de marketing digital

  [![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000000)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=ffffff)](https://www.typescriptlang.org/)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=ffffff)](https://www.postgresql.org/)
  [![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=ffffff)](https://www.prisma.io/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=ffffff)](https://tailwindcss.com/)
  [![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
</div>

## Sobre o projeto

A Agência Comunica centraliza a operação da agência e o relacionamento com
empresas clientes em uma única aplicação. Funcionários podem gerir equipes,
atividades, comentários, arquivos e projetos, enquanto as empresas acompanham
contratos, serviços e enviam feedbacks.

## Principais recursos

- Área pública com apresentação da agência, equipe e formulário de contato.
- Acesso separado para funcionários e empresas.
- Dashboard administrativo com dados gerais da operação.
- Gestão de funcionários, cargos, empresas, serviços, contratos e feedbacks.
- Controle de atividades com prioridade, status, comentários e arquivos.
- Upload de imagens integrado ao Cloudinary.
- API REST documentada por requisições da coleção Postman.
- Proteção de rotas e autenticação com NextAuth e JWT.
- Banco de dados PostgreSQL modelado com Prisma.

## Stack tecnológica

| Categoria | Tecnologias |
| --- | --- |
| Interface | Next.js 15, React 19, TypeScript 5, Tailwind CSS 4 |
| Dados | PostgreSQL 16, Prisma ORM 6 |
| Autenticação | NextAuth.js 4, JWT e bcryptjs |
| Mídia | Cloudinary |
| Formulários e feedback | React Hook Form, Sonner e SweetAlert2 |
| Recursos auxiliares | Nodemailer, React Google Charts e Lucide React |
| Ambiente | Docker, Docker Compose e Node.js 20 |

## Arquitetura

```text
src/
├── actions/               # Server actions de autenticação
├── app/
│   ├── (admin-routes)/    # Área administrativa
│   ├── (auth-routes)/     # Páginas de login
│   ├── (empresa-routes)/  # Área do cliente
│   ├── (index)/           # Páginas públicas
│   ├── api/               # Endpoints da API
│   ├── components/        # Componentes reutilizáveis
│   ├── providers/         # Providers da aplicação
│   ├── styles/            # Estilos globais
│   └── types/             # Tipos TypeScript
├── hooks/                 # Hooks personalizados
├── lib/                   # Auth, Prisma, Cloudinary e utilidades
└── middleware.ts          # Controle de acesso às rotas
```

## Pré-requisitos

- Node.js 20+
- npm
- PostgreSQL 16 ou Docker Desktop
- Conta no [Cloudinary](https://cloudinary.com/)
- Conta de e-mail com senha de aplicativo, caso vá testar o formulário de contato

## Configuração local

### 1. Clone o projeto

```bash
git clone https://github.com/IgorSimim/AgenciaComunica.git
cd AgenciaComunica
npm install
```

### 2. Configure o ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Exemplo para execução local na porta `4000`:

```env
# Banco local
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/agenciacomunica_db?schema=public

# NextAuth
NEXTAUTH_URL=http://localhost:4000
NEXTAUTH_SECRET=gere_uma_chave_secreta_segura

# JWT usado pelos logins da API
JWT_SECRET=gere_outra_chave_secreta_segura

# E-mail do formulário de contato
EMAIL=seu_email@gmail.com
GMAIL_APP_PASSWORD=sua_senha_de_app

# Cloudinary
CLOUDINARY_CLOUD_NAME=seu_cloud_name
CLOUDINARY_API_KEY=sua_api_key
CLOUDINARY_API_SECRET=seu_api_secret

# Rate limit distribuido (Upstash Redis; necessario em producao)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Para gerar valores seguros para os secrets:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Prepare o banco

Como este projeto não mantém migrations versionadas no diretório `prisma/migrations`,
use `db push` para sincronizar o schema no ambiente local:

```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

O seed cria uma equipe com diferentes cargos, três empresas, serviços, contratos,
feedbacks, atividades com comentários e arquivos, e projetos. Ele pode ser
executado novamente para atualizar os registros demonstrativos sem duplicar
contratos, feedbacks, atividades, comentários ou arquivos. Revise
[prisma/seed.ts](prisma/seed.ts) antes de executá-lo em bancos compartilhados ou
de produção.

Contas para demonstração após executar o seed (mesma senha para as contas
criadas por ele):

| Perfil | E-mail |
| --- | --- |
| Funcionário — proprietária | `proprietaria@empresaA.com` |
| Funcionário — designer | `designer@example.com` |
| Empresa — Café Aurora | `empresaA@example.com` |

**Senha demonstrativa:** `-Senha123`. Use essas credenciais apenas em ambiente
local/de demonstração.

### 4. Inicie a aplicação

```bash
npm run dev
```

A aplicação ficará disponível em <http://localhost:4000>.

## Execução com Docker

O Compose inclui PostgreSQL, pgAdmin e a aplicação Next.js.

```bash
docker compose up -d --build
```

Crie o arquivo `.env` a partir de `.env.example` e configure as credenciais Docker.
O arquivo deve conter os valores usados pelo Compose:

```env
NODE_ENV=production
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=agenciacomunica_db

PGADMIN_EMAIL=admin@example.com
PGADMIN_PASSWORD=senha_segura

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=gere_uma_chave_secreta_segura
JWT_SECRET=gere_outra_chave_secreta_segura

CLOUDINARY_CLOUD_NAME=seu_cloud_name
CLOUDINARY_API_KEY=sua_api_key
CLOUDINARY_API_SECRET=seu_api_secret

UPSTASH_REDIS_REST_URL=https://seu-banco.upstash.io
UPSTASH_REDIS_REST_TOKEN=seu_token_rest

EMAIL=seu_email@gmail.com
GMAIL_APP_PASSWORD=sua_senha_de_app
```

Sincronize o banco e, opcionalmente, execute o seed:

```bash
docker compose exec app npx prisma db push
docker compose exec app npm run prisma:seed
```

A aplicação estará em <http://localhost:3000> e o pgAdmin em
<http://localhost:5050>.

Para encerrar os serviços:

```bash
docker compose down
```

Para remover também os volumes persistentes do banco e pgAdmin:

```bash
docker compose down -v
```

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor local em `http://localhost:4000` |
| `npm run build` | Gera o build de produção |
| `npm start` | Inicia o build de produção |
| `npm run lint` | Executa o ESLint |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run prisma:push` | Sincroniza o schema sem migrations |
| `npm run prisma:migrate` | Cria uma migration local chamada `init` |
| `npm run prisma:migrate:prod` | Aplica migrations no ambiente de produção |
| `npm run prisma:seed` | Insere os dados iniciais de exemplo |
| `npm run prisma:studio` | Abre o Prisma Studio |
| `npm run prisma:migrate:reset` | Apaga e recria o banco local |
| `npm run prisma:migrate:status` | Exibe o status das migrations |

## Rotas principais

### Páginas públicas

| Rota | Descrição |
| --- | --- |
| `/` | Página inicial |
| `/sobre-nos` | Informações sobre a agência |
| `/funcionarios` | Apresentação da equipe |
| `/contate-nos` | Formulário de contato |

### Autenticação

| Rota | Descrição |
| --- | --- |
| `/loginfuncionario` | Login da equipe interna |
| `/loginempresa` | Login das empresas |

### Área administrativa

| Rota | Descrição |
| --- | --- |
| `/dashboard` | Métricas e dados gerais |
| `/funcionario` | Gestão de funcionários |
| `/empresa` | Gestão de empresas clientes |
| `/servico` | Gestão de serviços |

### Área do cliente

| Rota | Descrição |
| --- | --- |
| `/home-empresa` | Dashboard da empresa |

## Modelo de dados

```text
Funcionario ──< Atividade ──< Arquivo
                           ──< Comentario
           ──< Empresa ──< Contrato >── Servico
                       ──< Feedback
           ──< Servico

Projeto
```

Principais enums e entidades:

- Cargos: `PROPRIETARIA`, `RH`, `DESIGNER`, `REDATORA`, `VIDEOMAKER` e
  `GESTORTRAFEGO`.
- Entidades: `Empresa`, `Funcionario`, `Servico`, `Contrato`, `Feedback`,
  `Atividade`, `Arquivo`, `Comentario` e `Projeto`.
- Senhas de funcionários e empresas são armazenadas com bcrypt.

## API e Postman

A coleção do projeto está em
[postman/collections/AgênciaComunica](postman/collections/AgênciaComunica),
com o ambiente em
[postman/environments/AgênciaComunica.environment.yaml](postman/environments/AgênciaComunica.environment.yaml).

Exemplo de listagem avançada de serviços:

```text
GET /api/servico?nome=design&precoMin=100&precoMax=5000
```

O filtro `nome` aceita busca parcial sem diferenciar maiúsculas, minúsculas ou
acentos. `precoMin` e `precoMax` devem ser números válidos e o preço mínimo não
pode superar o máximo.

Para os endpoints protegidos:

1. Execute `BuscarCSRF`.
2. Execute o login apropriado para obter os dados de autenticação.
3. Utilize os identificadores retornados pelas requisições de listagem nos testes
   de consulta, atualização e exclusão.

O upload aceita arquivos JPEG, PNG ou WebP por meio de uma conta autorizada.
Configure `uploadFilePath` no ambiente Postman. O endpoint de contato depende das
variáveis de e-mail descritas acima.

## Segurança

- Fluxos de autenticação separados para funcionários e empresas.
- Senhas armazenadas com hash bcrypt.
- Secrets JWT, NextAuth, Cloudinary e e-mail mantidos apenas em variáveis privadas do servidor.
- Middleware responsável por restringir áreas administrativas e privadas.
- Dados sensíveis excluídos das respostas de usuários que retornam relacionamentos.
- Evite versionar arquivos `.env`, secrets e credenciais.
- Rate limit compartilhado via Upstash Redis: 5 tentativas de login por IP a cada
  15 minutos e 5 envios de contato por IP a cada hora. Em desenvolvimento sem
  Upstash, o limite usa memória local e não serve como proteção de produção.

## Produção

Na Vercel, configure as variáveis de ambiente privadas para cada ambiente
(Production, Preview e Development), incluindo `DATABASE_URL`, `NEXTAUTH_URL`,
`NEXTAUTH_SECRET`, `JWT_SECRET`, as credenciais do Cloudinary e do e-mail, e
`UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`. Crie as credenciais do Redis
no Upstash e não use prefixo `NEXT_PUBLIC_` em valores secretos. Sem Upstash
configurado, os endpoints protegidos pelo rate limit retornam `503` em produção.
Use um domínio HTTPS e secrets fortes e distintos para NextAuth e JWT.

O comando `npm run prisma:seed` contém dados demonstrativos e **não deve ser
executado em produção**. Para um banco de produção vazio, configure
temporariamente na Vercel as variáveis `SEED_ADMIN_CONFIRM` (valor
`CREATE_PRODUCTION_ADMIN`), `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`,
`SEED_ADMIN_PHONE` (8 a 15 dígitos), `SEED_ADMIN_BIRTH_DATE` (`AAAA-MM-DD`) e
`SEED_ADMIN_PASSWORD` (mínimo de 16 caracteres). Opcionalmente, configure
`SEED_ADMIN_BIO`.

Com o projeto vinculado à Vercel CLI, sincronize o schema somente se as tabelas
ainda não existirem e execute o seed administrativo uma única vez:

```bash
npx vercel env run -e production -- npm run prisma:push
npx vercel env run -e production -- npm run prisma:seed:admin
```

O seed cria somente um funcionário com cargo `PROPRIETARIA`, não altera a senha
de uma conta existente e pode ser executado novamente sem sobrescrever dados.
Depois, remova as variáveis `SEED_ADMIN_*` da Vercel. Não configure o seed para
rodar automaticamente a cada deploy.

Para builds executados fora do Docker:

```bash
npm run prisma:generate
npm run build
npm start
```

## Licença

Distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).

---

<div align="center">
  Desenvolvido pela equipe Agência Comunica
</div>
