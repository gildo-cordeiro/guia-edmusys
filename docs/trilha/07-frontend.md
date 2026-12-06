# 7. Frontend

!!! abstract "Nesta etapa"
    Você vai aprender a evitar XSS, organizar o JavaScript em módulos e usar o banco como única fonte de verdade.

    <span class="ed-badge">Esforço: Médio</span> <span class="ed-badge">Antes: Etapa 3</span>

<div class="ed-nivel" markdown>
<div class="ed-nivel__ja" markdown>
:material-check-circle: Você já sabe

- Montar telas inteiras com template strings e `innerHTML`.
- `fetch` com `async/await` e `Promise.all`.
- Escrever um `escapeHtml` e um `apiRequest` que trata o 401 (no painel do admin).
- Tema escuro salvo no `localStorage`.
</div>
<div class="ed-nivel__novo" markdown>
:material-star-four-points: O que é novo aqui

- Levar o que você já escreveu no admin para os **três** painéis.
- Dividir o código em **módulos ES** (`import` e `export`).
- Usar o banco como **única fonte de verdade**.
</div>
</div>

## :material-youtube: Assista (revisão opcional)

Você já manipula o DOM em mais de 2.700 linhas de JavaScript, então estas aulas do Gustavo Guanabara (Curso em Vídeo) são para **consulta rápida**, se algum conceito ficar confuso. Se estiver tudo claro, pode pular.

=== "JavaScript #09: Introdução ao DOM"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/WWZX8RWLxIk" title="JavaScript #09: Introdução ao DOM" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    Como o JavaScript enxerga e altera a página. Base para entender o risco do innerHTML na seção 7.1. [Abrir no YouTube](https://www.youtube.com/watch?v=WWZX8RWLxIk){ target=_blank }

=== "JavaScript #10: Eventos DOM"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/wWnBB-mZIvY" title="JavaScript #10: Eventos DOM" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    Como reagir a cliques e outras ações do usuário. [Abrir no YouTube](https://www.youtube.com/watch?v=wWnBB-mZIvY){ target=_blank }


## Por que importa

O frontend é o que o usuário vê, mas não é onde a segurança mora. Aqui o objetivo é que a interface seja **segura** (não executa código de terceiros), **fiel** (mostra o que está no banco) e **fácil de manter** (arquivos pequenos, cada um com um papel).

??? question "Explique antes de mudar"
    1. Por que o painel do admin usa `escapeHtml` e os portais do aluno e do professor não? O que aparece na tela se um aluno se chamar `<b>Ana</b>`?
    2. O admin marca um aluno como "pago" no computador dele. O que o aluno vê ao abrir o portal no celular? Por quê?

## 7.1 XSS nos portais

