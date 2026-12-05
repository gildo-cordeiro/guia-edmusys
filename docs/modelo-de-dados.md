# Modelo de dados

Definido em [`db_models.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/models/db_models.py).

```mermaid
erDiagram
    ADMINISTRADOR ||--o{ AGENDAMENTO : cria
    PROFESSOR ||--o{ AGENDAMENTO : ministra
    ALUNO ||--o{ AGENDAMENTO : assiste
    ADMINISTRADOR {
        int id_administrador PK
        string nome
        string cpf
        string email
        string senha
    }
    ALUNO {
        int id_aluno PK
        string nome
        string cpf
        string instrumento
        date data_nascimento
        string telefone
        string email
        string dias_disponiveis
        string horarios_disponiveis
        string plano
        string senha
    }
    PROFESSOR {
        int id_professor PK
        string nome
        string cpf
        string especialidade
        date data_nascimento
        string telefone
        string email
        string dias_disponiveis
        string horarios_disponiveis
        string senha
    }
    AGENDAMENTO {
        int id_agendamento PK
        string instrumento
        date dia
        time horario
        int id_professor FK
        int id_aluno FK
        int id_administrador FK
    }
```

## Pontos de atenção

- **Listas dentro de texto.** `dias_disponiveis` guarda `"Segunda, Quinta"`. Isso fere a [primeira forma normal](https://pt.wikipedia.org/wiki/Normaliza%C3%A7%C3%A3o_de_dados) e impede perguntar ao banco "quem está livre na quinta às 18h?".
- **Três tabelas de usuário** repetem nome, CPF, e-mail e senha.
- **Plano sem tabela.** `plano` é `"1"`, `"2"` ou `"3"`, e o preço só existe no JavaScript.
- **Não existe tabela de pagamentos.**
- **Três fontes de verdade para o schema:** `edmusys.sql`, `edmusys DB atual.sql` e o `create_all` que roda no startup. Elas já divergem: no script antigo `id_administrador` é obrigatório e o admin de teste tem senha em texto puro.

A [etapa 4 da trilha](trilha/04-modelagem.md) propõe um modelo novo.
