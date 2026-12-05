# 4. Testes automatizados

!!! abstract "Nesta etapa"
    Você vai aprender a escrever testes automatizados com pytest e provar que as correções de segurança funcionam.

    <span class="ed-badge">Esforço: Médio</span> <span class="ed-badge">Antes: Etapa 3</span>

## Por que importa

```mermaid
flowchart LR
    V["🔴 Vermelho<br/>escreva um teste que falha"] --> G["🟢 Verde<br/>faça o mínimo para passar"]
    G --> R["🔵 Refatore<br/>melhore o código com o teste protegendo"]
    R --> V
```

Hoje, para saber se algo quebrou, você precisa abrir o navegador e clicar. Com testes, um comando confere tudo em segundos, e você ganha coragem para refatorar nas etapas 5 e 6.

Um bom primeiro objetivo: **provar com testes que as correções da etapa 3 funcionam**.

## O que fazer

**1. Instale as ferramentas** como dependências de desenvolvimento (elas não vão para produção):

```bash
uv add --dev pytest httpx
```

**2. Use um banco SQLite em memória nos testes.** O FastAPI permite trocar uma dependência (`get_db`) só durante o teste:

```python
# tests/conftest.py
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSession = sessionmaker(bind=engine, autoflush=False)


@pytest.fixture
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSession()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db):
    app.dependency_overrides[get_db] = lambda: db
    yield TestClient(app)
    app.dependency_overrides.clear()
```

**3. Escreva os primeiros testes:**

```python
# tests/test_seguranca.py
def test_listar_alunos_sem_token_e_negado(client):
    resp = client.get("/api/alunos")
    assert resp.status_code == 401


def test_primeiro_admin_pode_se_cadastrar(client):
    resp = client.post("/api/admins", json={
        "nome": "Admin", "email": "admin@teste.com",
        "cpf": "123.456.789-09", "senha": "senhaforte123",
    })
    assert resp.status_code == 201


def test_segundo_admin_sem_token_e_bloqueado(client):
    dados = {"nome": "A", "email": "a@teste.com", "cpf": "123.456.789-09", "senha": "senhaforte123"}
    client.post("/api/admins", json=dados)
    outro = {**dados, "email": "b@teste.com", "cpf": "987.654.321-00"}
    assert client.post("/api/admins", json=outro).status_code == 403
```

O primeiro teste vai **falhar** com o código atual. Isso é bom: ele prova o problema da etapa 3. Quando você corrigir, ele passa.

**4. Rode** dentro de `EdMusys/` (o `uv run` usa o ambiente do projeto, sem precisar ativar a `.venv`):

```bash
uv run pytest -v
```

Antes da correção da etapa 3, a saída fica assim:

```text
tests/test_seguranca.py::test_listar_alunos_sem_token_e_negado FAILED
tests/test_seguranca.py::test_primeiro_admin_pode_se_cadastrar PASSED
tests/test_seguranca.py::test_segundo_admin_sem_token_e_bloqueado PASSED

E   assert 200 == 401
```

Esse `FAILED` é o teste fazendo o trabalho dele: mostrando, com prova, que a listagem está aberta.

## Ideias de próximos testes

- Login com e-mail e com CPF (com e sem pontuação).
- Aluno logado não consegue ver dados de outro aluno.
- Não é possível agendar dois horários iguais para o mesmo professor (depois da etapa 5).

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Por que usar SQLite em memória nos testes?</p>
<div class="ed-quiz__opcoes"><button type="button">Porque é mais seguro que MySQL em produção.</button><button type="button">Para cada teste começar com um banco limpo e rápido, sem depender do MySQL instalado.</button><button type="button">Porque o FastAPI só funciona com SQLite.</button><button type="button">Para os testes nunca falharem.</button></div>
<p class="ed-quiz__explicacao">💡 Testes precisam ser rápidos, isolados e repetíveis. O dependency_overrides troca o banco só durante o teste.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Você escreveu um teste e ele falhou antes da correção. Isso é...</p>
<div class="ed-quiz__opcoes"><button type="button">Um problema: teste bom sempre passa.</button><button type="button">Esperado: o teste prova que o defeito existe (fase vermelha).</button><button type="button">Sinal de que o pytest está mal instalado.</button><button type="button">Motivo para apagar o teste.</button></div>
<p class="ed-quiz__explicacao">💡 No ciclo vermelho, verde e refatora, ver o teste falhar primeiro garante que ele realmente testa alguma coisa.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Qual comando roda os testes com uv?</p>
<div class="ed-quiz__opcoes"><button type="button">uv test</button><button type="button">uv run pytest</button><button type="button">pytest --uv</button><button type="button">python uv pytest</button></div>
<p class="ed-quiz__explicacao">💡 <code>uv run</code> executa qualquer comando dentro do ambiente virtual do projeto.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] `tests/conftest.py` com banco em memória
- [ ] Pelo menos um teste para cada correção da etapa 3
- [ ] `uv run pytest` passando
- [ ] Como rodar os testes explicado no README
