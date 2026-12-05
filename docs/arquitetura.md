# Arquitetura

## Stack

| Camada | Tecnologia |
|---|---|
| API | Python + [FastAPI](https://fastapi.tiangolo.com/) |
| Acesso ao banco | [SQLAlchemy](https://docs.sqlalchemy.org/) (ORM) + PyMySQL |
| Banco | MySQL |
| Autenticação | JWT (`python-jose`) + bcrypt (`passlib`) |
| Frontend | HTML, CSS e JavaScript puro, servidos pelo próprio FastAPI |

## Estrutura de pastas

```text
EdMusys/
├── app/
│   ├── main.py            # cria o app, usuários de teste, CORS, rotas e arquivos estáticos
│   ├── database.py        # conexão com o banco e get_db()
│   ├── core/
│   │   ├── security.py    # hash de senha e JWT
│   │   └── deps.py        # dependência que lê o usuário do token
│   ├── controller/        # rotas HTTP: auth, admin, aluno, professor, agendamento
│   ├── services/          # regras de negócio (hoje só o login usa)
│   ├── repositories/      # acesso ao banco (quase não usado)
│   └── models/            # db_models.py (tabelas) + schemas Pydantic
└── view/                  # páginas HTML, css/ e js/
```

## As camadas

A estrutura de pastas mostra uma intenção muito boa: separar o código em camadas.

```mermaid
flowchart LR
    F[Frontend JS] -->|HTTP + JWT| C[Controller]
    C --> S[Service]
    S --> R[Repository]
    R --> DB[(MySQL)]
```

- **Controller**: recebe a requisição, valida o formato e devolve a resposta. Não deveria ter regra de negócio.
- **Service**: as regras ("um professor não pode ter duas aulas no mesmo horário").
- **Repository**: as consultas ao banco.

Hoje **só o login segue esse caminho** ([`auth_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/auth_controller.py) chama [`auth_service.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/services/auth_service.py)). Os controllers de aluno, professor e agendamento fazem tudo sozinhos. Compare os dois arquivos lado a lado, essa diferença é o assunto da [etapa 5](trilha/05-camadas.md).

## Frontend

Cada tela é um HTML com um arquivo JS que monta a interface usando template strings e `innerHTML`.

| Página | Script | Para quem |
|---|---|---|
| `landing_page_edmusys.html` | `homepage.js`, `landing_page.js` | Login |
| `cadastro.html` | `cadastro.js` | Primeiro administrador |
| `index.html` | `script.js` (≈1.400 linhas) | Painel do admin |
| `portal_aluno.html` | `portal_aluno.js` | Aluno |
| `portal_professor.html` | `portal_professor.js` | Professor |

O `auth.js` protege as páginas checando se existe um token no `localStorage`.
