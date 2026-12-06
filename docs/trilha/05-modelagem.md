# 5. Modelagem do banco

!!! abstract "Nesta etapa"
    Você vai aprender a transformar o modelo de domínio em tabelas bem normalizadas, com constraints e migrações.

    <span class="ed-badge">Esforço: Grande</span> <span class="ed-badge">Antes: Etapas 1 e 4</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Criar tabelas com chave primária, `unique` e `nullable`.
- Ligar tabelas com chave estrangeira, inclusive com `ondelete="SET NULL"`.
- Mapear tudo isso em classes do SQLAlchemy.
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- Modelar o que a escola **realmente** tem (aula toda segunda, não uma data).
- **Normalização**: uma informação por coluna, listas viram tabelas.
- Deixar o banco garantir regras com `UNIQUE` e `CHECK`.
- Mudar o banco sem perder dados, com migrações.
</div>
</div>

## :material-youtube: Assista

Aulas do Gustavo Guanabara (Curso em Vídeo) para acompanhar esta etapa. Use as abas para trocar de vídeo.

=== "MySQL #14: Modelo relacional"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/8fxKJWJcRTw" title="MySQL #14: Modelo relacional" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    Entidades, relacionamentos e cardinalidade, com o diagrama entidade-relacionamento. [Abrir no YouTube](https://www.youtube.com/watch?v=8fxKJWJcRTw){ target=_blank }

=== "MySQL #15: Chaves estrangeiras e JOIN"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/paZNDJAPT4E" title="MySQL #15: Chaves estrangeiras e JOIN" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    Como ligar tabelas com chave estrangeira, o que vamos usar no lugar das listas dentro de texto. [Abrir no YouTube](https://www.youtube.com/watch?v=paZNDJAPT4E){ target=_blank }


## Por que importa

Esta etapa traduz para o banco as decisões da [etapa 1](01-requisitos.md). Se a mensalidade, o plano e o vínculo professor-aluno ainda não estão resolvidos no documento, resolva lá primeiro.

O banco é a parte mais difícil de mudar depois. Um modelo que representa bem o domínio deixa o código simples; um modelo torto obriga o código a fazer malabarismo.

