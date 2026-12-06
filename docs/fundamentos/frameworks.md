# Frameworks

!!! abstract "Nesta página"
    Você vai entender o que é um framework, a diferença para uma biblioteca, como trabalhar com um sem brigar com ele e quais o Edmusys usa (e deveria usar).

    <span class="ed-badge">Leitura: 15 min</span> <span class="ed-badge">Melhor momento: antes da etapa 3</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Usar FastAPI, Pydantic e SQLAlchemy no dia a dia: o Edmusys roda em cima deles.
- Pedir coisas ao framework com `Depends`.
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- Perceber quando você está escrevendo à mão o que o framework já faz.
- `alias`, tipos do Pydantic e `response_model` no lugar de código manual.
</div>
</div>

## :material-youtube: Assista

<div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/oOUyhGNib2Q" title="Python #08: Utilizando módulos" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

Python #08: Utilizando módulos, do Gustavo Guanabara (Curso em Vídeo). A aula explica o que é um módulo e como usar bibliotecas do PyPI, que é a base para entender um framework. [Abrir no YouTube](https://www.youtube.com/watch?v=oOUyhGNib2Q){ target=_blank }

!!! note "Sobre o vídeo"
    O Curso em Vídeo não tem uma aula específica sobre frameworks. Para complementar, leia [A diferença entre bibliotecas e frameworks](https://web.dev/articles/js-libraries-vs-frameworks?hl=pt-br) (web.dev, em português).

## Por que importa

O Edmusys já é construído em cima de frameworks: o FastAPI recebe as requisições, o SQLAlchemy conversa com o MySQL e o Pydantic valida os dados. Quem não entende como um framework pensa acaba escrevendo à mão o que ele já faz, ou lutando contra ele. Boa parte das correções das próximas etapas é, na prática, **usar melhor o framework que já está no projeto**.

## Biblioteca ou framework?

Os dois são código pronto que outra pessoa escreveu para você reaproveitar. A diferença está em **quem manda no fluxo do programa**.

<div class="grid cards ed-2col" markdown>

-   :material-toolbox-outline:{ .lg .middle } **Biblioteca: você chama**

    ---

    É uma caixa de ferramentas. O seu código está no controle e pega a ferramenta quando precisa.

    Exemplo no Edmusys: o `passlib` para gerar o hash da senha. Você decide quando chamar `gerar_hash_senha()`.

-   :material-home-city-outline:{ .lg .middle } **Framework: ele chama você**

    ---

    É o esqueleto da casa já de pé. Você só preenche os cômodos, e o framework decide quando usar cada um.

    Exemplo no Edmusys: o FastAPI. Você escreve a função `cadastrar_aluno`, e é **ele** que a chama quando chega um `POST /api/alunos`.

</div>

Essa troca de quem está no comando tem nome: **inversão de controle**. Também é conhecida como "princípio de Hollywood": *não nos ligue, nós ligamos para você*.

```mermaid
sequenceDiagram
    participant N as Navegador
    participant F as FastAPI (framework)
    participant V as Seu código
    participant L as passlib (biblioteca)
    N->>F: POST /api/alunos
    F->>F: valida o JSON com Pydantic
    F->>V: chama cadastrar_aluno(dados, db, usuario)
    V->>L: gerar_hash_senha(senha)
    L-->>V: hash
    V-->>F: retorna o aluno
    F-->>N: 201 Created + JSON
```

Repare: o framework chama o seu código, e o seu código chama a biblioteca.

## O que um framework dá, e o que cobra

<div class="grid cards ed-2col" markdown>

-   :material-gift-outline:{ .lg .middle } **O que você ganha**

    ---

    - Estrutura pronta: rotas, validação, conexão com banco.
    - Problemas difíceis já resolvidos (segurança, concorrência, formatos).
    - Convenções: qualquer pessoa que conhece FastAPI entende o projeto.
    - Documentação e comunidade para tirar dúvidas.

-   :material-cash-minus:{ .lg .middle } **O que você paga**

    ---

    - Precisa aprender o jeito dele de fazer as coisas.
    - Seu código fica preso a ele (trocar de framework dá trabalho).
    - Cada versão nova pode mudar coisas (por isso fixamos versões com o uv).
    - É fácil usar sem entender e criar código "mágico".

</div>

## Como usar um framework sem brigar com ele

1. **Comece pelo tutorial oficial.** Os bons frameworks têm um tutorial que ensina o jeito certo. O do [FastAPI](https://fastapi.tiangolo.com/pt/tutorial/) é em português.
2. **Siga as convenções.** Se o framework tem um jeito de fazer algo (validação, dependências, configuração), use esse jeito antes de inventar o seu.
3. **Não reescreva o que ele já faz.** Antes de escrever uma função, pergunte: "o framework já faz isso?".
4. **Deixe a regra de negócio fora dele.** O framework cuida de HTTP e banco. Regras como "não pode haver conflito de horário" ficam em funções suas, que dá para testar sem o framework (é o assunto da etapa 6).
5. **Fixe a versão.** Instale com `uv add` e deixe o `uv.lock` no Git, como na [etapa 2](../trilha/02-repositorio.md).

!!! warning "Sinal de que você está brigando com o framework"
    Se você precisa de muito código para fazer algo comum, provavelmente existe um recurso pronto que você ainda não conhece. Procure na documentação antes de continuar.

### Onde o Edmusys escreve à mão o que o framework já faz

Você já usa bem o básico dos três frameworks. O próximo degrau é perceber estes pontos, que o código atual faz manualmente:

| Hoje, à mão | O framework já faz | Onde aprender |
|---|---|---|
| `if role != "admin"` repetido em cada rota | `Depends(exigir_admin)` ou `dependencies=[...]` no router | [FastAPI, abaixo](#fastapi-deixe-as-dependencias-trabalharem) |
| Dois nomes por campo e `dados.x or dados.y` | `Field(alias=...)` | [Pydantic, abaixo](#pydantic-um-modelo-nao-dois-jeitos-de-escrever) |
| `_parse_data` convertendo texto em data | Campo com tipo `date` | [Pydantic, abaixo](#pydantic-um-modelo-nao-dois-jeitos-de-escrever) |
| `_serializar_aluno` montando o dicionário de resposta | `response_model` | [Resposta, abaixo](#fastapi-response_model-no-lugar-do-dicionario-montado-a-mao) |
| `Base.metadata.create_all` a cada startup | Migrações com Alembic | [Etapa 5](../trilha/05-modelagem.md) |

??? question "Explique antes de mudar"
    1. Por que o [`AlunoPayload`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L17-L30) aceita `dataNascimento` **e** `data_nascimento`? De qual tela vem cada um?
    2. O [`_serializar_aluno`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L45-L65) devolve `"pago": False` para todo aluno. De onde vem, então, o status de pagamento que aparece na tela?

## Os frameworks e bibliotecas do Edmusys

O projeto já usa mais coisa pronta do que parece:

| Ferramenta | Tipo | Para que serve no Edmusys | Situação |
|---|---|---|---|
| **FastAPI** | Framework web | Recebe as requisições e chama os controllers | :material-check-circle:{ style="color:#2e7d32" } Já usa |
| **Pydantic** | Biblioteca de validação | Valida o JSON que chega (`AlunoPayload`) | :material-check-circle:{ style="color:#2e7d32" } Já usa |
| **SQLAlchemy** | ORM (framework de banco) | Transforma tabelas em classes Python (`AlunoModel`) | :material-check-circle:{ style="color:#2e7d32" } Já usa |
| **Uvicorn** | Servidor | Roda a aplicação FastAPI | :material-check-circle:{ style="color:#2e7d32" } Já usa |
| **python-jose** e **passlib** | Bibliotecas | Token JWT e hash de senha | :material-check-circle:{ style="color:#2e7d32" } Já usa |
| **Tailwind CSS** | Framework de CSS | Estilo da landing page | :material-alert-circle:{ style="color:#e0a92a" } Usa pelo CDN de testes |
| **pytest** | Framework de testes | Testes automatizados | :material-plus-circle:{ style="color:#1f6feb" } Adotar (etapa 4) |
| **Alembic** | Migrações | Versionar mudanças no banco | :material-plus-circle:{ style="color:#1f6feb" } Adotar (etapa 5) |
| **pydantic-settings** | Configuração | Ler `SECRET_KEY` e URL do banco do `.env` | :material-plus-circle:{ style="color:#1f6feb" } Adotar (etapa 3) |

### FastAPI: deixe as dependências trabalharem

O FastAPI tem um recurso chamado **injeção de dependência** (`Depends`). Você diz o que a função precisa, e o framework entrega pronto. O Edmusys já usa isso, como em [`aluno_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L74-L84):

```python
@router.post("", status_code=status.HTTP_201_CREATED)
def cadastrar_aluno(
    dados: AlunoPayload,  # (1)!
    db: Session = Depends(get_db),  # (2)!
    usuario_atual: dict = Depends(obter_usuario_logado),  # (3)!
):
    if usuario_atual.get("role") != "admin":  # (4)!
        raise HTTPException(status_code=403, detail="Apenas administradores podem cadastrar alunos.")
```

1. O FastAPI lê o JSON do corpo e valida com Pydantic antes de chamar a função. Se faltar um campo, ele mesmo devolve erro 422.
2. O FastAPI chama `get_db()`, entrega a sessão do banco e fecha no final.
3. O FastAPI lê o token do cabeçalho e chama `obter_usuario_logado`. Se o token for inválido, a função nem roda.
4. Esta checagem se repete em vários controllers. Ela pode virar uma dependência também.

Como a checagem de admin se repete, dá para entregar ao framework:

=== ":material-close-circle: Antes"

    ```python
    def cadastrar_aluno(..., usuario_atual: dict = Depends(obter_usuario_logado)):
        if usuario_atual.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Acesso negado.")
        ...

    def excluir_aluno(..., usuario_atual: dict = Depends(obter_usuario_logado)):
        if usuario_atual.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Acesso negado.")
        ...
    ```

=== ":material-check-circle: Depois"

    ```python
    # app/core/deps.py
    def exigir_admin(usuario: dict = Depends(obter_usuario_logado)) -> dict:
        if usuario.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Acesso negado.")
        return usuario

    # app/controller/aluno_controller.py
    def cadastrar_aluno(..., admin: dict = Depends(exigir_admin)):
        ...  # (1)!
    ```

    1. A regra fica num lugar só, e esquecer a checagem numa rota nova fica bem mais difícil. Você vai usar isso na [etapa 3](../trilha/03-seguranca.md).

### Pydantic: um modelo, não dois jeitos de escrever

O [`AlunoPayload`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L17-L30) aceita cada campo duas vezes (`dataNascimento` e `data_nascimento`), e o código depois precisa descobrir qual veio. O Pydantic resolve isso com **apelidos** (*aliases*):

=== ":material-close-circle: Antes"

    ```python
    class AlunoPayload(BaseModel):
        email: str
        dataNascimento: Optional[str] = None
        data_nascimento: Optional[str] = None
        diasDisponiveis: Optional[Union[str, List[str]]] = None
        dias_disponiveis: Optional[Union[str, List[str]]] = None
    ```

=== ":material-check-circle: Depois"

    ```python
    from datetime import date
    from pydantic import BaseModel, ConfigDict, EmailStr, Field

    class AlunoPayload(BaseModel):
        model_config = ConfigDict(populate_by_name=True)  # (1)!

        email: EmailStr  # (2)!
        data_nascimento: date = Field(alias="dataNascimento")  # (3)!
        dias_disponiveis: list[str] = Field(alias="diasDisponiveis")
    ```

    1. Aceita tanto o nome do campo (`data_nascimento`) quanto o apelido (`dataNascimento`).
    2. Valida o formato do e-mail sozinho. Precisa do extra: `uv add "pydantic[email]"`.
    3. Já converte o texto `"2008-05-17"` em `date`. Se vier inválido, o FastAPI devolve 422 com a explicação.

### FastAPI: `response_model` no lugar do dicionário montado à mão

O [`_serializar_aluno`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L45-L65) monta a resposta campo por campo, e devolve vários deles duas vezes (`id` e `id_aluno`, `data_nascimento` e `dataNascimento`). Também devolve o **CPF** em toda listagem. O FastAPI faz isso por você: declare o formato da resposta e devolva o próprio modelo do banco.

=== ":material-close-circle: Antes"

    ```python
    def _serializar_aluno(al: AlunoModel) -> dict:
        nasc_str = al.data_nascimento.isoformat() if al.data_nascimento else ""
        return {
            "id": al.id_aluno,
            "id_aluno": al.id_aluno,
            "nome": al.nome,
            "cpf": al.cpf,  # (1)!
            "data_nascimento": nasc_str,
            "dataNascimento": nasc_str,
            # ... mais 9 campos
        }
    ```

    1. Tudo o que estiver aqui vai para o navegador, inclusive o que a tela nem usa.

=== ":material-check-circle: Depois"

    ```python
    from datetime import date
    from pydantic import BaseModel, ConfigDict

    class AlunoResponse(BaseModel):
        model_config = ConfigDict(from_attributes=True)  # (1)!

        id_aluno: int
        nome: str
        email: str
        instrumento: str
        data_nascimento: date
        plano: str


    @router.get("", response_model=list[AlunoResponse])  # (2)!
    def listar_alunos(
        db: Session = Depends(get_db),
        _: dict = Depends(exigir_admin),
    ):
        return db.query(AlunoModel).all()  # (3)!
    ```

    1. Deixa o Pydantic ler os atributos direto do objeto do SQLAlchemy.
    2. Declara o formato da resposta. Ele aparece documentado em `/docs`.
    3. Você devolve os modelos do banco, e o FastAPI envia **só os campos declarados**. O CPF e o hash da senha ficam de fora, mesmo que alguém esqueça.

Veja [Response Model](https://fastapi.tiangolo.com/tutorial/response-model/) na documentação do FastAPI.

### SQLAlchemy: o banco como classes

O ORM (*Object-Relational Mapper*) deixa você trabalhar com objetos em vez de escrever SQL. A linha `db.query(AlunoModel).all()` vira um `SELECT * FROM aluno`. O Edmusys usa o estilo antigo (`Column(...)`), que ainda funciona. Quando mexer nos modelos na [etapa 5](../trilha/05-modelagem.md), prefira o estilo do SQLAlchemy 2.0, que o editor entende melhor:

=== "Estilo atual do projeto"

    ```python
    class AlunoModel(Base):
        __tablename__ = "aluno"
        id_aluno = Column(Integer, primary_key=True)
        nome = Column(String(100), nullable=False)
    ```

=== "Estilo SQLAlchemy 2.0"

    ```python
    from sqlalchemy import String
    from sqlalchemy.orm import Mapped, mapped_column

    class AlunoModel(Base):
        __tablename__ = "aluno"
        id_aluno: Mapped[int] = mapped_column(primary_key=True)
        nome: Mapped[str] = mapped_column(String(100))  # (1)!
    ```

    1. `Mapped[str]` já diz que não pode ser nulo. Para aceitar nulo, use `Mapped[str | None]`.

### E o frontend?

O frontend é HTML, CSS e JavaScript puro, e **isso está certo para o tamanho do projeto**. Um framework como React ou Vue traria build, componentes e muito conceito novo, sem resolver os problemas que o front tem hoje (que estão na [etapa 7](../trilha/07-frontend.md)).

!!! tip "Recomendação para o front"
    - **Não adote React ou Vue agora.** Primeiro organize o JavaScript que já existe.
    - **Tailwind:** a landing page carrega `cdn.tailwindcss.com`, que a própria documentação do Tailwind indica só para desenvolvimento. Ou instale o Tailwind de verdade (com build), ou fique só com o CSS próprio que as outras páginas já usam.
    - Reavalie um framework de front só se o sistema crescer muito (muitas telas que compartilham estado).

!!! question "Exercício"
    Abra o [`main.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py) e encontre: onde o FastAPI é criado, onde os routers são registrados e onde o Uvicorn é chamado. Para cada linha, diga se é o seu código chamando o framework ou o framework chamando o seu código.

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Uma rota tem <code>response_model=list[AlunoResponse]</code> e devolve <code>db.query(AlunoModel).all()</code>. O <code>AlunoResponse</code> não declara <code>cpf</code>. O que acontece com o CPF?</p>
<div class="ed-quiz__opcoes"><button type="button">Vai para o navegador, porque está no modelo do banco.</button><button type="button">Não é enviado: o FastAPI só envia os campos declarados no <code>response_model</code>.</button><button type="button">A rota dá erro 500 porque falta um campo.</button><button type="button">Vai para o navegador, mas criptografado.</button></div>
<p class="ed-quiz__explicacao">💡 O <code>response_model</code> funciona como um filtro de saída. Além de documentar a resposta, ele impede que um campo sensível vaze por esquecimento.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="2">
<p class="ed-quiz__pergunta">No FastAPI, o que faz <code>db: Session = Depends(get_db)</code>?</p>
<div class="ed-quiz__opcoes"><button type="button">Cria uma tabela nova no banco.</button><button type="button">Obriga você a chamar <code>get_db()</code> dentro da função.</button><button type="button">Pede ao framework que chame <code>get_db()</code> e entregue a sessão pronta.</button><button type="button">Desliga a conexão com o banco.</button></div>
<p class="ed-quiz__explicacao">💡 É injeção de dependência: você declara do que precisa e o FastAPI fornece, inclusive fechando a sessão no final.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="3">
<p class="ed-quiz__pergunta">Qual destas é a melhor decisão para o frontend do Edmusys agora?</p>
<div class="ed-quiz__opcoes"><button type="button">Reescrever tudo em React.</button><button type="button">Trocar o FastAPI por um framework de frontend.</button><button type="button">Adicionar mais bibliotecas pelo CDN.</button><button type="button">Manter o JavaScript puro, organizar o código e resolver o Tailwind pelo CDN.</button></div>
<p class="ed-quiz__explicacao">💡 Um framework novo não resolve os problemas atuais do front e traz muita coisa para aprender. Primeiro organize o que já existe.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Consigo explicar a diferença entre biblioteca e framework com um exemplo do Edmusys
- [ ] Sei apontar três lugares do Edmusys que fazem à mão o que o framework já faz
- [ ] Sei dizer o que FastAPI, Pydantic e SQLAlchemy fazem no projeto
- [ ] Fiz o exercício do `main.py`
- [ ] Li a parte de Dependências do tutorial do FastAPI
- [ ] Sei quais ferramentas vou adotar em cada etapa (pydantic-settings, pytest, Alembic)
