# 2. Arrumando o repositório

!!! abstract "Nesta etapa"
    Você vai sair do site do GitHub para o Git no terminal, trabalhar com branch e Pull Request e deixar o projeto fácil de instalar: gerenciador de dependências, README e .gitignore.

    <span class="ed-badge">Esforço: Pequeno</span> <span class="ed-badge">Antes: Etapa 1</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Criar o repositório e enviar arquivos pelo site do GitHub.
- Fazer commits pequenos e frequentes (isso é ótimo, continue).
- Instalar bibliotecas com `pip install`.
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- Usar o Git **no terminal**: clone, commit, push.
- Trabalhar numa **branch** e entregar por **Pull Request**.
- Registrar as dependências com o **uv**.
- `.gitignore` e `README.md`.
</div>
</div>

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
- Todos os commits foram feitos pelo site do GitHub, direto na `main`. Nenhuma branch, nenhum Pull Request, e 19 commits se chamam "Add files via upload" ([veja o histórico](https://github.com/ls2075662-bit/Edmusys/commits/16a38db)).

??? question "Explique antes de mudar"
    Responda para você mesmo (ou para o seu mentor) antes de seguir:

    1. O arquivo `EdMusys/app/__pycache__/main.cpython-313.pyc` está no repositório. Você o criou de propósito? Quem criou, e por que ele acabou no GitHub?
    2. Um colega clonou o projeto hoje. Como ele descobre quais bibliotecas instalar, e em qual versão, sem perguntar para você?

## Do site do GitHub para o terminal

Editar e enviar arquivos pelo site funciona para começar, mas tem três limites que já aparecem no Edmusys:

- **Você commita sem rodar.** O site não executa o projeto. A mudança vai para a `main` sem você ter testado na sua máquina.
- **O upload leva tudo junto.** Ao arrastar uma pasta, vão junto o `__pycache__`, o `.7z` e o que mais estiver nela. No terminal, o `.gitignore` filtra isso sozinho.
- **Tudo cai direto na `main`.** Ninguém revisa antes, e se algo quebrar, quebra para todo mundo.

O Git no terminal resolve os três. A ideia é a mesma que você já usa no site, só que em passos separados:

```mermaid
flowchart LR
    W["📝 Sua pasta<br/>(arquivos editados)"] -- "git add" --> S["📦 Área de preparação<br/>(o que vai no commit)"]
    S -- "git commit" --> L["💾 Repositório local<br/>(histórico na sua máquina)"]
    L -- "git push" --> G["☁️ GitHub"]
    G -- "git pull" --> W
```

### O que você faz no site, e o equivalente no terminal

| No site do GitHub você... | No terminal |
|---|---|
| Baixa o projeto (botão **Code → Download ZIP**) | `git clone URL` (baixa **com** o histórico) |
| Vê o que mudou antes de salvar | `git status` e `git diff` |
| Clica em **Commit changes** | `git add arquivo` e depois `git commit -m "mensagem"` |
| Usa **Add files via upload** | `git add pasta/` (o `.gitignore` filtra o lixo) |
| Abre a aba **Commits** | `git log --oneline` |
| Cria uma branch no seletor de branches | `git switch -c nome-da-branch` |
| Pega o que o colega enviou | `git pull` |

### Passo a passo: sua primeira entrega por Pull Request

**1. Configure seu nome e e-mail** (só uma vez por computador):

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"  # (1)!
```

1. Use o mesmo e-mail da sua conta do GitHub, para os commits aparecerem no seu perfil.

**2. Clone o repositório** e entre na pasta:

```bash
git clone https://github.com/ls2075662-bit/Edmusys.git
cd Edmusys
```

**3. Crie uma branch para a etapa.** Uma **branch** é uma linha de trabalho paralela: você mexe à vontade sem tocar na `main`.

```bash
git switch -c etapa-2-repositorio
```

**4. Trabalhe, confira e commite.** Por exemplo, depois de criar o `.gitignore`:

```bash
git status                     # (1)!
git add .gitignore
git commit -m "Adiciona .gitignore"
```

1. Mostra o que mudou e o que ainda não foi adicionado. Leia antes de cada commit.

**5. Envie a branch para o GitHub:**

```bash
git push -u origin etapa-2-repositorio  # (1)!
```

1. O `-u` liga a sua branch local à do GitHub. Nos próximos envios dessa branch, basta `git push`.

**6. Abra o Pull Request.** No site, aparece o botão **Compare & pull request**. Um **Pull Request** (PR) é um pedido para juntar a sua branch na `main`. Escreva o que mudou e por quê. Seu colega ou mentor revisa, comenta, e só depois a branch entra na `main`.

```mermaid
flowchart LR
    M1["main"] --> B1["branch etapa-2<br/>commit 1"] --> B2["commit 2"] --> PR{"Pull Request<br/>revisão"}
    PR -- "aprovado" --> M2["main atualizada"]
    PR -- "pedido de ajuste" --> B2
```

!!! tip "Dica"
    Ao commitar pelo site, o GitHub preenche a mensagem sozinho ("Update portal_aluno.js", "Add files via upload"). No terminal, você escreve. Aproveite para dizer **o que** mudou.

!!! warning "Para não se perder"
    Antes de começar o trabalho do dia, rode `git pull` na branch. Se seu colega também mexe no projeto, isso evita conflitos maiores depois.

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
uv init --bare --name edmusys --python 3.12  # (1)!
uv python pin 3.12                           # (2)!
```

1. `--bare` cria só o `pyproject.toml`, sem arquivos de exemplo. O `--python 3.12` grava `requires-python = ">=3.12"`. Sem ele, o uv usa a versão instalada na sua máquina (por exemplo 3.13), e o comando seguinte recusa fixar a 3.12.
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
    d650a48 Add files via upload
    31bceb6 Add versioning to CSS and JS file links
    1f2e184 Add versioning to CSS and JS file links
    ```

    Seus commits já são pequenos, o que é ótimo. O problema é a mensagem: "Add files via upload" não diz o que entrou, e duas mensagens iguais não deixam saber o que mudou entre uma e outra.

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
<p class="ed-quiz__pergunta">Você quer proteger a listagem de alunos sem arriscar a <code>main</code>. Qual é a sequência certa?</p>
<div class="ed-quiz__opcoes"><button type="button">Editar o arquivo pelo site do GitHub e clicar em Commit changes na main.</button><button type="button">Editar no computador e enviar a pasta inteira com Add files via upload.</button><button type="button"><code>git switch -c protege-alunos</code>, editar, <code>git add</code>, <code>git commit</code>, <code>git push -u origin protege-alunos</code> e abrir um Pull Request.</button><button type="button"><code>git commit</code> direto na main e depois <code>git pull</code>.</button></div>
<p class="ed-quiz__explicacao">💡 A branch isola o trabalho, o commit guarda cada passo, o push envia a branch e o Pull Request deixa alguém revisar antes de entrar na main.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Repositório clonado, com pelo menos um commit feito pelo terminal
- [ ] Esta etapa entregue numa branch, com Pull Request revisado
- [ ] Consigo explicar ambiente virtual, manifesto, lockfile e dependência transitiva
- [ ] `pyproject.toml` e `uv.lock` no Git, com `bcrypt<5` fixado
- [ ] `.venv/` apagada e recriada com `uv sync`, e o projeto rodou
- [ ] `.gitignore` criado e `.pyc` removidos do repositório
- [ ] `README.md` explica como rodar do zero
- [ ] Um único script SQL, em uma pasta própria
