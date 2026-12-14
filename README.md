# NewCenter Cursos — novo site

Novo site da NewCenter Cursos, feito para atrair novos alunos: catálogo
buscável com filtros, quiz de recomendação, formulário de interesse e FAQ —
corrigindo os pontos fracos do site atual (cursos como posts de blog de
2023, sem preço, sem filtro, sem CTA claro) e aprendendo com a concorrência
(card com carga/formato, matrícula em poucos cliques, FAQ de certificado).

Análise completa: [docs/ANALISE-E-CONCORRENCIA.md](docs/ANALISE-E-CONCORRENCIA.md)

> **Redesign (14/12/2026):** o visual segue o padrão do site atual
> newcentercursos.com e a logo vermelha oficial "NEW CENTER CURSOS"
> (embutida como data URI em `frontend/src/logo.js`): branco predominante,
> vermelho `#ED1C24`, menu Home · Quem Somos · Nossas Unidades · Nossos
> Cursos · Matricule-se · Fale Conosco · Portal do Aluno · Portal do
> Professor, seção "Sobre a NewCenter Cursos", grade de cursos em 3 colunas
> com arte colorida e "Saiba Mais »" visível, unidades reais Pinheiro/MA
> (98) 3381-1066 e São Bento/MA (98) 98853-6868, botão flutuante de
> WhatsApp e rodapé vermelho de faixa única. Funcionalidades mantidas:
> catálogo via API com fallback, busca/filtros, detalhe, quiz, leads e FAQ.

> **Imagens reais (14/12/2026):** as imagens dos cursos (`image_url` em
> `backend/app/data.py`, casadas pelo slug do post) e as fotos de sala de
> aula do hero/Sobre são servidas direto do `wp-content/uploads` do site
> atual newcentercursos.com. Ao migrar o domínio para o site novo, a pasta
> `uploads` precisa ser copiada junto (mantendo os caminhos) ou as URLs
> atualizadas — senão as imagens quebram e os cards voltam para a arte
> tipográfica vermelho/preto/cinza.

## Princípio: nada inventado

O catálogo usa os **56 cursos reais** observados em
newcentercursos.com/nossos-cursos/ em 14/12/2026. Preço, modalidade e carga
horária só aparecem quando foram observados; onde não há dado, o site mostra
"consultar" e a API devolve `null`. Sem depoimentos inventados, sem número
de alunos inventado, sem promessa de emprego ou salário.

## Arquitetura

```
newcenter-cursos/
├── frontend/          React + Vite (pt-BR, responsivo, acessível)
│   ├── src/App.jsx    hero, busca/filtros, cards, detalhe, como funciona,
│   │                  diferenciais, quiz, FAQ, formulário, rodapé
│   └── .env.example   VITE_API_URL, VITE_WHATSAPP_NUMBER, VITE_CONTACT_EMAIL
├── backend/           Python + FastAPI
│   ├── app/data.py    catálogo real (seed)
│   ├── app/main.py    endpoints + leads em SQLite
│   └── tests/         pytest (10 testes)
├── docs/              análise do site atual e da concorrência
└── docker-compose.yml backend + frontend (nginx com proxy /api)
```

### API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/health` | status + total de cursos |
| GET | `/api/courses?q=&categoria=&modalidade=` | busca e filtros (`modalidade=confirmar` lista os sem modalidade publicada) |
| GET | `/api/courses/{slug}` | detalhe do curso (404 se não existir) |
| GET | `/api/categories` | áreas do catálogo |
| POST | `/api/leads` | interesse: nome, contato (WhatsApp/e-mail), curso, mensagem — validado e salvo em SQLite |
| POST | `/api/recommend` | quiz: objetivo, área, formato → cursos com motivo |

## Como rodar

Pré-requisitos: Node 24 e Python 3.13.17 (alvo; ver nota abaixo).

### Backend

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
cp .env.example .env   # preencha o WhatsApp real quando tiver
npm install
npm run dev            # http://localhost:5173 (proxy /api -> :8000)
```

### Docker (backend + frontend)

```bash
docker compose up --build
# frontend em http://localhost:8080, API via proxy em /api
```

## Variáveis de ambiente

Frontend (`frontend/.env`, ver `.env.example`):

- `VITE_API_URL` — URL da API; vazio = mesmo domínio (proxy do Vite/nginx).
- `VITE_WHATSAPP_NUMBER` — WhatsApp real, só dígitos com DDI+DDD. Vazio =
  botão não aparece (nenhum número fictício é exibido).
- `VITE_CONTACT_EMAIL` — e-mail público opcional.

Backend:

- `LEADS_DB_PATH` — caminho do SQLite de leads (padrão `data/leads.db`).
- `CORS_ORIGINS` — origens permitidas, separadas por vírgula.

## Testes e build

```bash
cd backend && .venv/bin/python -m pytest -q   # 10 testes
cd frontend && npm run build                  # build de produção do Vite
```

Resultados na entrega (14/12/2026): **10 testes passando** e **build do
frontend concluído** (JS 239 kB / gzip 74 kB).

> Nota sobre a versão do Python: o alvo é **3.13.17**, fixado em
> `backend/.python-version` e no `backend/Dockerfile`
> (`python:3.13.17-slim`). O ambiente de desenvolvimento tinha Python
> 3.12.3, então os testes locais rodaram nele — o código não usa nada
> exclusivo de uma versão. Na verificação de 14/12/2026, a listagem oficial
> do Docker Hub já mostrava `3.13.18-slim` como tag corrente da linha 3.13;
> a 3.13.17 existiu, mas a tag exata não pôde ser confirmada na listagem
> atual. Se o pull falhar, troque a base para `python:3.13-slim` (o
> comentário no Dockerfile explica).

## Próximos passos para produção

1. **Dados reais da escola**: preços, modalidade por curso/turma, cargas
   horárias faltantes, WhatsApp e e-mail reais — preencher em
   `backend/app/data.py` e `frontend/.env`. Com preço publicado, o site
   iguala o card da concorrência e ganha no restante.
2. **Domínio e hospedagem**: apontar o domínio para o servidor, HTTPS
   (ex.: Caddy/Traefik ou o provedor), e decidir onde os leads ficam
   (SQLite serve para começar; depois, banco gerenciado + backup).
3. **Notificação de lead**: avisar a escola no WhatsApp/e-mail a cada novo
   interesse (hoje o lead só é salvo no banco).
4. **Conteúdo real**: fotos da escola/turmas, endereço, horários e
   depoimentos verdadeiros de alunos.
5. **SEO**: sitemap, páginas por curso indexáveis e Google Meu Negócio.
