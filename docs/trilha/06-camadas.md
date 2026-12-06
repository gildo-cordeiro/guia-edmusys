# 6. Organizando em camadas

!!! abstract "Nesta etapa"
    Você vai aprender a separar controller, service e repository, eliminar duplicação e código morto.

    <span class="ed-badge">Esforço: Grande</span> <span class="ed-badge">Antes: Etapas 4 e 5</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Organizar o projeto em `controller/`, `services/` e `repositories/`.
- Escrever um controller enxuto que só chama o service: o `auth_controller.py`.
- Extrair funções auxiliares, como `_parse_data` e `_serializar_aluno`.
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- **Por que** as camadas existem, e o que cada uma pode ou não saber.
- Entregar o service à rota com `Depends`.
- **Falhar alto**: recusar dado inválido em vez de inventar um valor.
</div>
</div>

## Por que importa

Você já criou as pastas `services/` e `repositories/`, e o [`auth_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/auth_controller.py) usa o `AuthService` direitinho. Mas nos outros controllers ninguém chama essas camadas: o [`AlunoService`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/services/aluno_service.py) existe e nenhuma rota usa. A estrutura está lá; falta entender **para que** ela serve, e aí ela passa a ser usada naturalmente.

Separar responsabilidades deixa cada parte pequena, fácil de testar e fácil de trocar. Quando a regra "não pode ter conflito de horário" mora num service, ela vale para qualquer rota que agende aula, e você testa sem precisar de HTTP.

Cada camada tem uma pergunta que responde, e coisas que **não** deveria saber:

```mermaid
flowchart TB
    C["<b>Controller</b><br/>Que requisição chegou e o que eu respondo?<br/><i>conhece HTTP, não conhece SQL</i>"]
    S["<b>Service</b><br/>Isso é permitido pelas regras da escola?<br/><i>conhece as regras, não conhece HTTP nem SQL</i>"]
    R["<b>Repository</b><br/>Como busco e gravo isso no banco?<br/><i>conhece SQL, não conhece as regras</i>"]
    C --> S --> R --> DB[(MySQL)]
```

??? question "Explique antes de mudar"
    1. Abra `services/aluno_service.py`. Quem chama o `AlunoService`? Se ninguém chama, por que a pasta `services/` foi criada? O que você esperava que ela fizesse?
    2. Hoje a regra "senha mínima" está dentro do controller. Se amanhã o aluno puder trocar a própria senha por outra rota, em quantos lugares você precisa repetir essa regra?

## Onde está no código

Compare:

- [`auth_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/auth_controller.py): 12 linhas, só chama o service. Este é o modelo.
- [`aluno_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py): valida, consulta, aplica regra e serializa, tudo junto.

Outros sinais:

- `_normalizar_lista_texto` e `_parse_data` estão copiados em [`aluno_controller.py:33-42`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L33-L42) e [`professor_controller.py:33-42`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py#L33-L42).
- A checagem `role != "admin"` se repete em quase todo endpoint.
- **Código não usado:** [`aluno_service.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/services/aluno_service.py), [`models/administrador.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/models/administrador.py), [`models/agendamento.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/models/agendamento.py) e boa parte de [`repository_adm.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/repositories/repository_adm.py). O `salvar_professor` dali ([linha 46](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/repositories/repository_adm.py#L46)) passa `plano` para um modelo que não tem essa coluna e quebraria se fosse chamado.

## O que fazer

**1. Apague o código morto.** O Git guarda o histórico; código que ninguém chama só confunde.

**2. Use a dependência `exigir_admin`** da [etapa 3](03-seguranca.md) em vez de repetir o `if`.

**3. Um repository e um service por entidade:**

```text
app/
├── repositories/aluno_repository.py
├── services/aluno_service.py
└── controller/aluno_controller.py
```

```python
# services/aluno_service.py
class EmailJaCadastrado(Exception): ...

class AlunoService:
    def __init__(self, repo: AlunoRepository):
        self.repo = repo

    def cadastrar(self, dados: AlunoCreate) -> AlunoModel:
        if self.repo.buscar_por_email(dados.email):
            raise EmailJaCadastrado()
        return self.repo.salvar(dados)
```

```python
# controller/aluno_controller.py
@router.post("", response_model=AlunoResponse, status_code=201)
def cadastrar_aluno(
    dados: AlunoCreate,
    service: AlunoService = Depends(get_aluno_service),
    _: dict = Depends(exigir_admin),
):
    try:
        return service.cadastrar(dados)
    except EmailJaCadastrado:
        raise HTTPException(status_code=400, detail="Já existe um aluno com este e-mail.")
```

Repare: o service não conhece HTTP (não levanta `HTTPException`), e o controller não conhece SQL.

Para comparar o tamanho do controller:

=== ":material-close-circle: Antes (≈40 linhas)"

    ```python
    @router.post("", status_code=status.HTTP_201_CREATED)
    def cadastrar_aluno(dados: AlunoPayload, db: Session = Depends(get_db),
                        usuario_atual: dict = Depends(obter_usuario_logado)):
        if usuario_atual.get("role") != "admin":           # autorização
            raise HTTPException(status_code=403, ...)
        cpf_limpo = re.sub(r"\D", "", dados.cpf)          # regra
        if db.query(AlunoModel).filter(...).first():       # SQL
            raise HTTPException(status_code=400, ...)
        nasc = _parse_data(...)                            # conversão
        dias = _normalizar_lista_texto(...)
        senha_plana = ... else "12345678"                  # regra escondida
        novo_aluno = AlunoModel(...)                       # persistência
        db.add(novo_aluno); db.commit(); db.refresh(novo_aluno)
        return _serializar_aluno(novo_aluno)               # serialização
    ```

=== ":material-check-circle: Depois (≈10 linhas)"

    ```python
    @router.post("", response_model=AlunoResponse, status_code=201)
    def cadastrar_aluno(
        dados: AlunoCreate,
        service: AlunoService = Depends(get_aluno_service),
        _: dict = Depends(exigir_admin),
    ):
        try:
            return service.cadastrar(dados)
        except EmailJaCadastrado:
            raise HTTPException(status_code=400, detail="Já existe um aluno com este e-mail.")
    ```

**4. Um contrato só entre frontend e backend.** Hoje os payloads aceitam dois nomes para o mesmo campo (`alunoId` e `id_aluno`, `dataNascimento` e `data_nascimento`) e as respostas duplicam campos. Escolha um padrão, use `response_model` nas rotas e confira o resultado em `/docs`.

**5. Atualize APIs depreciadas:**

| Hoje | Trocar por |
|---|---|
| `@app.on_event("startup")` | [`lifespan`](https://fastapi.tiangolo.com/advanced/events/) |
| `datetime.utcnow()` | `datetime.now(timezone.utc)` |
| `class Config: from_attributes = True` | `model_config = ConfigDict(from_attributes=True)` |

**6. Falhe alto.** Veja a seção a seguir.

## Falhe alto

Em vários pontos do Edmusys, quando um dado não vem ou vem errado, o código **inventa um valor** e segue em frente. A intenção é boa (não deixar a tela quebrar), mas o efeito é pior: o erro some, o dado errado vai para o banco, e ninguém descobre até ser tarde.

| Onde | O que acontece quando falta o dado |
|---|---|
| [`aluno_controller.py:41`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L39-L42) | Data de nascimento vira 01/01/2000 |
| [`professor_controller.py:41`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py#L39-L42) | Data de nascimento vira 01/01/**1990** (a cópia ficou diferente!) |
| [`aluno_controller.py:97`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L97) | Senha vira `12345678` (veja a [etapa 3](03-seguranca.md#34-senha-padrao-silenciosa)) |
| [`aluno_controller.py:29`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L29) | Plano vira `"1"` |
| [`agendamento_controller.py:45`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L44-L46) | Horário vira 09:00 |
| [`agendamento_controller.py:96`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L96) | Instrumento vira `"Aula"` |
| [`main.py:59-60`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/main.py#L59-L60) | Banco fora do ar vira um `print`, e a API sobe quebrada |

Imagine o admin esquecendo a data de nascimento de um aluno de 12 anos. O sistema grava 2000, o aluno aparece como adulto, e nada avisa. Se o sistema tivesse **recusado** o cadastro com "Informe a data de nascimento", o admin corrigia na hora.

A regra é: **dado obrigatório que não veio é erro, não padrão.** Use valor padrão só quando ele faz sentido para o negócio (o plano padrão da escola, por exemplo), e escreva essa decisão nos requisitos.

=== ":material-close-circle: Antes"

    ```python
    class AlunoPayload(BaseModel):
        dataNascimento: Optional[str] = None  # (1)!
        plano: Union[str, int] = "1"

    def _parse_data(valor: Optional[str]) -> date:
        if not valor:
            return date(2000, 1, 1)  # (2)!
        return datetime.strptime(valor[:10], "%Y-%m-%d").date()
    ```

    1. Opcional, então o Pydantic aceita sem a data.
    2. E aqui o código esconde que ela não veio.

=== ":material-check-circle: Depois"

    ```python
    from datetime import date
    from typing import Literal

    from pydantic import BaseModel


    class AlunoCreate(BaseModel):
        data_nascimento: date  # (1)!
        plano: Literal[1, 2, 3]  # (2)!
    ```

    1. Obrigatório e já convertido para `date`. Se faltar ou vier inválido, o FastAPI responde **422** dizendo qual campo está errado, e o `_parse_data` deixa de existir.
    2. Só aceita os planos que existem. Um `plano: 7` é recusado antes de chegar ao seu código. Atenção: o texto `"2"` também é recusado, então o frontend precisa enviar o número `2`.

No startup, o mesmo princípio: se o banco não conecta, deixe a exceção subir, para o servidor nem iniciar. Para registrar o que aconteceu, use o módulo [`logging`](https://docs.python.org/pt-br/3/howto/logging.html) em vez de `print`.

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Onde deve ficar a regra &quot;não pode cadastrar dois alunos com o mesmo e-mail&quot;?</p>
<div class="ed-quiz__opcoes"><button type="button">No controller.</button><button type="button">No service.</button><button type="button">No HTML.</button><button type="button">No CSS.</button></div>
<p class="ed-quiz__explicacao">💡 Regra de negócio mora no service, que pode ser testado sem HTTP.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">O service deveria levantar HTTPException?</p>
<div class="ed-quiz__opcoes"><button type="button">Sim, sempre.</button><button type="button">Não: ele levanta exceções do domínio, e o controller traduz para HTTP.</button><button type="button">Só para erro 500.</button><button type="button">Só quando usa SQL.</button></div>
<p class="ed-quiz__explicacao">💡 Assim o service não depende do FastAPI e pode ser reaproveitado.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Qual a vantagem de uma dependência exigir_admin?</p>
<div class="ed-quiz__opcoes"><button type="button">Deixa o código mais lento.</button><button type="button">Evita repetir o mesmo if em todo endpoint e centraliza a regra.</button><button type="button">Dispensa o token.</button><button type="button">Nenhuma.</button></div>
<p class="ed-quiz__explicacao">💡 Mudou a regra de acesso? Muda num lugar só.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Código morto removido
- [ ] Nenhum controller acessa `db.query` direto
- [ ] Regras de negócio nos services, com testes
- [ ] Um nome por campo, `response_model` em todas as rotas
- [ ] Sem avisos de depreciação ao rodar
- [ ] Nenhum valor inventado: dado obrigatório que falta gera erro 400 ou 422
