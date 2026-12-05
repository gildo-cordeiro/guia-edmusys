# 2. Arrumando o repositório

!!! abstract "Nesta etapa"
    Você vai aprender a deixar o projeto fácil de instalar e entender: gerenciador de dependências, README, .gitignore e commits com um assunto só.

    <span class="ed-badge">Esforço: Pequeno</span> <span class="ed-badge">Antes: Etapa 1</span>

## Por que importa

O repositório é a porta de entrada do projeto. Quem chega (um colega, um recrutador, você daqui a seis meses) precisa conseguir entender e rodar o projeto sem perguntar nada a ninguém.

## Onde está no código

- Não há `README.md` nem nenhum arquivo dizendo quais bibliotecas o projeto usa (`requirements.txt` ou `pyproject.toml`).
- Não há `.gitignore`, e arquivos `__pycache__/*.pyc` foram commitados.
- Arquivos binários na raiz: `src.7z` e um PNG de 1,6 MB.
- Dois scripts SQL diferentes (`edmusys.sql` e `edmusys DB atual.sql`).

## Gerenciador de dependências

Esta é a parte mais importante da etapa, então vamos com calma.

### O problema: "na minha máquina funciona"

O Edmusys usa bibliotecas que não vêm com o Python: FastAPI, SQLAlchemy, PyMySQL, python-jose, passlib. Hoje elas estão instaladas **no seu computador** e em nenhum outro lugar. Quem clona o repositório não sabe:

- **quais** bibliotecas instalar;
- **quais versões** você usou;
- **se** elas vão brigar com outros projetos instalados na mesma máquina.

!!! example "Um caso real, que pode acontecer com o Edmusys"
    O Edmusys usa `passlib` para gerar o hash das senhas, e o `passlib` usa a biblioteca `bcrypt` por baixo. Em 2025 saiu o `bcrypt` 5.0, que passou a recusar senhas com mais de 72 bytes. O `passlib` 1.7.4 faz um teste interno com uma senha maior que isso e **quebra ao gerar qualquer hash**.

    Se você instalou o `bcrypt` antes disso, o login funciona. Quem instalar hoje, sem versão fixada, recebe o 5.x e o cadastro de alunos para de funcionar. Mesmo código, resultados diferentes. Fixar versões evita exatamente isso.

### Os três conceitos

<div class="grid cards" markdown>

-   :material-package-variant-closed:{ .lg .middle } **Ambiente virtual**

    Uma pasta (`.venv/`) com um Python e bibliotecas **só deste projeto**. O Edmusys pode usar FastAPI 0.115 enquanto outro projeto usa outra versão, sem conflito.

-   :material-file-document-edit:{ .lg .middle } **Manifesto**

    Lista as dependências **diretas**, aquelas que você importa no código, com uma faixa de versões aceitas. Ex.: `fastapi>=0.115`.

-   :material-lock:{ .lg .middle } **Lockfile**

    Gerado pela ferramenta. Registra a versão **exata** de **todas** as dependências, inclusive as das dependências. É o que garante que todo mundo instala a mesma coisa.

</div>

As dependências que você não importa, mas que suas bibliotecas precisam, são as **transitivas**. Você pede o FastAPI e ele traz o Starlette e o Pydantic junto:

```mermaid
flowchart LR
    E[Edmusys] --> F[fastapi]
    E --> S[sqlalchemy]
    E --> P[passlib]
    F --> ST[starlette]
    F --> PY[pydantic]
    P --> B["bcrypt<br/>(precisa ser &lt; 5)"]
    style B fill:#fdecea,stroke:#c0392b
```

O manifesto lista só a primeira coluna. O lockfile lista tudo.

!!! tip "Você já conhece isso de outras linguagens"
    É a mesma ideia do `package.json` + `package-lock.json` no JavaScript, ou do `pom.xml` no Java com Maven.

### As opções em Python

| | pip + venv + requirements.txt | Poetry | uv |
|---|---|---|---|
| Já vem com o Python | ✅ | ❌ | ❌ |
| Cria o ambiente virtual | Manual (`python -m venv`) | ✅ | ✅ |
| Manifesto | `requirements.txt` | `pyproject.toml` | `pyproject.toml` |
| Lockfile de verdade | ❌ (`pip freeze` é uma aproximação) | ✅ `poetry.lock` | ✅ `uv.lock` |
| Separa dependências de desenvolvimento | Manual (dois arquivos) | ✅ | ✅ |
| Instala a versão do Python | ❌ | ❌ | ✅ |
| Velocidade | Normal | Normal | Muito rápido |

