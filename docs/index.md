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

## O que já está bom

O projeto já tem uma base boa. Antes de olhar o que melhorar, vale reconhecer:

<div class="grid cards ed-2col" markdown>

-   :material-shield-key:{ .lg .middle } **Login com JWT e bcrypt**

    As senhas são guardadas com hash, e a API usa token para identificar o usuário.

-   :material-account-star:{ .lg .middle } **Primeiro administrador**

    O fluxo do "Sistema Virgem" é uma solução bem pensada para a primeira instalação.

-   :material-file-document-check:{ .lg .middle } **Documentação de requisitos**

    RF, RNF, regras de negócio, casos de uso e diagramas UML, acima da média para APOO.

-   :material-content-duplicate:{ .lg .middle } **Checagem de duplicados**

    E-mail e CPF repetidos são barrados no cadastro, com e sem pontuação.

</div>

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
