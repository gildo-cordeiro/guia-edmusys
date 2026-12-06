# 4. Testes automatizados

!!! abstract "Nesta etapa"
    Você vai escrever seus primeiros testes automatizados com pytest, começando por uma função simples e chegando à API, e provar que as correções de segurança funcionam.

    <span class="ed-badge">Esforço: Médio</span> <span class="ed-badge">Antes: Etapa 3</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Testar à mão: abrir o navegador, clicar e conferir.
- O que cada rota deve responder: os status 201, 400, 403 e 404 foram escolhas suas.
- Escrever funções Python pequenas, como `_parse_data` e `_dia_para_date`.
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- O que é um teste automatizado e como o **pytest** encontra e roda.
- `assert`, o padrão **Preparar, Executar, Conferir** e **fixtures**.
- Testar uma função sozinha, depois a API inteira com um banco de teste.
</div>
</div>

## Por que importa

Hoje, para saber se algo quebrou, você abre o navegador e clica. Funciona, mas toma tempo, depende de você lembrar de testar tudo, e ninguém mais consegue repetir exatamente o que você fez.

Um **teste automatizado** é uma função que chama o seu código e confere o resultado. Você escreve uma vez e roda quantas vezes quiser, com um comando, em segundos. É isso que dá coragem para refatorar nas etapas 5 e 6: se quebrar, o teste avisa.

Esta etapa sobe em **dois degraus**: primeiro testar uma função sozinha, depois testar a API.

## Onde está no código

Ainda não existe nenhuma pasta `tests/` no Edmusys. Mas há funções perfeitas para começar, porque recebem um valor e devolvem outro, sem banco e sem HTTP:

- [`_dia_para_date`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L37-L41), que transforma "Segunda" numa data.
- [`_normalizar_lista_texto`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L33-L36), que transforma `["Segunda", "Quinta"]` em `"Segunda, Quinta"`.

??? question "Explique antes de mudar"
    1. Leia `_dia_para_date` e a constante `DATAS_REFERENCIA` logo acima dela. Que data a função devolve para `"Segunda"`? E se hoje for dezembro?
    2. Quando você muda um controller, como sabe hoje que não quebrou o cadastro, o login e a agenda ao mesmo tempo?

## Preparando o ambiente

**1. Instale as ferramentas** como dependências de desenvolvimento (elas não vão para produção):

```bash
uv add --dev pytest httpx  # (1)!
```

1. O **pytest** roda os testes. O **httpx** é usado pelo `TestClient` do FastAPI, no degrau 2.

**2. Diga ao pytest onde está o código.** No `pyproject.toml` da raiz do repositório, acrescente:

```toml
[tool.pytest.ini_options]
pythonpath = ["EdMusys"]        # (1)!
testpaths = ["EdMusys/tests"]   # (2)!
```

1. Faz o `import app...` funcionar nos testes, do mesmo jeito que funciona quando você roda `python -m app.main` de dentro de `EdMusys/`.
2. A pasta onde o pytest procura os testes.

**3. Crie a pasta `EdMusys/tests/`.** O pytest roda toda função cujo nome começa com `test_`, em arquivos cujo nome começa com `test_`.

## Degrau 1: seu primeiro teste

Crie `EdMusys/tests/test_agendamento_util.py`:

```python
from datetime import date

from app.controller.agendamento_controller import _dia_para_date


def test_converte_data_no_formato_iso():
    # Preparar
    texto = "2026-12-07"

    # Executar
    resultado = _dia_para_date(texto)

    # Conferir
    assert resultado == date(2026, 12, 7)  # (1)!


def test_segunda_vira_uma_segunda_feira():
    resultado = _dia_para_date("Segunda")
    assert resultado.weekday() == 0  # (2)!
```

1. `assert` é Python puro: "garanta que isto é verdade". Se for falso, o pytest marca o teste como falho e mostra os dois valores comparados.
2. `weekday()` devolve 0 para segunda-feira, 1 para terça, e assim por diante.

Todo teste tem as mesmas três partes, mesmo quando elas cabem numa linha: **preparar** os dados, **executar** o código e **conferir** o resultado. Na literatura em inglês, isso aparece como *Arrange, Act, Assert*.

Rode na raiz do repositório:

```bash
uv run pytest -v
```

```text
tests/test_agendamento_util.py::test_converte_data_no_formato_iso PASSED
tests/test_agendamento_util.py::test_segunda_vira_uma_segunda_feira PASSED
```

### Um teste que conta a verdade

Agora escreva o que a regra de negócio **realmente** espera: uma aula de segunda marcada hoje não pode cair numa data do passado.

```python
def test_aula_de_segunda_nao_fica_presa_no_passado():
    resultado = _dia_para_date("Segunda")
    assert resultado >= date.today()
```

```text
FAILED tests/test_agendamento_util.py::test_aula_de_segunda_nao_fica_presa_no_passado
E       assert datetime.date(2026, 11, 9) >= datetime.date(2026, 12, 6)
```

