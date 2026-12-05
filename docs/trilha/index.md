# Trilha de melhorias

As etapas estão em ordem de prioridade. As primeiras são mais rápidas e protegem o projeto; as últimas exigem mais refatoração.

| Etapa | Tema | Esforço | O que você aprende |
|---|---|---|---|
| 1 | [Arrumando o repositório](01-repositorio.md) | Pequeno | README, dependências, .gitignore, commits |
| 2 | [Segurança e dados pessoais](02-seguranca.md) | Médio | Autenticação x autorização, LGPD, variáveis de ambiente |
| 3 | [Testes automatizados](03-testes.md) | Médio | pytest, TestClient, banco de teste |
| 4 | [Modelagem do banco](04-modelagem.md) | Grande | Normalização, constraints, migrações |
| 5 | [Organizando em camadas](05-camadas.md) | Grande | Service, repository, dependências do FastAPI |
| 6 | [Frontend](06-frontend.md) | Médio | XSS, módulos ES, fonte única de verdade |

## Como trabalhar cada etapa

1. Crie uma branch: `git switch -c etapa-1-repositorio`.
2. Faça commits pequenos, cada um com um assunto só.
3. Abra um Pull Request descrevendo **o que** mudou e **por quê**.
4. Marque o checklist da etapa antes de pedir revisão.