**Recomendação para o Edmusys: uv.** Ele usa o `pyproject.toml`, que é o padrão oficial do Python para descrever projetos ([PEP 621](https://peps.python.org/pep-0621/)), gera lockfile e resolve o ambiente virtual sozinho. Entender o pip continua importante, porque tudo isso é construído em cima dele, então os dois caminhos estão abaixo.

### Passo a passo no Edmusys

=== ":material-lightning-bolt: Com uv (recomendado)"

    **1. Instale o uv** ([instruções oficiais](https://docs.astral.sh/uv/getting-started/installation/)):

    ```bash
    # Linux / macOS
    curl -LsSf https://astral.sh/uv/install.sh | sh

    # Windows (PowerShell)
    powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
    ```

    **2. Inicie o projeto** na raiz do repositório:

    ```bash
    uv init --bare --name edmusys  # (1)!
    uv python pin 3.12             # (2)!
    ```

    1. `--bare` cria só o `pyproject.toml`, sem arquivos de exemplo.
    2. Grava a versão do Python em `.python-version`. Se ela não estiver instalada, o uv baixa sozinho.

    **3. Adicione as dependências diretas:**

    ```bash
    uv add fastapi "uvicorn[standard]" sqlalchemy pymysql \
           "python-jose[cryptography]" "passlib[bcrypt]" "bcrypt<5"
    uv add --dev pytest httpx  # (1)!
    ```

    1. Dependências de **desenvolvimento**: só quem programa precisa delas, o servidor de produção não.

    O uv cria a `.venv/`, resolve as versões e grava tudo em `pyproject.toml` e `uv.lock`.

    **4. Rode o projeto sem ativar nada:**

    ```bash
    cd EdMusys
    uv run python -m app.main
    uv run pytest
    ```

    **5. Quem clonar o repositório roda um comando só:**

    ```bash
    uv sync
    ```

=== ":material-language-python: Com pip + venv"

    **1. Crie e ative o ambiente virtual:**

    ```bash
    python -m venv .venv
    source .venv/bin/activate      # Windows: .venv\Scripts\activate
    ```

    **2. Escreva o `requirements.txt` à mão**, só com as dependências diretas:

    ```text
    fastapi>=0.115
    uvicorn[standard]>=0.30
    sqlalchemy>=2.0
    pymysql>=1.1
    python-jose[cryptography]>=3.3
    passlib[bcrypt]>=1.7.4
    bcrypt<5
    ```

    **3. Instale:**

    ```bash
    pip install -r requirements.txt
    ```

    !!! warning "Por que não usar só `pip freeze > requirements.txt`?"
        O `pip freeze` lista **tudo** o que está instalado no ambiente, inclusive bibliotecas que você testou e esqueceu. Use para conferir versões, não como manifesto.

O `pyproject.toml` gerado pelo uv fica parecido com este:

```toml
[project]
name = "edmusys"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "bcrypt<5",
    "fastapi>=0.115",
    "passlib[bcrypt]>=1.7.4",
    "pymysql>=1.1",
    "python-jose[cryptography]>=3.3",
    "sqlalchemy>=2.0",
    "uvicorn[standard]>=0.30",
]

[dependency-groups]
dev = [
    "httpx>=0.27",
    "pytest>=8",
]
```

### O que vai para o Git

| Arquivo | Vai para o Git? | Por quê |
|---|---|---|
| `pyproject.toml` | ✅ Sim | É o manifesto |
| `uv.lock` | ✅ Sim | Garante as mesmas versões para todos |
| `.python-version` | ✅ Sim | Diz qual Python o projeto usa |
| `.venv/` | ❌ Não | É gerado na máquina de cada um, e pode ter centenas de MB |

### Comandos do dia a dia

| Quero... | uv | pip |
|---|---|---|
| Instalar tudo depois de clonar | `uv sync` | `pip install -r requirements.txt` |
| Adicionar uma biblioteca | `uv add nome` | `pip install nome` e editar o arquivo à mão |
| Remover uma biblioteca | `uv remove nome` | `pip uninstall nome` e editar o arquivo à mão |
| Atualizar as versões travadas | `uv lock --upgrade` | Editar o arquivo e reinstalar |
| Rodar algo no ambiente | `uv run comando` | Ativar a `.venv` e rodar |

!!! question "Exercício"
    1. Configure o uv no Edmusys seguindo o passo a passo.
    2. Apague a pasta `.venv/` e rode `uv sync`. O projeto volta a funcionar?
    3. Abra o `uv.lock` e procure o `starlette`. Ele está lá mesmo sem você ter pedido. Por quê?
    4. Tire o `"bcrypt<5"` do `pyproject.toml`, rode `uv sync` e tente cadastrar um aluno. Depois explique o que aconteceu.

## O que fazer

**1. Configure o gerenciador de dependências** seguindo o [passo a passo acima](#passo-a-passo-no-edmusys).

**2. Crie o `.gitignore`:**

```gitignore
__pycache__/
*.pyc
.venv/   # ambiente virtual: cada um gera o seu
.env
```

E remova do Git os arquivos que já foram commitados:

```bash
git rm -r --cached EdMusys/app/**/__pycache__
```

**3. Escreva o `README.md`.** Inclua o que o projeto faz, como instalar, como rodar e os usuários de teste. Um esqueleto:

```markdown
# EdMusys

Sistema de gestão para escolas de música (FastAPI + MySQL).

## Como rodar

1. Crie o banco rodando `database/schema.sql` no MySQL.
2. Instale o [uv](https://docs.astral.sh/uv/).
3. `uv sync` (instala o Python certo e todas as dependências)
4. Dentro de `EdMusys/`: `uv run python -m app.main`
5. Acesse http://127.0.0.1:8080 (documentação da API em /docs).

## Usuários de teste
...
```

**4. Organize os arquivos soltos.** Mova o SQL atual para `database/schema.sql` e apague o antigo (o Git guarda o histórico). Imagens de referência podem ir para `docs/`. O `src.7z` provavelmente não precisa estar no repositório.

=== ":material-close-circle: Antes"

    ```text
    Edmusys/
    ├── edmusys DB atual.sql
    ├── edmusys.sql
    ├── Landing EdMusys_ Login e Gestão Musical(tentar ...).png
    ├── src.7z
    └── EdMusys/
        └── app/
            └── __pycache__/main.cpython-313.pyc
    ```

=== ":material-check-circle: Depois"

    ```text
    Edmusys/
    ├── README.md
    ├── requirements.txt
    ├── .gitignore
    ├── .env.example
    ├── database/
    │   └── schema.sql
    ├── docs/
    │   └── landing-referencia.png
    └── EdMusys/
        └── app/
    ```

**5. Commits com um assunto só.** Uma boa mensagem diz **o que** o commit faz, no imperativo, e cabe numa linha.

=== ":material-close-circle: Antes"

    ```text
    f4d74ff Update print statement from 'Hello' to 'Goodbye'
    ff9c13b Enhance theming and dark mode styles in CSS
    16a38db Initialize 'edmusys' database and create tables
    ```

    Mensagens genéricas, e às vezes um commit mistura CSS, banco e JavaScript.

=== ":material-check-circle: Depois"

    ```text
    a1b2c3d Adiciona requirements.txt
    d4e5f6a Remove arquivos .pyc do repositório
    b7c8d9e Exige token de admin para listar alunos
    ```

    Cada commit tem um assunto só. Se der problema, dá para desfazer só aquele.

!!! tip "Dica"
    Antes de commitar, rode `git diff --staged` e leia o que vai entrar. Se precisar de "e" para descrever o commit ("adiciona X **e** corrige Y"), provavelmente são dois commits.

## Checklist

- [ ] Consigo explicar ambiente virtual, manifesto, lockfile e dependência transitiva
- [ ] `pyproject.toml` e `uv.lock` no Git, com `bcrypt<5` fixado
- [ ] `.venv/` apagada e recriada com `uv sync`, e o projeto rodou
- [ ] `.gitignore` criado e `.pyc` removidos do repositório
- [ ] `README.md` explica como rodar do zero
- [ ] Um único script SQL, em uma pasta própria
