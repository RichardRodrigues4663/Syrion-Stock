# SYRION Stock — Front-end

Interface web do **SYRION Stock**, o módulo de gestão de estoque do ecossistema SYRION.

Este repositório contém **apenas o front-end**. Os dados vêm de uma API Express + MySQL
que roda em separado, e o **backend é a fonte oficial do contrato de dados**: o front-end
se adapta a ele, sem mappers, adapters ou modelos intermediários.

---

## 1. Como o projeto funciona hoje

O front-end é uma SPA em React que consome a API do SYRION Stock e mostra o inventário
em cinco telas:

| Rota | Tela | Dados usados |
| --- | --- | --- |
| `/` | Dashboard | `GET /api/dashboard`; sem ela, produtos e movimentações da sessão |
| `/produtos` | Produtos (CRUD real) | `GET`, `POST`, `PUT`, `DELETE` na API |
| `/categorias` | Categorias (somente leitura) | campo `categoria` dos produtos |
| `/movimentacoes` | Movimentações (somente sessão) | lista em memória, sem gravação |
| `/reposicao` | Central de reposição | cálculo local sobre os produtos da API |

Fluxo de dados:

1. `StockProvider` carrega a primeira página (`GET /api/paginarProdutos?page=1&limit=50`) quando a aplicação inicia.
2. A primeira página fica em um estado compartilhado, exposto por `useStock()`, e alimenta
   Dashboard, barra lateral e categorias.
3. A tela de Produtos usa `usePagedProducts`, com estado próprio de `page` e `limit`. A
   paginação é feita no backend, porque carregar todo o catálogo travaria a tela. Trocar de
   página não muda os números das outras telas.
4. Cada escrita (criar, editar, excluir) chama a API e recarrega a página atual. Editar e
   excluir **conferem o resultado na página recarregada** antes de concluir. Se o registro
   não aparecer, a operação é tratada como erro.
5. Categorias, totais, valor de estoque, prioridade de reposição e situação de estoque
   são **calculados no navegador** a partir dos dados do backend.
6. O Dashboard tenta `GET /api/dashboard`, que devolve os totais do catálogo inteiro
   (`useDashboard`). Se a rota falhar ou vier sem `estoque`, a tela usa a primeira página
   de produtos, sem mostrar erro. A rota responde `estoque`, `categorias` e `reposicao`.
   Fluxo do mês, tendência e atividade recente continuam vindo das movimentações da
   sessão, porque ainda não existe tabela de movimentações.

O estoque definitivo é sempre o valor que o backend devolve em `EstoqueAtual`. Nenhuma
tela calcula estoque "oficial" por conta própria.

---

## 2. Requisitos

- Node.js 20 ou superior
- npm
- Backend do SYRION Stock em execução (Express, porta `3000` por padrão)

---

## 3. Como rodar

```bash
# 1. instalar dependências
npm install

# 2. configurar a URL da API
cp .env.example .env
# edite .env e informe a base da API, incluindo o prefixo /api

# 3. subir o front-end em modo desenvolvimento
npm run dev
```

`.env`:

```
VITE_API_URL=http://localhost:3000/api
```

O prefixo `/api` faz parte da base. Um valor errado gera erro HTTP 404 na primeira carga.

Scripts disponíveis:

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento do Vite (porta `5173`) |
| `npm run build` | build de produção em `dist/` |
| `npm run preview` | serve o build localmente |
| `npm run lint` | análise estática com ESLint |

Backend (fora deste repositório):

```bash
cd ../backend
node server.js     # sobe em http://localhost:3000
```

Não existe `npm start` no backend; o ponto de entrada é `server.js`.

> O arquivo `.env` não está no `.gitignore`. Não versione esse arquivo.

---

## 4. Contrato da API

Campos oficiais de um produto, exatamente como o backend devolve:

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | number | chave primária, usada em editar e excluir |
| `nome` | string | obrigatório |
| `SKU` | string | obrigatório e único (o backend responde `409` se repetir) |
| `categoria` | string | texto livre, não existe tabela de categorias |
| `unidade` | string | `UN`, `CX`, `KG`, `L`, `PCT` |
| `localizacao` | string | opcional |
| `cstUnit` | number (string no JSON) | custo unitário |
| `PrecoVenda` | number (string no JSON) | preço de venda |
| `EstoqueAtual` | number | estoque atual |
| `EstoqueMin` | number | ponto de reposição |

