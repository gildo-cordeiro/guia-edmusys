# 2. Arrumando o repositório

!!! abstract "Nesta etapa"
    Você vai aprender a deixar o projeto fácil de instalar e entender: gerenciador de dependências, README, .gitignore e commits com um assunto só.

    <span class="ed-badge">Esforço: Pequeno</span> <span class="ed-badge">Antes: Etapa 1</span>

## :material-youtube: Assista

Aulas do Gustavo Guanabara (Curso em Vídeo) para acompanhar esta etapa. Use as abas para trocar de vídeo.

=== "Curso de Git e GitHub"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/videoseries?list=PLHz_AreHm4dm7ZULPAmadvNhH6vk9oNZA" title="Curso de Git e GitHub" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    Playlist completa do Curso em Vídeo: repositório, commits, branches e GitHub, do zero. O curso usa o GitHub Desktop, sem terminal; os comandos equivalentes estão nesta página. [Abrir no YouTube](https://www.youtube.com/playlist?list=PLHz_AreHm4dm7ZULPAmadvNhH6vk9oNZA){ target=_blank }

=== "Python #08: Utilizando módulos"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/oOUyhGNib2Q" title="Python #08: Utilizando módulos" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    O que são módulos e bibliotecas externas do PyPI. Ajuda a entender por que precisamos de um gerenciador de dependências. [Abrir no YouTube](https://www.youtube.com/watch?v=oOUyhGNib2Q){ target=_blank }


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

### A ferramenta: uv

No Edmusys vamos usar o **[uv](https://docs.astral.sh/uv/)**. Ele faz sozinho as três coisas acima: cria o ambiente virtual, mantém o manifesto (`pyproject.toml`) e gera o lockfile (`uv.lock`).

<div class="grid cards ed-2col" markdown>

-   :material-console:{ .lg .middle } **Um comando para tudo**

    `uv add` instala, atualiza o manifesto e o lockfile de uma vez. Nada de editar arquivo à mão.

-   :material-lock-check:{ .lg .middle } **Lockfile de verdade**

    O `uv.lock` trava todas as versões, inclusive as transitivas. Todo mundo instala exatamente o mesmo.

-   :material-language-python:{ .lg .middle } **Instala o Python certo**

    Se a versão do projeto não estiver na máquina, o uv baixa. Acabou o "aqui é 3.11, aí é 3.13".

-   :material-lightning-bolt:{ .lg .middle } **Padrão oficial e rápido**

    Usa o `pyproject.toml` ([PEP 621](https://peps.python.org/pep-0621/)), o formato oficial do Python, e instala em segundos.

</div>

!!! info "Outras ferramentas que você vai encontrar"
    - **pip + venv + requirements.txt:** já vêm com o Python e aparecem em muitos tutoriais e projetos antigos. Não têm lockfile de verdade e você precisa ativar o ambiente e editar o `requirements.txt` à mão. O uv é construído sobre os mesmos conceitos.
    - **Poetry:** também usa `pyproject.toml` e tem lockfile (`poetry.lock`). É popular, mas mais lento e não instala o Python.

    Vale saber que existem, mas no Edmusys o caminho é um só: **uv**.

### Passo a passo no Edmusys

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

| Quero... | Comando |
|---|---|
| Instalar tudo depois de clonar | `uv sync` |
| Adicionar uma biblioteca | `uv add nome` |
| Adicionar uma biblioteca só de desenvolvimento | `uv add --dev nome` |
| Remover uma biblioteca | `uv remove nome` |
| Atualizar as versões travadas | `uv lock --upgrade` |
| Ver a árvore de dependências | `uv tree` |
| Rodar algo no ambiente | `uv run comando` |

!!! tip "Grave isto"
    Clonou um projeto com uv? **`uv sync`**. Precisa de uma biblioteca nova? **`uv add`**. Vai rodar algo? **`uv run`**. Esses três comandos resolvem 90% do dia a dia.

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

!!! tip "Antes da etapa 3"
    Leia [Frameworks](../fundamentos/frameworks.md). Você vai entender como o FastAPI, o Pydantic e o SQLAlchemy funcionam, e isso facilita muito as próximas etapas.

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Para que serve o lockfile (uv.lock)?</p>
<div class="ed-quiz__opcoes"><button type="button">Para impedir que outras pessoas editem o projeto.</button><button type="button">Para registrar as versões exatas de todas as dependências, inclusive as transitivas.</button><button type="button">Para guardar as senhas do banco.</button><button type="button">Para listar só as bibliotecas que você importa.</button></div>
<p class="ed-quiz__explicacao">💡 O manifesto lista as dependências diretas com faixas de versão. O lockfile trava tudo, para todo mundo instalar exatamente o mesmo.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="2">
<p class="ed-quiz__pergunta">Qual destes NÃO deve ir para o Git?</p>
<div class="ed-quiz__opcoes"><button type="button">pyproject.toml</button><button type="button">uv.lock</button><button type="button">.venv/</button><button type="button">.python-version</button></div>
<p class="ed-quiz__explicacao">💡 A .venv/ é gerada na máquina de cada pessoa com <code>uv sync</code> e pode ter centenas de MB.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="2">
<p class="ed-quiz__pergunta">Qual mensagem de commit segue as boas práticas?</p>
<div class="ed-quiz__opcoes"><button type="button">Ajustes</button><button type="button">Corrige login e muda CSS e adiciona tabela</button><button type="button">Exige token de admin para listar alunos</button><button type="button">update</button></div>
<p class="ed-quiz__explicacao">💡 Imperativo, um assunto só e diz o que o commit faz.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Consigo explicar ambiente virtual, manifesto, lockfile e dependência transitiva
- [ ] `pyproject.toml` e `uv.lock` no Git, com `bcrypt<5` fixado
- [ ] `.venv/` apagada e recriada com `uv sync`, e o projeto rodou
- [ ] `.gitignore` criado e `.pyc` removidos do repositório
- [ ] `README.md` explica como rodar do zero
- [ ] Um único script SQL, em uma pasta própria
