---
hide:
  - navigation
  - toc
---

<div class="ed-hero" markdown>

# :material-music-clef-treble: Guia Edmusys

Uma trilha prática para levar o EdMusys do protótipo a um sistema sólido, um degrau de cada vez, com explicações, exemplos e checklists.

[Começar pela etapa 1 :material-arrow-right:](trilha/01-requisitos.md){ .md-button .md-button--primary }
[Ver a trilha completa](trilha/index.md){ .md-button }

</div>

## O que você já domina

O código do Edmusys mostra que você já passou do básico em várias frentes. Cada cartão aponta o trecho que prova isso. A trilha **não volta** nesses assuntos: ela parte deles.

<div class="grid cards ed-3col" markdown>

-   :material-api:{ .lg .middle } **Rotas com FastAPI**

    `APIRouter`, `Depends`, `HTTPException` e status HTTP certos (201, 204, 400, 403, 404).
    [Ver em `aluno_controller.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L74-L114)

-   :material-shield-key:{ .lg .middle } **Login com JWT e bcrypt**

    Senha guardada com hash, token assinado e uma dependência que lê o usuário logado.
    [Ver em `security.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/core/security.py#L13-L30) e [`deps.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/core/deps.py#L7-L15)

-   :material-account-lock:{ .lg .middle } **Checagem de papel**

    Cadastrar, editar e excluir só funcionam para admin. Você já faz **autorização**.
    [Ver a checagem](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/controller/aluno_controller.py#L80-L84)

-   :material-database:{ .lg .middle } **Banco com SQLAlchemy**

    Modelos com chave primária, `unique`, `nullable` e chaves estrangeiras com `ondelete`.
    [Ver em `db_models.py`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/app/models/db_models.py#L58-L71)

-   :material-language-javascript:{ .lg .middle } **JavaScript assíncrono**

    `fetch` com `async/await`, `Promise.all` e uma função `apiRequest` que já trata o 401.
    [Ver em `script.js`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/script.js#L47-L70)

-   :material-account-star:{ .lg .middle } **Primeiro administrador**

    O fluxo do "Sistema Virgem" resolve bem a primeira instalação, e a documentação de requisitos está acima da média para APOO.

</div>

## Onde está o próximo degrau

O mesmo código mostra cinco hábitos que a trilha vai trabalhar. Nenhum deles é falta de conhecimento básico: são os passos que separam um protótipo de um sistema.

| O que o código mostra | Próximo degrau | Etapa |
|---|---|---|
| Os commits são feitos pelo site do GitHub, direto na `main` | Git no terminal, branches e Pull Requests | [2](trilha/02-repositorio.md) |
| As rotas de escrita checam o papel, mas as de leitura ficaram abertas | Proteger **todas** as rotas, de forma consistente | [3](trilha/03-seguranca.md) |
| Nenhum teste automatizado | Escrever o primeiro teste, depois testar a API | [4](trilha/04-testes.md) |
| Valores padrão escondidos (senha `12345678`, data `2000-01-01`, hora `09:00`) | Falhar alto: recusar o dado errado com uma mensagem clara | [3](trilha/03-seguranca.md) e [6](trilha/06-camadas.md) |
| Pastas `services/` e `repositories/` criadas, mas nenhuma rota usa | Entender **por que** as camadas existem antes de usá-las | [6](trilha/06-camadas.md) |

## A trilha

<div class="grid cards" markdown>

-   :material-clipboard-text-search:{ .lg .middle } __1. Requisitos__

    <span class="ed-badge">Médio</span>
    Requisitos verificáveis, consistentes e rastreáveis.

    [:octicons-arrow-right-24: Abrir](trilha/01-requisitos.md)

-   :material-source-repository:{ .lg .middle } __2. Repositório__

    <span class="ed-badge">Pequeno</span>
    README, dependências, .gitignore e bons commits.

    [:octicons-arrow-right-24: Abrir](trilha/02-repositorio.md)

-   :material-lock-check:{ .lg .middle } __3. Segurança__

    <span class="ed-badge">Médio</span>
    Autenticação x autorização, LGPD e segredos fora do código.

    [:octicons-arrow-right-24: Abrir](trilha/03-seguranca.md)

-   :material-test-tube:{ .lg .middle } __4. Testes__

    <span class="ed-badge">Médio</span>
    pytest, TestClient e banco de teste em memória.

    [:octicons-arrow-right-24: Abrir](trilha/04-testes.md)

-   :material-database-cog:{ .lg .middle } __5. Modelagem__

    <span class="ed-badge">Grande</span>
    Normalização, constraints e migrações com Alembic.

    [:octicons-arrow-right-24: Abrir](trilha/05-modelagem.md)

-   :material-layers-triple:{ .lg .middle } __6. Camadas__

    <span class="ed-badge">Grande</span>
    Controller, service e repository, cada um no seu papel.

    [:octicons-arrow-right-24: Abrir](trilha/06-camadas.md)

-   :material-language-javascript:{ .lg .middle } __7. Frontend__

    <span class="ed-badge">Médio</span>
    XSS, módulos ES e uma única fonte de verdade.

    [:octicons-arrow-right-24: Abrir](trilha/07-frontend.md)

</div>

## Como cada etapa funciona

<div class="grid cards ed-2col" markdown>

-   :material-lightbulb-on-outline:{ .lg .middle } **Por que importa**

    O conceito por trás, explicado sem jargão.

-   :material-map-marker-radius:{ .lg .middle } **Onde está**

    Links diretos para o arquivo e a linha no código ou nos documentos.

-   :material-hammer-wrench:{ .lg .middle } **O que fazer**

    Passos práticos, sempre com exemplo.

-   :material-checkbox-marked-circle-outline:{ .lg .middle } **Checklist**

    Para você saber quando a etapa terminou.

</div>

!!! tip "Uma etapa por vez"
    Crie uma branch, faça commits pequenos e abra um Pull Request para revisarmos juntos. Uma melhoria pequena e bem feita vale mais que dez pela metade.

<small>Versão analisada: commit [`16a38db`](https://github.com/ls2075662-bit/Edmusys/tree/16a38db) do Edmusys, Documento de Requisitos v1.3 e Especificação v1.1.</small>
