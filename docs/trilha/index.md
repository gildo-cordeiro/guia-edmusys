---
hide:
  - toc
---

# Trilha de melhorias

A primeira etapa acerta **o que** o sistema deve fazer. As seguintes melhoram **como** ele faz.

```mermaid
flowchart LR
    E1["1. Requisitos"] --> E2["2. Repositório"] --> E3["3. Segurança"] --> E4["4. Testes"]
    E4 --> E5["5. Modelagem"] --> E6["6. Camadas"] --> E7["7. Frontend"]
    E1 -. decisões de domínio .-> E5
    E3 -. o que testar .-> E4
```

<div class="grid cards" markdown>

-   :material-clipboard-text-search:{ .lg .middle } __1. Requisitos__

    <span class="ed-badge">Médio</span>
    Requisitos verificáveis, critérios de aceitação e rastreabilidade.

    [:octicons-arrow-right-24: Abrir](01-requisitos.md)

-   :material-source-repository:{ .lg .middle } __2. Repositório__

    <span class="ed-badge">Pequeno</span>
    README, dependências, .gitignore e commits com um assunto só.

    [:octicons-arrow-right-24: Abrir](02-repositorio.md)

-   :material-lock-check:{ .lg .middle } __3. Segurança__

    <span class="ed-badge">Médio</span>
    Autenticação x autorização, LGPD e variáveis de ambiente.

    [:octicons-arrow-right-24: Abrir](03-seguranca.md)

-   :material-test-tube:{ .lg .middle } __4. Testes__

    <span class="ed-badge">Médio</span>
    pytest, TestClient e banco de teste em memória.

    [:octicons-arrow-right-24: Abrir](04-testes.md)

-   :material-database-cog:{ .lg .middle } __5. Modelagem__

    <span class="ed-badge">Grande</span>
    Normalização, constraints e migrações com Alembic.

    [:octicons-arrow-right-24: Abrir](05-modelagem.md)

-   :material-layers-triple:{ .lg .middle } __6. Camadas__

    <span class="ed-badge">Grande</span>
    Service, repository e dependências do FastAPI.

    [:octicons-arrow-right-24: Abrir](06-camadas.md)

-   :material-language-javascript:{ .lg .middle } __7. Frontend__

    <span class="ed-badge">Médio</span>
    XSS, módulos ES e uma única fonte de verdade.

    [:octicons-arrow-right-24: Abrir](07-frontend.md)

</div>

## Como trabalhar cada etapa

<div class="grid cards ed-2col" markdown>

-   :material-source-branch:{ .lg .middle } **1. Crie uma branch**

    ```bash
    git switch -c etapa-2-repositorio
    ```

-   :material-source-commit:{ .lg .middle } **2. Commits pequenos**

    Um assunto por commit, mensagem no imperativo.

-   :material-source-pull:{ .lg .middle } **3. Abra um Pull Request**

    Diga **o que** mudou e **por quê**. Prints ajudam quando muda a tela.

-   :material-checkbox-marked-circle-outline:{ .lg .middle } **4. Marque o checklist**

    Só peça revisão quando todos os itens da etapa estiverem feitos.

</div>

!!! tip "Nunca criou uma branch pelo terminal?"
    Sem problema: a [etapa 2](02-repositorio.md#do-site-do-github-para-o-terminal) tem o passo a passo completo, do `git clone` ao Pull Request. Os documentos da etapa 1 você entrega como preferir; a partir da etapa 2, tudo vai por branch e PR.

!!! info "Etapa 1 é nos documentos"
    Na etapa 1 o trabalho é no Documento de Requisitos e na Especificação, não no código. Revise com o professor orientador antes de seguir.

!!! tip "Antes de mexer no código: Frameworks"
    A partir da etapa 3 você vai trabalhar dentro do FastAPI, do Pydantic e do SQLAlchemy. Leia a página [Frameworks](../fundamentos/frameworks.md) entre as etapas 2 e 3.
