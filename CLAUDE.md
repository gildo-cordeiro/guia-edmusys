# CLAUDE.md — Guia Edmusys

Site de mentoria que ensina o dev júnior autor do [Edmusys](https://github.com/ls2075662-bit/Edmusys) a evoluir o projeto. Mantido por Gildo (mentor).

## Regras inegociáveis

1. **Nada é publicado sem a revisão do Gildo.** Toda mudança vai para uma branch com PR (ou é mostrada como prévia/diff). Nunca faça push direto na `main`, nem merge por conta própria.
2. **O repositório Edmusys é somente leitura.** Use-o como referência. Não faça commit, push, branch, issue, PR nem comentário lá.
3. **Tudo em português do Brasil**, falando direto com o júnior ("você"), em tom encorajador. A ideia é mostrar o próximo degrau, não apontar culpados.

## Padrão de conteúdo

O guia precisa ser **didático**. Toda etapa da trilha (`docs/trilha/NN-tema.md`) segue esta estrutura:

1. **Por que importa**: o conceito por trás, em linguagem simples.
2. **Onde está no código** (ou nos documentos): links para arquivo e linha.
3. **O que fazer**: passos práticos, sempre com **exemplo** (código, antes/depois, Gherkin, diagrama).
4. **Teste seus conhecimentos**: 2 ou 3 quizzes de múltipla escolha (formato abaixo).
5. **Checklist** final com `- [ ]`. O JavaScript torna os itens clicáveis, salva o progresso no navegador e mostra a barra de progresso.

Formato do quiz (HTML puro; dentro dele use `<code>`, não crases). `data-correta` é o índice da alternativa certa, começando em 0:

```html
<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Pergunta?</p>
<div class="ed-quiz__opcoes"><button type="button">Errada</button><button type="button">Certa</button></div>
<p class="ed-quiz__explicacao">💡 Por que a certa é a certa.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>
```

Também:

- Explique o termo técnico na primeira vez que ele aparece.
- Prefira exemplos tirados do próprio Edmusys a exemplos genéricos.
- Use admonitions com moderação: `tip` para dicas, `warning` para riscos, `question` para exercícios, `example` para "teste você mesmo".
- Use Mermaid para fluxos, sequências e modelos de dados, em vez de descrever em texto.
- Links para o código do Edmusys apontam para um commit fixo (hoje `16a38db`), nunca para `main`, para não quebrarem.
- Código de exemplo precisa estar correto e rodar. Não invente APIs.
- Cite a fonte de conceitos (ISO 29148, Sommerville, Larman, documentação oficial) e adicione em `docs/referencias.md`.

## Design

O visual faz parte da qualidade do guia.

- Tema: MkDocs Material, paleta do EdMusys (azul-noite `#1f2a44` + dourado `#e0a92a`), definida em `docs/stylesheets/extra.css`.
- Use os componentes do Material: grid cards, abas (antes/depois), anotações de código, ícones.
- Teste nos modos claro e escuro e em tela estreita (celular).
- Não adicione dependências nem plugins sem combinar.

## Estrutura

```text
mkdocs.yml                 # configuração e navegação (nav)
docs/index.md              # página inicial
docs/trilha/index.md       # visão geral da trilha (tabela de etapas)
docs/trilha/NN-tema.md     # uma página por etapa, numeradas na ordem
docs/referencias.md
docs/stylesheets/extra.css
docs/javascripts/interativo.js  # checklists com progresso salvo, barras de progresso e quizzes
.github/workflows/pages.yml  # publica no GitHub Pages a cada push na main
```

Ao adicionar, remover ou renumerar uma etapa, atualize juntos: o arquivo, o título `# N. ...`, o `nav` do `mkdocs.yml`, a tabela de `docs/trilha/index.md` e as referências "etapa N" nas outras páginas.

## Comandos

```bash
pip install -r requirements.txt
mkdocs serve                # prévia em http://127.0.0.1:8000
mkdocs build --strict       # precisa passar sem avisos antes de qualquer PR
```

## Commits e PRs

- Mensagens em português, no imperativo, um assunto por commit ("Adiciona etapa de requisitos").
- PR descreve o que mudou e por quê, com prints das páginas alteradas quando houver mudança visual.