A parte técnica você já domina: as chaves estrangeiras do [`AgendamentoModel`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/models/db_models.py#L58-L71) estão certas. O desafio desta etapa é de **modelagem**: decidir o que cada tabela e cada coluna representam.

??? question "Explique antes de mudar"
    1. Por que a constante `DATAS_REFERENCIA` existe? Que problema ela tentou resolver, e qual problema ela criou?
    2. Com `dias_disponiveis = "Segunda, Quinta"`, como você escreveria um SQL para listar os professores livres na quinta? O que torna isso difícil?

## 5.1 Aula semanal não é uma data

Hoje, `"Segunda"` vira `2026-11-09` para caber numa coluna `DATE` ([`agendamento_controller.py:13-23`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L13-L23)). Isso funciona, mas é uma gambiarra: o domínio é "toda segunda às 18h", não "dia 9 de novembro".

**O que fazer:** modele o que a escola realmente tem:

- **Aula recorrente** (a grade): `dia_semana` (0 a 6) + `horario`.
- **Aula específica** (se um dia precisar de reposição, falta, presença): `data` + `horario`.

=== ":material-close-circle: Antes"

    ```python
    DATAS_REFERENCIA = {
        "Segunda": date(2026, 11, 9),  # (1)!
        "Terça": date(2026, 11, 10),
        # ...
    }

    class AgendamentoModel(Base):
        dia = Column(Date, nullable=False)
        horario = Column(Time, nullable=False)
    ```

    1. Uma data inventada só para caber na coluna `DATE`. O teste da [etapa 4](04-testes.md#um-teste-que-conta-a-verdade) já mostrou o efeito: toda aula de segunda fica presa em 9 de novembro de 2026.

=== ":material-check-circle: Depois"

    ```python
    class AulaRecorrenteModel(Base):
        __tablename__ = "aula_recorrente"
        __table_args__ = (
            UniqueConstraint("id_professor", "dia_semana", "horario"),  # (1)!
            UniqueConstraint("id_aluno", "dia_semana", "horario"),
            CheckConstraint("dia_semana BETWEEN 0 AND 5"),  # (2)!
        )

        id = Column(Integer, primary_key=True)
        dia_semana = Column(SmallInteger, nullable=False)  # 0 = segunda
        horario = Column(Time, nullable=False)
        id_professor = Column(ForeignKey("professor.id_professor"), nullable=False)
        id_aluno = Column(ForeignKey("aluno.id_aluno"), nullable=False)
    ```

    1. O próprio banco impede choque de horário (RN06).
    2. Segunda a sábado (RN07).

## 5.2 Conflito de horário

Nada impede o mesmo professor (ou aluno) de ter duas aulas no mesmo dia e hora, nem de agendar fora da disponibilidade dele.

**O que fazer:** proteja em duas camadas:

1. No banco: `UNIQUE (id_professor, dia_semana, horario)` e `UNIQUE (id_aluno, dia_semana, horario)`.
2. No service: checar antes de salvar e devolver uma mensagem clara (`409 Conflict`).

```python
def agendar(self, dados: AulaCreate) -> AulaRecorrenteModel:
    dia, hora = dados.dia_semana, dados.horario
    if self.repo.existe_aula(professor=dados.id_professor, dia=dia, hora=hora):
        raise ChoqueDeHorario("Professor já possui aula neste horário.")
    if self.repo.existe_aula(aluno=dados.id_aluno, dia=dia, hora=hora):
        raise ChoqueDeHorario("Aluno já possui aula neste horário.")
    return self.repo.salvar(dados)
```

!!! question "Por que nas duas camadas?"
    O service dá uma mensagem amigável. A constraint garante a regra mesmo se dois admins clicarem em "Agendar" no mesmo segundo, ou se alguém inserir direto no banco.

## 5.3 Listas dentro de texto

`dias_disponiveis = "Segunda, Quinta"` guarda uma **lista dentro de um texto**. Para o banco, isso é uma frase qualquer: ele não sabe que ali existem dois dias. Por isso não dá para perguntar quem está livre num horário, e o código precisa de `split(",")` e `", ".join(...)` para ir e voltar.

A **primeira forma normal** (1FN) diz: cada coluna guarda **um** valor. Lista vira tabela, com uma linha por item.

=== ":material-close-circle: Antes"

    | id_professor | nome | dias_disponiveis | horarios_disponiveis |
    |---|---|---|---|
    | 1 | Márcio | Segunda, Sexta | 18:00, 19:00 |

    Qual horário vale para qual dia? Não dá para saber.

=== ":material-check-circle: Depois"

    | id_professor | dia_semana | horario |
    |---|---|---|
    | 1 | 0 (segunda) | 18:00 |
    | 1 | 0 (segunda) | 19:00 |
    | 1 | 4 (sexta) | 18:00 |

    Uma linha por dia e horário. Agora o banco responde:

    ```sql
    SELECT p.nome
    FROM professor p
    JOIN disponibilidade d ON d.id_professor = p.id_professor
    WHERE d.dia_semana = 3 AND d.horario = '18:00';
    ```

## 5.4 Pagamentos e planos

O status de pagamento existe só no navegador, e o preço dos planos só no JavaScript. Os dois precisam de tabelas próprias no banco (veja o modelo abaixo).

## Um modelo possível

Use como ponto de partida para discutir, não como resposta pronta.

```mermaid
erDiagram
    USUARIO ||--o| ALUNO : "é"
    USUARIO ||--o| PROFESSOR : "é"
    PLANO ||--o{ ALUNO : assina
    PROFESSOR ||--o{ DISPONIBILIDADE : tem
    ALUNO ||--o{ AULA_RECORRENTE : assiste
    PROFESSOR ||--o{ AULA_RECORRENTE : ministra
    ALUNO ||--o{ PAGAMENTO : faz
    USUARIO {
        int id PK
        string nome
        string email UK
        string cpf UK
        string senha_hash
        string papel "admin, professor, aluno"
    }
    PLANO {
        int id PK
        string nome
        int aulas_por_semana
        decimal valor
    }
    DISPONIBILIDADE {
        int id PK
        int id_professor FK
        int dia_semana
        time horario
    }
    AULA_RECORRENTE {
        int id PK
        int id_aluno FK
        int id_professor FK
        string instrumento
        int dia_semana
        time horario
    }
    PAGAMENTO {
        int id PK
        int id_aluno FK
        date mes_referencia
        decimal valor
        datetime pago_em
    }
```

Repare que um único `USUARIO` com um `papel` resolve o problema de o mesmo e-mail existir em duas tabelas e simplifica o login.

## 5.5 Migrações com Alembic

Hoje o schema vive em dois scripts SQL e no `create_all` do startup. Com o [Alembic](https://alembic.sqlalchemy.org/), cada mudança no banco vira um arquivo versionado no Git, que qualquer pessoa aplica com `alembic upgrade head`.

```bash
pip install alembic
alembic init migrations
alembic revision --autogenerate -m "cria tabela pagamento"
alembic upgrade head
```

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Como representar &quot;toda segunda às 18h&quot; no banco?</p>
<div class="ed-quiz__opcoes"><button type="button">Uma coluna DATE com uma segunda-feira qualquer.</button><button type="button">dia_semana (0 a 6) + horario.</button><button type="button">Um texto &quot;Segunda, 18:00&quot;.</button><button type="button">Um timestamp com a data de hoje.</button></div>
<p class="ed-quiz__explicacao">💡 Aula recorrente não é uma data. Modele o que o domínio é.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Por que proteger o choque de horário também com UNIQUE no banco, e não só no service?</p>
<div class="ed-quiz__opcoes"><button type="button">Porque o service é lento.</button><button type="button">Porque dois pedidos simultâneos ou um insert direto passariam pela checagem do service.</button><button type="button">Porque o MySQL exige.</button><button type="button">Não precisa, o service basta.</button></div>
<p class="ed-quiz__explicacao">💡 O service dá a mensagem amigável; a constraint garante a regra em qualquer situação.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="0">
<p class="ed-quiz__pergunta">dias_disponiveis = &quot;Segunda, Quinta&quot; fere qual princípio?</p>
<div class="ed-quiz__opcoes"><button type="button">Primeira forma normal (valores atômicos).</button><button type="button">Encapsulamento.</button><button type="button">Princípio DRY.</button><button type="button">Nenhum, está correto.</button></div>
<p class="ed-quiz__explicacao">💡 Uma coluna deve guardar um valor só. Lista vira tabela própria.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Diagrama do novo modelo discutido e aprovado antes de codar
- [ ] Alembic configurado e `create_all` removido do startup
- [ ] Aula recorrente com `dia_semana`, sem datas fictícias
- [ ] Disponibilidade em tabela própria, uma linha por dia e horário
- [ ] Constraints de conflito no banco + mensagem clara na API
- [ ] Pagamentos salvos no banco
- [ ] Testes para conflito de horário
