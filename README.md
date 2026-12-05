# Guia Edmusys

Trilha de aprendizado para evoluir o [Edmusys](https://github.com/ls2075662-bit/Edmusys), feita com [MkDocs Material](https://squidfunk.github.io/mkdocs-material/).

## Rodar localmente

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
mkdocs serve
```

Abra http://127.0.0.1:8000. As páginas ficam em `docs/`.

## Publicar

A cada push na `main`, o workflow `.github/workflows/pages.yml` gera o site e publica no GitHub Pages.
Na primeira vez, vá em **Settings → Pages → Build and deployment → Source** e escolha **GitHub Actions**.