O painel do admin usa [`escapeHtml`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/script.js#L131) antes de colocar nomes no HTML, o que é ótimo: você já conhece a solução. Os portais do aluno e do professor não usam, e montam HTML com dados vindos do banco via `innerHTML`.

Se alguém cadastrar um nome como `<img src=x onerror="alert(1)">`, esse código roda no navegador de quem abrir a página. Isso se chama [XSS](https://developer.mozilla.org/pt-BR/docs/Glossary/Cross-site_scripting), e com o token no `localStorage` um script desses consegue roubar a sessão.

**O que fazer:** escape tudo que vem do banco, ou use `textContent` quando for só texto. Mova `escapeHtml` para um arquivo compartilhado e use nos três painéis.

=== ":material-close-circle: Antes"

    ```javascript
    card.innerHTML = `<div class="person-name">${aluno.nome}</div>`;
    // se aluno.nome for <img src=x onerror="...">, o script roda
    ```

=== ":material-check-circle: Depois (escapando)"

    ```javascript
    import { escapeHtml } from './utils.js';

    card.innerHTML = `<div class="person-name">${escapeHtml(aluno.nome)}</div>`;
    ```

=== ":material-check-circle: Depois (só texto)"

    ```javascript
    const nome = document.createElement('div');
    nome.className = 'person-name';
    nome.textContent = aluno.nome;  // nunca vira HTML
    card.append(nome);
    ```

```javascript
// js/utils.js
export function escapeHtml(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
```

## 7.2 Fonte única de verdade

Os scripts guardam listas de alunos, professores, horários e pagamentos no `localStorage` como cache. Isso faz o que aparece na tela poder divergir do banco. Depois da [etapa 5](05-modelagem.md), o banco é a única verdade: o `localStorage` deve guardar só o token e preferências como o tema.

## 7.3 Arquivos grandes demais

`script.js` tem cerca de 1.400 linhas. Divida em [módulos ES](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Modules):

```text
js/
├── api.js        # todas as chamadas fetch, com o header de autenticação
├── utils.js      # escapeHtml, formatação de datas e moeda
├── admin/
│   ├── alunos.js
│   ├── professores.js
│   └── horarios.js
└── admin.js      # junta tudo
```

```html
<script type="module" src="js/admin.js"></script>
```

Você não precisa escrever o `api.js` do zero: ele já existe dentro do `script.js`. A função [`apiRequest`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/script.js#L47-L70) coloca o token, trata o 401 e transforma erro da API em exceção. O problema é que ela está presa dentro do painel do admin, e os portais repetem a busca à mão, sem ela ([`portal_aluno.js:56`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/portal_aluno.js#L56-L100), [`portal_professor.js:74`](https://github.com/ls2075662-bit/Edmusys/blob/16a38db/EdMusys/view/js/portal_professor.js#L74-L120)).

**O que fazer:** mova a função para um módulo e importe nos três painéis.

```javascript
// js/api.js
export async function apiRequest(url, options = {}) {  // (1)!
  const token = localStorage.getItem("edmusys_token");
  const resp = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (resp.status === 401) {
    localStorage.removeItem("edmusys_token");
    window.location.replace("landing_page_edmusys.html");
    throw new Error("Sessão expirada.");
  }
  if (resp.status === 204) return null;

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data.detail || "Erro ao processar solicitação no servidor.");
  return data;
}
```

1. É a sua função, só com `export` na frente. Quem precisar dela faz `import`.

```javascript
// js/portal_aluno.js
import { apiRequest } from "./api.js";

const aluno = await apiRequest("/api/alunos/me");  // (1)!
```

1. Com o endpoint `/me` da [etapa 3](03-seguranca.md#32-o-aluno-baixa-a-lista-de-todos), o portal pede só os dados do próprio aluno.

## 7.4 A proteção de página é só visual

O `auth.js` checa se existe um token no `localStorage`, mas não se ele é válido nem qual é o papel real. Tudo bem, desde que você lembre: quem protege os dados é a API (etapa 3). A guarda no frontend serve só para a experiência do usuário.

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Qual linha está protegida contra XSS?</p>
<div class="ed-quiz__opcoes"><button type="button">el.innerHTML = aluno.nome</button><button type="button">el.textContent = aluno.nome</button><button type="button">el.outerHTML = aluno.nome</button><button type="button">document.write(aluno.nome)</button></div>
<p class="ed-quiz__explicacao">💡 textContent nunca interpreta o valor como HTML.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">O que deve ficar no localStorage depois das melhorias?</p>
<div class="ed-quiz__opcoes"><button type="button">Lista de alunos e pagamentos.</button><button type="button">Só o token e preferências como o tema.</button><button type="button">A senha do usuário.</button><button type="button">Nada, nem o token.</button></div>
<p class="ed-quiz__explicacao">💡 Os dados vêm sempre da API; o banco é a única fonte de verdade.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">Para que serve um api.js central?</p>
<div class="ed-quiz__opcoes"><button type="button">Para deixar o site mais bonito.</button><button type="button">Para concentrar os fetch, o header de autenticação e o tratamento de 401.</button><button type="button">Para substituir o backend.</button><button type="button">Para guardar o banco no navegador.</button></div>
<p class="ed-quiz__explicacao">💡 Um lugar só para falar com a API facilita manter e corrigir.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Todo dado do banco escapado antes de ir para `innerHTML`
- [ ] `localStorage` só com token e preferências
- [ ] Chamadas à API centralizadas em `api.js`, usadas pelos três painéis
- [ ] `escapeHtml` compartilhado e usado também nos portais
- [ ] `script.js` dividido em módulos
