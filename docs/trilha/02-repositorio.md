# 2. Arrumando o repositório

!!! abstract "Nesta etapa"
    Você vai aprender a deixar o projeto fácil de instalar e entender: README, dependências, .gitignore e commits com um assunto só.

    <span class="ed-badge">Esforço: Pequeno</span> <span class="ed-badge">Antes: Etapa 1</span>

## Por que importa

O repositório é a porta de entrada do projeto. Quem chega (um colega, um recrutador, você daqui a seis meses) precisa conseguir entender e rodar o projeto sem perguntar nada a ninguém.

## Onde está no código

- Não há `README.md` nem `requirements.txt`.
- Não há `.gitignore`, e arquivos `__pycache__/*.pyc` foram commitados.
- Arquivos binários na raiz: `src.7z` e um PNG de 1,6 MB.
- Dois scripts SQL diferentes (`edmusys.sql` e `edmusys DB atual.sql`).

## O que fazer

**1. Crie o `requirements.txt`** com as versões que você usa hoje:

```bash
pip freeze > requirements.txt
```

Depois limpe o arquivo deixando só o que o projeto usa de fato.

**2. Crie o `.gitignore`:**

```gitignore
__pycache__/
*.pyc
.venv/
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
2. `python -m venv .venv` e ative o ambiente.
3. `pip install -r requirements.txt`
4. Dentro de `EdMusys/`: `python -m app.main`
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

- [ ] `requirements.txt` criado e testado num ambiente virtual limpo
- [ ] `.gitignore` criado e `.pyc` removidos do repositório
- [ ] `README.md` explica como rodar do zero
- [ ] Um único script SQL, em uma pasta própria