Esse `FAILED` é o teste fazendo o trabalho dele. Ele mostra, com prova, que toda aula de segunda é gravada como **9 de novembro de 2026**, para sempre. É o problema que a [etapa 5](05-modelagem.md#51-aula-semanal-nao-e-uma-data) resolve. Quando você mudar o modelo lá, troque este teste por um que confira o dia da semana gravado.

!!! tip "Teste vermelho primeiro"
    Ver o teste falhar antes da correção garante que ele testa alguma coisa. Um teste que nunca falhou pode estar passando por acaso.

## Degrau 2: testando a API

Para testar uma rota, o teste precisa de duas coisas: um **cliente** que faça requisições sem abrir o servidor, e um **banco** que comece vazio a cada teste, sem mexer no seu MySQL.

O pytest resolve isso com **fixtures**: funções que preparam algo e entregam para o teste. O teste só declara o nome da fixture como parâmetro, e o pytest chama a fixture antes. É a mesma ideia do `Depends` que você já usa no FastAPI.

Crie `EdMusys/tests/conftest.py`. O pytest carrega esse arquivo sozinho, e as fixtures dele ficam disponíveis em todos os testes da pasta:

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
    "sqlite://",  # (1)!
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,  # (2)!
)
TestingSession = sessionmaker(bind=engine, autoflush=False)


@pytest.fixture
def db():
    Base.metadata.create_all(bind=engine)  # (3)!
    session = TestingSession()
    yield session  # (4)!
    session.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db):  # (5)!
    app.dependency_overrides[get_db] = lambda: db  # (6)!
    yield TestClient(app)
    app.dependency_overrides.clear()
```

1. SQLite **em memória**: um banco que vive só enquanto o teste roda. Não precisa instalar nada, e não toca no seu MySQL.
2. Faz todas as conexões usarem o mesmo banco em memória. Sem isso, cada conexão veria um banco vazio diferente.
3. Cria as tabelas a partir dos seus modelos do SQLAlchemy.
4. Tudo antes do `yield` roda **antes** do teste; tudo depois roda **depois**, mesmo se o teste falhar. Assim cada teste começa com o banco limpo.
5. Uma fixture pode usar outra: `client` recebe `db`.
6. Troca o `get_db` das suas rotas pelo banco de teste, só durante o teste. Veja [Testing Dependencies with Overrides](https://fastapi.tiangolo.com/advanced/testing-dependencies/).

Agora os testes da API. Repare que eles recebem `client` como parâmetro, e o pytest entrega pronto:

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

Rode de novo com `uv run pytest -v`. Antes da correção da [etapa 3](03-seguranca.md), a saída fica assim:

```text
tests/test_seguranca.py::test_listar_alunos_sem_token_e_negado FAILED
tests/test_seguranca.py::test_primeiro_admin_pode_se_cadastrar PASSED
tests/test_seguranca.py::test_segundo_admin_sem_token_e_bloqueado PASSED

E   assert 200 == 401
```

O primeiro teste prova que a listagem está aberta. Quando você aplicar a correção da etapa 3, ele passa.

### O ciclo vermelho, verde, refatora

Os dois degraus seguiram o mesmo ritmo. Ele tem nome, e é o centro do **TDD** (*Test-Driven Development*, desenvolvimento guiado por testes):

```mermaid
flowchart LR
    V["🔴 Vermelho<br/>escreva um teste que falha"] --> G["🟢 Verde<br/>faça o mínimo para passar"]
    G --> R["🔵 Refatore<br/>melhore o código com o teste protegendo"]
    R --> V
```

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

<div class="ed-quiz" data-correta="2">
<p class="ed-quiz__pergunta">Um teste recebe <code>client</code> como parâmetro, mas ninguém chama a função passando esse valor. De onde ele vem?</p>
<div class="ed-quiz__opcoes"><button type="button">É uma variável global criada pelo FastAPI.</button><button type="button">O pytest cria um valor vazio para todo parâmetro.</button><button type="button">De uma fixture chamada <code>client</code>, que o pytest encontra no <code>conftest.py</code> e executa antes do teste.</button><button type="button">Do arquivo <code>.env</code>.</button></div>
<p class="ed-quiz__explicacao">💡 O pytest liga o nome do parâmetro ao nome da fixture. É a mesma ideia do <code>Depends</code> do FastAPI: você declara o que precisa, e o framework entrega.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] `pytest` configurado no `pyproject.toml` e rodando com `uv run pytest`
- [ ] Testes de função pura para `_dia_para_date` e `_normalizar_lista_texto`
- [ ] Consigo explicar `assert`, fixture e o padrão preparar, executar, conferir
- [ ] `tests/conftest.py` com banco em memória
- [ ] Pelo menos um teste para cada correção da etapa 3
- [ ] `uv run pytest` passando
- [ ] Como rodar os testes explicado no README
