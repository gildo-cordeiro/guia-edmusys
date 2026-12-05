# Fluxos principais

## Primeiro acesso

```mermaid
sequenceDiagram
    participant U as Navegador
    participant API
    U->>API: GET /api/admins/status
    API-->>U: { sistema_virgem: true }
    U->>API: POST /api/admins (sem token)
    API-->>U: 201 administrador criado
    Note over API: a partir daqui, só um admin logado cria outro admin
```

Código: [`admin_controller.py:36-86`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/admin_controller.py#L36-L86).

## Login

1. O usuário digita **e-mail ou CPF** (com ou sem pontuação) e a senha.
2. `POST /api/auth/login` procura nas tabelas nesta ordem: `administrador`, `professor`, `aluno`.
3. Se a senha bate, devolve um JWT com `sub` (id), `role`, `nome` e `email`, válido por 8 horas.
4. O frontend guarda o token no `localStorage` e redireciona conforme o `role`.

Código: [`auth_service.py:10-51`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/services/auth_service.py#L10-L51).

!!! question "Para pensar"
    O que acontece se o mesmo e-mail estiver cadastrado como administrador **e** como aluno? Qual perfil a pessoa vai conseguir acessar?

## Cadastro de alunos e professores

Só administradores criam, editam e excluem. Ao excluir um aluno ou professor, os agendamentos dele são apagados juntos.

Código: [`aluno_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py), [`professor_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/professor_controller.py).

## Agendamento de aulas

O admin escolhe aluno, professor, dia da semana e horário. Como a coluna `dia` é do tipo `DATE`, o backend converte o nome do dia em uma data fixa de uma semana de referência (`"Segunda"` vira `2026-11-09`).

Código: [`agendamento_controller.py:13-23`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/agendamento_controller.py#L13-L23).

## Pagamentos

O status **pago/pendente** é guardado apenas no `localStorage` do navegador do admin ([`script.js:1143-1145`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/script.js#L1143-L1145)). A API sempre responde `pago: False`, e os preços dos planos estão fixos no JavaScript ([`script.js:24`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/script.js#L24)).

!!! question "Para pensar"
    Se o admin abrir o sistema em outro computador, os pagamentos marcados continuam lá? E o que o aluno vê no portal dele?