Rotas existentes:

| Método | Rota | Corpo | Resposta |
| --- | --- | --- | --- |
| `GET` | `/api/paginarProdutos?page=1&limit=50` | — | `{ produtos, total, page, limit }`; é a rota que a tela usa |
| `GET` | `/api/dashboard` | — | `{ estoque, categorias, reposicao }` com os totais do catálogo completo; o front já lê com fallback |
| `GET` | `/api/buscarProdutos` | — | todos os produtos, sem paginação |
| `POST` | `/api/criarProduto` | produto completo (sem `id`) | `201` com texto de confirmação |
| `PUT` | `/api/atualizarProduto` | produto completo + `id` | `200 { mensagem }` |
| `DELETE` | `/api/excluirProduto` | `{ id }` | `200` com texto; `404` se não existir |
| `POST` | `/api/produtos/importar` | array de produtos | `201 { mensagem, quantidade }` — existe no backend, o front-end ainda não usa |

Detalhes importantes:

- O **id da exclusão vai no corpo** da requisição `DELETE`, não na URL. O backend lê
  `req.body.id`.
- Erros voltam como `{ mensagem }` ou `{ erro }`; o cliente lê os dois campos.
- `PrecoVenda` e `cstUnit` chegam como string (`"69.90"`). Os componentes convertem para
  número na exibição e no cálculo.
- O backend **não** tem rotas de categoria, de movimentação nem de solicitação de compra.

---

## 5. O que está ativo e o que está desativado

### Ativo

- **Produtos**: listar, buscar por nome/SKU, filtrar por categoria e situação, criar,
  editar e **excluir** (com confirmação e com o id enviado no corpo do `DELETE`).
- **Dashboard**: valor em estoque, total de unidades, produtos ativos, itens abaixo do
  mínimo, gráficos de fluxo e de valor por categoria, tabela de reposição prioritária.
  Usa os totais de `GET /api/dashboard` quando a rota responde. O gráfico de fluxo e a
  atividade recente usam as movimentações da sessão, que ainda não ficam no banco.
- **Categorias**: cards com quantidade de produtos, unidades, valor e participação no
  estoque, gerados a partir do campo `categoria`.
- **Reposição**: seleção de itens abaixo do mínimo, sugestão de compra e protocolo de
  solicitação **gerado apenas na tela**.
- **Assistente (SYRION Intelligence)**: responde em linguagem natural com dados reais do
  inventário e desenha tabelas, métricas e gráficos na conversa.

### Desativado de propósito

Estes controles aparecem na interface, mas ficam `disabled`, com aviso curto na tela:

- **Nova categoria**, **editar** e **excluir** categoria: dependem de rotas que o backend
  ainda não tem. As categorias são derivadas dos produtos, então não há o que persistir.
- O aviso fica em `src/pages/CategoriesPage/CategoriesPage.jsx`.

### Somente sessão (não grava no banco)

- **Movimentações**: `registerMovement` em `src/services/movementService.js` valida a
  operação (produto, quantidade, estoque suficiente) e devolve o registro da movimentação,
  mas **não altera** `EstoqueAtual`. O histórico existe só na memória da aba. A tela mostra
  um aviso sobre isso.

### Simulado no navegador

- **Assistente**: o backend não tem rota de assistente, então `respondToMessage` em
  `src/features/assistant/services/mockAssistant.js` monta a resposta no navegador com os
  dados que já vieram da API. Não há streaming nem requisição de IA. A conversa é única e o
  botão de nova conversa apenas limpa as mensagens. Quando a rota existir, basta trocar
  essa função por uma chamada HTTP: os componentes não mudam.

---

## 6. Estrutura

