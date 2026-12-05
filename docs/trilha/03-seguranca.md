# 3. Segurança e dados pessoais

!!! abstract "Nesta etapa"
    Você vai aprender a diferenciar autenticação de autorização, proteger dados pessoais (LGPD) e tirar segredos do código.

    <span class="ed-badge">Esforço: Médio</span> <span class="ed-badge">Antes: Etapa 2</span>

## Por que importa

O sistema guarda CPF, e-mail, telefone e data de nascimento de alunos, muitos deles menores de idade. No Brasil isso é protegido pela [LGPD](https://www.gov.br/anpd/pt-br). Segurança não é um recurso extra para depois: é parte de o sistema funcionar.

Dois conceitos que vão guiar esta etapa:

- **Autenticação**: quem é você? (o login e o token)
- **Autorização**: o que você pode ver e fazer? (aluno vê só os próprios dados)

!!! warning "Regra de ouro"
    Esconder um botão ou filtrar no JavaScript **não é proteção**. Qualquer pessoa pode chamar a API direto pelo navegador ou com `curl`. Quem decide o que cada um pode ver é o backend.

## 2.1 Listagens abertas

`GET /api/alunos`, `GET /api/professores` e `GET /api/agendamentos` não exigem token:

- [`aluno_controller.py:68-71`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L68-L71)
- [`professor_controller.py:67-70`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py#L67-L70)
- [`agendamento_controller.py:67-70`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L67-L70)

!!! example "Teste você mesmo"
    Com o servidor rodando, abra uma aba anônima e acesse <http://127.0.0.1:8080/api/alunos>.

**O que fazer:** só o admin lista todos. Crie uma dependência reutilizável:

```python
# app/core/deps.py
def exigir_admin(usuario: dict = Depends(obter_usuario_logado)) -> dict:
    if usuario.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Acesso restrito a administradores.")
    return usuario
```

```python
@router.get("")
def listar_alunos(db: Session = Depends(get_db), _: dict = Depends(exigir_admin)):
    ...
```

## 2.2 O aluno baixa a lista de todos

O portal do aluno busca **todos** os alunos e procura o próprio pelo id ou e-mail no navegador ([`portal_aluno.js:62`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/portal_aluno.js#L62), [`portal_aluno.js:152`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/portal_aluno.js#L152)).

**O que fazer:** crie endpoints que usam o id que já vem no token:

```python
@router.get("/me")
def meus_dados(db: Session = Depends(get_db), usuario: dict = Depends(obter_usuario_logado)):
    if usuario.get("role") != "aluno":
        raise HTTPException(status_code=403)
    aluno = db.get(AlunoModel, int(usuario["sub"]))
    if not aluno:
        raise HTTPException(status_code=404)
    return _serializar_aluno(aluno)
```

Faça o mesmo para "minhas aulas" (agendamentos filtrados por `id_aluno` ou `id_professor` do token) e ajuste os portais para usar esses endpoints.

!!! note
    Declare a rota `/me` **antes** de `/{aluno_id}` no arquivo, senão o FastAPI tenta ler `"me"` como número.

## 2.3 Segredos no código

- A chave que assina os tokens está fixa em [`security.py:7`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/core/security.py#L7). Quem lê o código consegue gerar um token de admin válido.
- A conexão do banco (root sem senha) está em [`database.py:5`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/database.py#L5).

**O que fazer:** leia de variáveis de ambiente com [pydantic-settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/):

```python
# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    database_url: str
    secret_key: str
    seed_dev_users: bool = False

settings = Settings()
```

Crie um `.env` (fora do Git) e um `.env.example` (no Git, sem valores reais). Para gerar uma chave forte: `python -c "import secrets; print(secrets.token_urlsafe(32))"`.

## 2.4 Senha padrão silenciosa

Se a senha vier vazia ou curta, o sistema troca por `12345678` sem avisar ninguém ([`aluno_controller.py:97`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L97), [`professor_controller.py:97`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py#L97)). Além disso, admin exige 8 caracteres e aluno/professor 6.

**O que fazer:** rejeite a entrada com erro 400 e use a mesma regra para todos. Melhor ainda, valide no schema Pydantic:

```python
from pydantic import BaseModel, EmailStr, Field

class AlunoCreate(BaseModel):
    email: EmailStr
    senha: str = Field(min_length=8)
```

## 2.5 Outros pontos

- **Usuários de teste criados em todo startup** ([`main.py:30-57`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py#L30-L57)). Crie só quando `settings.seed_dev_users` for verdadeiro.
- **CORS liberado para qualquer origem com credenciais** ([`main.py:63-69`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py#L63-L69)). Como frontend e API estão no mesmo servidor, você pode remover o middleware.
- **XSS nos portais**: veja a [etapa 7](07-frontend.md).

## Checklist

- [ ] Nenhuma rota devolve dados pessoais sem token
- [ ] Aluno e professor só acessam os próprios dados, via `/me`
- [ ] `SECRET_KEY` e URL do banco vêm do `.env`
- [ ] Senha inválida gera erro 400, com a mesma regra para todos os perfis
- [ ] Usuários de teste só em desenvolvimento
