# 3. Segurança e dados pessoais

!!! abstract "Nesta etapa"
    Você vai aprender a diferenciar autenticação de autorização, proteger dados pessoais (LGPD) e tirar segredos do código.

    <span class="ed-badge">Esforço: Médio</span> <span class="ed-badge">Antes: Etapa 2</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Login com JWT e senha com hash bcrypt.
- Ler o usuário do token com `Depends(obter_usuario_logado)`.
- Bloquear quem não é admin nas rotas de escrita (403).
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- Proteger **todas** as rotas, inclusive as de leitura, sem depender de lembrar.
- Cada usuário ver só os **próprios** dados (`/me`).
- Tirar segredos do código com variáveis de ambiente.
- Recusar dados inválidos em vez de trocar por um padrão.
</div>
</div>

## Por que importa

O sistema guarda CPF, e-mail, telefone e data de nascimento de alunos, muitos deles menores de idade. No Brasil isso é protegido pela [LGPD](https://www.gov.br/anpd/pt-br). Segurança não é um recurso extra para depois: é parte de o sistema funcionar.

Dois conceitos que vão guiar esta etapa:

<div class="grid cards ed-2col" markdown>

-   :material-card-account-details:{ .lg .middle } **Autenticação**

    *Quem é você?* Você já faz isso: o [`obter_usuario_logado`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/core/deps.py#L7-L15) valida o token e devolve quem está logado.

-   :material-shield-lock:{ .lg .middle } **Autorização**

    *O que você pode ver e fazer?* Você também já faz: o [`if role != "admin"`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L80-L84) do cadastro. O problema é que ele **não está em todas as rotas**.

</div>

```mermaid
sequenceDiagram
    participant N as Navegador
    participant A as API
    N->>A: GET /api/alunos (com token de aluno)
    A->>A: 1. Autenticação: o token é válido?
    A->>A: 2. Autorização: aluno pode listar todos?
    A-->>N: 403 Acesso restrito
```

!!! warning "Regra de ouro"
    Esconder um botão ou filtrar no JavaScript **não é proteção**. Qualquer pessoa pode chamar a API direto pelo navegador ou com `curl`. Quem decide o que cada um pode ver é o backend.

## 3.1 Listagens abertas

`GET /api/alunos`, `GET /api/professores` e `GET /api/agendamentos` não exigem token:

- [`aluno_controller.py:68-71`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L68-L71)
- [`professor_controller.py:67-70`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py#L67-L70)
- [`agendamento_controller.py:67-70`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L67-L70)

Repare que, no **mesmo arquivo**, a rota de cadastro está protegida e a de listagem não:

```python
@router.get("")
def listar_alunos(db: Session = Depends(get_db)):          # (1)!
    ...

@router.post("", status_code=status.HTTP_201_CREATED)
def cadastrar_aluno(
    dados: AlunoPayload,
    db: Session = Depends(get_db),
    usuario_atual: dict = Depends(obter_usuario_logado),  # (2)!
):
    if usuario_atual.get("role") != "admin":
        raise HTTPException(status_code=403, ...)
```

1. Sem nenhuma dependência de usuário: qualquer pessoa na rede recebe a lista.
2. Aqui você lembrou. A regra estava certa, só não foi aplicada em todo lugar.

Ou seja: você sabe **como** proteger uma rota. O que falta é um jeito de proteger que não dependa de lembrar, rota por rota.

!!! example "Teste você mesmo"
    Com o servidor rodando, abra uma aba anônima e acesse <http://127.0.0.1:8080/api/alunos>.

??? question "Explique antes de mudar"
    1. Por que `cadastrar_aluno` recebe `usuario_atual` e `listar_alunos` não? Foi uma decisão ou um esquecimento? Que pergunta você poderia ter feito para perceber?
    2. O que exatamente a `SECRET_KEY` de `security.py` protege? Se alguém souber o valor dela, o que consegue fazer?

**O que fazer:** só o admin lista todos. Crie uma dependência reutilizável:

```python
# app/core/deps.py
def exigir_admin(usuario: dict = Depends(obter_usuario_logado)) -> dict:
    if usuario.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Acesso restrito a administradores.")
    return usuario
```

E use na rota:

=== ":material-close-circle: Antes"

    ```python
    @router.get("")
    def listar_alunos(db: Session = Depends(get_db)):  # (1)!
        alunos = db.query(AlunoModel).all()
        return [_serializar_aluno(a) for a in alunos]
    ```

    1. Nenhuma dependência de usuário: qualquer pessoa na rede recebe CPF, e-mail e telefone de todos.

=== ":material-check-circle: Depois"

    ```python
    @router.get("")
    def listar_alunos(
        db: Session = Depends(get_db),
        _: dict = Depends(exigir_admin),  # (1)!
    ):
        alunos = db.query(AlunoModel).all()
        return [_serializar_aluno(a) for a in alunos]
    ```

    1. Sem token, o FastAPI responde 401. Com token que não é de admin, `exigir_admin` responde 403.

**Para não depender de lembrar:** o `APIRouter` aceita dependências que valem para **todas** as rotas dele. Exija login no roteador inteiro, e o admin só onde precisa:

```python
router = APIRouter(
    prefix="/api/alunos",
    tags=["Alunos"],
    dependencies=[Depends(obter_usuario_logado)],  # (1)!
)
```

1. Toda rota deste arquivo passa a exigir token, inclusive as que você criar depois. Esquecer vira impossível. Veja [Dependencies in path operation decorators](https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-in-path-operation-decorators/) e [Bigger Applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/) na documentação.

## 3.2 O aluno baixa a lista de todos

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

!!! note "Atenção"
    Declare a rota `/me` **antes** de `/{aluno_id}` no arquivo, senão o FastAPI tenta ler `"me"` como número.

## 3.3 Segredos no código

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

Crie um `.env` (fora do Git) e um `.env.example` (no Git, sem valores reais):

=== ".env (não vai para o Git)"

    ```ini
    DATABASE_URL=mysql+pymysql://edmusys:senha-forte@127.0.0.1:3306/edmusys
    SECRET_KEY=cole-aqui-uma-chave-gerada
    SEED_DEV_USERS=true
    ```

=== ".env.example (vai para o Git)"

    ```ini
    DATABASE_URL=mysql+pymysql://usuario:senha@127.0.0.1:3306/edmusys
    SECRET_KEY=
    SEED_DEV_USERS=false
    ```

 Para gerar uma chave forte: `python -c "import secrets; print(secrets.token_urlsafe(32))"`.

## 3.4 Senha padrão silenciosa

Se a senha vier vazia ou curta, o sistema troca por `12345678` sem avisar ninguém ([`aluno_controller.py:97`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L97), [`professor_controller.py:97`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py#L97)). Além disso, admin exige 8 caracteres e aluno/professor 6.

=== ":material-close-circle: Antes"

    ```python
    senha_plana = dados.senha if dados.senha and len(dados.senha) >= 6 else "12345678"
    ```

    Ninguém fica sabendo que a senha virou `12345678`, nem o admin, nem o aluno.

=== ":material-check-circle: Depois"

    ```python
    if not dados.senha or len(dados.senha) < 8:
        raise HTTPException(status_code=400, detail="A senha deve ter no mínimo 8 caracteres.")
    senha_plana = dados.senha
    ```

    Quem cadastrou recebe o erro na hora e corrige.

Esse é um hábito que aparece em outros lugares do Edmusys: quando o dado não vem, o código inventa um valor e segue em frente. A [etapa 6](06-camadas.md#falhe-alto) junta todos esses casos.

**O que fazer:** rejeite a entrada com erro 400 e use a mesma regra para todos. Melhor ainda, valide no schema Pydantic:

```python
from pydantic import BaseModel, EmailStr, Field

class AlunoCreate(BaseModel):
    email: EmailStr
    senha: str = Field(min_length=8)
```

## 3.5 Outros pontos

- **Usuários de teste criados em todo startup** ([`main.py:30-57`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py#L30-L57)). Crie só quando `settings.seed_dev_users` for verdadeiro.
- **CORS liberado para qualquer origem com credenciais** ([`main.py:63-69`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py#L63-L69)). Como frontend e API estão no mesmo servidor, você pode remover o middleware.
- **XSS nos portais**: veja a [etapa 7](07-frontend.md).

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Um aluno logado chama GET /api/alunos e recebe a lista de todos. Que tipo de falha é essa?</p>
<div class="ed-quiz__opcoes"><button type="button">Autenticação</button><button type="button">Autorização</button><button type="button">Criptografia</button><button type="button">Desempenho</button></div>
<p class="ed-quiz__explicacao">💡 O sistema sabe quem ele é (autenticação funcionou), mas deixou ele ver o que não deveria (autorização).</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Esconder o botão &quot;Alunos&quot; no frontend protege os dados?</p>
<div class="ed-quiz__opcoes"><button type="button">Sim, se o botão não aparece ninguém acessa.</button><button type="button">Não, qualquer pessoa pode chamar a API direto.</button><button type="button">Sim, desde que o JavaScript esteja minificado.</button><button type="button">Só no celular.</button></div>
<p class="ed-quiz__explicacao">💡 Quem decide o que cada um pode ver é o backend. O frontend só melhora a experiência.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="2">
<p class="ed-quiz__pergunta">Onde a SECRET_KEY dos tokens deve ficar?</p>
<div class="ed-quiz__opcoes"><button type="button">No código, para não se perder.</button><button type="button">No README.</button><button type="button">Num arquivo .env fora do Git, lido por variável de ambiente.</button><button type="button">No localStorage do navegador.</button></div>
<p class="ed-quiz__explicacao">💡 Quem tem a chave consegue gerar tokens de admin. Ela nunca deve ir para o repositório.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Nenhuma rota devolve dados pessoais sem token
- [ ] Login exigido no roteador inteiro (`dependencies=[...]`), não rota por rota
- [ ] Aluno e professor só acessam os próprios dados, via `/me`
- [ ] `SECRET_KEY` e URL do banco vêm do `.env`
- [ ] Senha inválida gera erro 400, com a mesma regra para todos os perfis
- [ ] Usuários de teste só em desenvolvimento
