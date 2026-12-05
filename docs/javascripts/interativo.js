/* Guia Edmusys: checklist que salva o progresso, barras de progresso e quizzes.
   Tudo fica no localStorage do navegador de quem está estudando. */
(function () {
  const PREFIXO = "guia-edmusys:";

  function chavePagina(caminho) {
    return PREFIXO + "checklist:" + caminho.replace(/^\/+|\/+$/g, "").replace(/^guia-edmusys\//, "");
  }

  function ler(chave) {
    try { return JSON.parse(localStorage.getItem(chave)) || {}; } catch (e) { return {}; }
  }

  function desenharBarra(alvo, feitos, total) {
    if (!alvo || !total) return;
    const pct = Math.round((feitos / total) * 100);
    alvo.innerHTML =
      '<div class="ed-progress__bar"><div class="ed-progress__fill"></div></div>' +
      '<div class="ed-progress__label"></div>';
    alvo.querySelector(".ed-progress__fill").style.width = pct + "%";
    const label = alvo.querySelector(".ed-progress__label");
    label.textContent = pct === 100 ? "Etapa concluída! 🎉" : feitos + " de " + total + " itens concluídos (" + pct + "%)";
    label.classList.toggle("ed-completo", pct === 100);
  }

  function iniciarChecklist() {
    const caixas = document.querySelectorAll(".md-content .task-list-item input[type=checkbox]");
    if (!caixas.length) return;
    const chave = chavePagina(location.pathname);
    const estado = ler(chave);

    let barra = document.querySelector(".ed-progress[data-local]");
    if (!barra) {
      const lista = caixas[caixas.length - 1].closest("ul");
      barra = document.createElement("div");
      barra.className = "ed-progress";
      barra.dataset.local = "1";
      lista.parentNode.insertBefore(barra, lista);
    }

    function atualizar() {
      let feitos = 0;
      caixas.forEach(function (c, i) {
        c.closest(".task-list-item").classList.toggle("ed-feito", c.checked);
        if (c.checked) feitos++;
        estado[i] = c.checked;
      });
      estado.total = caixas.length;
      localStorage.setItem(chave, JSON.stringify(estado));
      desenharBarra(barra, feitos, caixas.length);
    }

    caixas.forEach(function (c, i) {
      c.disabled = false;
      c.checked = Boolean(estado[i]);
      c.addEventListener("change", atualizar);
    });
    atualizar();
  }

  function iniciarResumoDaTrilha() {
    // Nos cards das etapas (início e visão geral), adiciona uma barra antes do link "Abrir".
    document.querySelectorAll(".md-content .grid.cards li").forEach(function (card) {
      if (card.querySelector(".ed-progress")) return;
      const link = Array.from(card.querySelectorAll("a[href]")).find(function (a) {
        return /(0\d-[a-z]+)(\/|\.html)?$/.test(a.getAttribute("href"));
      });
      if (!link) return;
      const slug = link.getAttribute("href").match(/(0\d-[a-z]+)/)[1];
      const alvo = document.createElement("div");
      alvo.className = "ed-progress";
      alvo.dataset.pagina = "trilha/" + slug;
      link.closest("p").before(alvo);
    });
    document.querySelectorAll(".ed-progress[data-pagina]").forEach(function (alvo) {
      const estado = ler(PREFIXO + "checklist:" + alvo.dataset.pagina);
      const total = estado.total || 0;
      let feitos = 0;
      for (let i = 0; i < total; i++) if (estado[i]) feitos++;
      if (total) desenharBarra(alvo, feitos, total);
      else alvo.innerHTML = '<div class="ed-progress__label">Ainda não começou</div>';
    });
  }

  function iniciarQuizzes() {
    document.querySelectorAll(".ed-quiz").forEach(function (quiz) {
      if (quiz.dataset.pronto) return;
      quiz.dataset.pronto = "1";
      const correta = Number(quiz.dataset.correta);
      const botoes = quiz.querySelectorAll(".ed-quiz__opcoes button");
      botoes.forEach(function (botao, i) {
        botao.addEventListener("click", function () {
          botoes.forEach(function (b, j) {
            b.disabled = true;
            if (j === correta) b.classList.add("ed-certa");
          });
          if (i !== correta) botao.classList.add("ed-errada");
          quiz.classList.add("ed-respondido");
        });
      });
      const refazer = quiz.querySelector(".ed-quiz__refazer");
      if (refazer) refazer.addEventListener("click", function () {
        botoes.forEach(function (b) { b.disabled = false; b.classList.remove("ed-certa", "ed-errada"); });
        quiz.classList.remove("ed-respondido");
      });
    });
  }

  function iniciar() {
    iniciarChecklist();
    iniciarResumoDaTrilha();
    iniciarQuizzes();
  }

  // Compatível com a navegação instantânea do Material for MkDocs.
  if (typeof document$ !== "undefined") document$.subscribe(iniciar);
  else document.addEventListener("DOMContentLoaded", iniciar);
})();
