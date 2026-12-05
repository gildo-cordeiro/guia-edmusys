# Como rodar o projeto

O repositório ainda não tem `README` nem `requirements.txt`, então estes passos foram deduzidos do código. Transformar esta página no README do projeto é a primeira tarefa da [trilha](trilha/01-repositorio.md).

## 1. Banco de dados

O app espera um MySQL rodando em `127.0.0.1:3306`, usuário `root` **sem senha**, com um banco chamado `edmusys` ([`database.py:5`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/database.py#L5)).

Rode o script mais recente, `edmusys DB atual.sql`. O `edmusys.sql` é uma versão antiga e tem diferenças (veja [Modelo de dados](modelo-de-dados.md)).

## 2. Dependências Python

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install fastapi uvicorn sqlalchemy pymysql python-jose passlib[bcrypt]
```

## 3. Subir o servidor

Dentro da pasta `EdMusys/`:

```bash
python -m app.main
```

O servidor sobe em <http://127.0.0.1:8080>. A documentação automática da API fica em <http://127.0.0.1:8080/docs>, e vale muito a pena explorar.

## 4. Primeiro acesso

- Se ainda não existe administrador, a página inicial leva para o cadastro do **administrador mestre**.
- Depois que o primeiro admin existe, o cadastro público é bloqueado.
- Ao iniciar, o app cria dois usuários de teste ([`main.py:30-57`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py#L30-L57)):

| Perfil | Login | Senha |
|---|---|---|
| Aluno | `luiz@email.com` | `00000000` |
| Professor | `marcio34@gmail.com` | `88888888` |