```
src/
├── main.jsx                  # bootstrap: Bootstrap CSS, providers e roteador
├── routes/                   # rotas (createBrowserRouter) e navegação lateral
├── context/
│   ├── StockProvider.jsx     # fonte única de estado: produtos, categorias, movimentações
│   ├── stockContext.js       # contexto exportado
│   └── AssistantHost.jsx     # passa a cópia dos dados para o assistente
├── services/
│   ├── apiClient.js          # base URL, JSON, leitura de erro do backend
│   ├── productService.js     # contrato de produtos (listar, criar, editar, excluir)
│   └── movementService.js    # validação de movimentação, sem persistência
├── hooks/useStock.js         # atalho para o StockProvider
├── pages/                    # Dashboard, Produtos, Categorias, Movimentações, Reposição
├── components/
│   ├── Layout/               # AppLayout, Sidebar, Topbar, PageHeader
│   ├── Ui/                   # Button, Modal, DataTable, Field, StateNotice, ConfirmDialog...
│   ├── Products/             # ProductFormModal
│   ├── Movements/            # MovementFormModal
│   ├── Dashboard/            # gráficos, tabelas e listas do painel
│   └── Replenishment/        # resumo do pedido
├── features/assistant/       # SYRION Intelligence (chat, cards, respostas locais)
│   ├── context/AssistantContext.jsx  # painel aberto, mensagens e página atual
│   ├── services/mockAssistant.js     # respostas montadas no navegador
│   └── components/                   # dock, painel, bolhas, cards, sugestões
├── utils/                    # formatação e cálculos de estoque
└── styles/                   # tokens e estilos globais
```

Regras de arquitetura seguidas no projeto:

- Componentes não chamam `fetch` diretamente. Toda chamada passa por `services/`.
- Toda escrita passa pelo `StockProvider`, que atualiza o estado com a lista confirmada.
- Os nomes dos campos no código são os do backend (`nome`, `SKU`, `EstoqueAtual`...).
- Nenhum endpoint, rota ou persistência é inventado. Se o backend não oferece, a interface
  avisa e o controle fica desativado.
- O layout usa Bootstrap 5 e classes próprias com prefixo `sy-`, mantendo o design e a
  responsividade.

Padrões de código do projeto:

- Identificadores em inglês curto (`createProduct`, `getStockStatus`); textos da interface
  em português.
- `useState` para estado local e `useEffect` só para carga de dados e eventos do navegador.
  Sem `useMemo` nas páginas: as listas têm 100 itens e o cálculo é barato.
- Sem bibliotecas além de React, React Router, Bootstrap e Chart.js.
- Uma função por responsabilidade: a página filtra, o service chama a API, o provider
  guarda o resultado.

---

## 7. Situação atual do backend (pontos de atenção)

- O controller de criação responde `201` com o resultado do model. Quando o model engole o
  erro, a resposta pode vir sem informação útil; por isso o front-end confirma cada
  escrita com uma nova consulta.
- Modelos de escrita retornam o erro em vez de lançar exceção em alguns casos
  (`criarProdutoModels`, `atualizarProdutoModels`), o que pode esconder falhas do banco.
- Não há rotas de categoria, movimentação, ajuste de estoque ou solicitação de compra.
- O servidor precisa ser reiniciado depois de mudanças nas rotas. Se a interface receber
  `404` em `/api/...`, verifique se o backend em execução é anterior à refatoração dos
  caminhos.

---

## 8. Estimativas e cálculos no front-end

Todos em `src/utils/inventory.js`, sempre sobre os dados da API:

- **Situação**: `out` (estoque ≤ 0), `critical` (≤ mínimo), `attention` (≤ 125% do
  mínimo), `healthy` (acima disso).
- **Valor em estoque**: `EstoqueAtual × cstUnit`.
- **Sugestão de compra**: `max(mínimo × 2, mínimo + 10) − EstoqueAtual`, mínimo 1 unidade.
- **Prioridade**: crítica (sem estoque ou ≤ 50% do mínimo), alta (≤ mínimo), média.
- **Categorias**: nomes únicos do campo `categoria`, ordenados, com cor fixa por posição.

---

## 9. Status

🚧 **Em desenvolvimento.**

O front-end já opera com dados reais do backend para produtos (listar, criar, editar e
excluir). Categorias, movimentações e reposição dependem de rotas que ainda não existem no
backend e estão marcadas na interface.

---

## Ecossistema SYRION

O SYRION Stock integra a visão de um ecossistema de soluções tecnológicas sob a identidade
SYRION, com integração prevista entre sistemas, dados e inteligência artificial.

---

**SYRION — Think. Understand. Execute.**
