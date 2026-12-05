# Trilha de melhorias

As etapas estão em ordem. A primeira acerta **o que** o sistema deve fazer; as seguintes melhoram **como** ele faz.

| Etapa | Tema | Esforço | O que você aprende |
|---|---|---|---|
| 1 | [Requisitos](01-requisitos.md) | Médio | Requisitos verificáveis, consistência, critérios de aceitação, rastreabilidade |
| 2 | [Arrumando o repositório](02-repositorio.md) | Pequeno | README, dependências, .gitignore, commits |
| 3 | [Segurança e dados pessoais](03-seguranca.md) | Médio | Autenticação x autorização, LGPD, variáveis de ambiente |
| 4 | [Testes automatizados](04-testes.md) | Médio | pytest, TestClient, banco de teste |
| 5 | [Modelagem do banco](05-modelagem.md) | Grande | Normalização, constraints, migrações |
| 6 | [Organizando em camadas](06-camadas.md) | Grande | Service, repository, dependências do FastAPI |
| 7 | [Frontend](07-frontend.md) | Médio | XSS, módulos ES, fonte única de verdade |

## Como trabalhar cada etapa

1. Crie uma branch: `git switch -c etapa-2-repositorio`.
2. Faça commits pequenos, cada um com um assunto só.
3. Abra um Pull Request descrevendo **o que** mudou e **por quê**.
4. Marque o checklist da etapa antes de pedir revisão.

Na etapa 1 o trabalho é nos documentos, não no código. Revise com o professor orientador antes de seguir.
