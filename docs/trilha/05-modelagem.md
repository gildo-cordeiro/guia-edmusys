# 5. Modelagem do banco

!!! abstract "Nesta etapa"
    Você vai aprender a transformar o modelo de domínio em tabelas bem normalizadas, com constraints e migrações.

    <span class="ed-badge">Esforço: Grande</span> <span class="ed-badge">Antes: Etapas 1 e 4</span>

## Por que importa

Esta etapa traduz para o banco as decisões da [etapa 1](01-requisitos.md). Se a mensalidade, o plano e o vínculo professor-aluno ainda não estão resolvidos no documento, resolva lá primeiro.

O banco é a parte mais difícil de mudar depois. Um modelo que representa bem o domínio deixa o código simples; um modelo torto obriga o código a fazer malabarismo.

## 4.1 Aula semanal não é uma data

Hoje, `"Segunda"` vira `2026-11-09` para caber numa coluna `DATE` ([`agendamento_controller.py:13-23`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L13-L23)). Isso funciona, mas é uma gambiarra: o domínio é "toda segunda às 18h", não "dia 9 de novembro".

**O que fazer:** modele o que a escola realmente tem:

- **Aula recorrente** (a grade): `dia_semana` (0 a 6) + `horario`.
- **Aula específica** (se um dia precisar de reposição, falta, presença): `data` + `horario`.

## 4.2 Conflito de horário

Nada impede o mesmo professor (ou aluno) de ter duas aulas no mesmo dia e hora, nem de agendar fora da disponibilidade dele.

**O que fazer:** proteja em duas camadas:

1. No banco: `UNIQUE (id_professor, dia_semana, horario)` e `UNIQUE (id_aluno, dia_semana, horario)`.
2. No service: checar antes de salvar e devolver uma mensagem clara (`409 Conflict`).

## 4.3 Listas dentro de texto

`dias_disponiveis = "Segunda, Quinta"` não permite perguntar ao banco quem está livre em um horário. Crie uma tabela de disponibilidade com uma linha por dia e horário.

## 4.4 Pagamentos e planos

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

## 4.5 Migrações com Alembic

Hoje o schema vive em dois scripts SQL e no `create_all` do startup. Com o [Alembic](https://alembic.sqlalchemy.org/), cada mudança no banco vira um arquivo versionado no Git, que qualquer pessoa aplica com `alembic upgrade head`.

```bash
pip install alembic
alembic init migrations
alembic revision --autogenerate -m "cria tabela pagamento"
alembic upgrade head
```

## Checklist

- [ ] Diagrama do novo modelo discutido e aprovado antes de codar
- [ ] Alembic configurado e `create_all` removido do startup
- [ ] Aula recorrente com `dia_semana`, sem datas fictícias
- [ ] Constraints de conflito no banco + mensagem clara na API
- [ ] Pagamentos salvos no banco
- [ ] Testes para conflito de horário
