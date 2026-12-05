# 1. Requisitos: o ponto de partida

!!! abstract "Nesta etapa"
    Você vai aprender a escrever requisitos verificáveis, encontrar contradições, criar critérios de aceitação e montar uma matriz de rastreabilidade.

    <span class="ed-badge">Esforço: Médio</span> <span class="ed-badge">Antes: Ler o Documento de Requisitos v1.3 e a Especificação v1.1</span>

## :material-youtube: Assista

Uma aula do Curso em Vídeo para acompanhar esta etapa.

=== "POO #07a: Relacionamento entre classes"

    <div class="ed-video" style="position:relative;width:100%;aspect-ratio:16/9"><iframe width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;border:0" src="https://www.youtube-nocookie.com/embed/GLHbxDU9iBA" title="POO #07a: Relacionamento entre classes" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

    Aula do Gustavo Guanabara (Curso em Vídeo) sobre como classes se relacionam, base para ler e desenhar o diagrama de classes da seção 1.7. [Abrir no YouTube](https://www.youtube.com/watch?v=GLHbxDU9iBA){ target=_blank }

!!! note "Sobre os vídeos desta etapa"
    O Curso em Vídeo não tem aula sobre levantamento e escrita de requisitos. Esta aula cobre só a parte de relacionamento entre classes. Para o resto, use as referências da página [Referências](../referencias.md).


## Por que começar por aqui

Código bom implementando o requisito errado continua errado. Antes de mexer no sistema, vale garantir que o **Documento de Requisitos (v1.3)** e a **Especificação (v1.1)** dizem exatamente o que a escola precisa, sem contradições. Tudo o que vem depois (banco, testes, camadas) usa esses documentos como referência.

E uma boa notícia: os documentos já estão **acima da média** para um trabalho de APOO. Têm visão do cliente e visão de projeto separadas, minimundo bem escrito, RF, RNF e RN codificados, escopo negativo, riscos, glossário e casos de uso com fluxos de exceção. O que falta é **precisão**.

## Conceitos que você vai usar

Segundo a ISO/IEC/IEEE 29148 (a norma que substituiu a IEEE 830), um requisito bem escrito é:

| Característica | Pergunta para testar |
|---|---|
| **Inequívoco** | Duas pessoas lendo entendem a mesma coisa? |
| **Verificável** | Dá para escrever um teste que diga "passou" ou "falhou"? |
| **Consistente** | Não contradiz outro requisito, regra ou diagrama? |
| **Completo** | Cobre os casos de borda ("e se...?")? |
| **Rastreável** | Dá para ligar ao caso de uso, à classe, ao código e ao teste? |

!!! tip "Teste rápido"
    Se você não consegue escrever um critério de aceitação para o requisito, ele ainda não está pronto.

## 1.1 A mensalidade não tem ciclo mensal

A RN09 diz que todo aluno começa "Pendente" e o RF06 deixa o admin trocar para "Pago". Mas **o que acontece no mês seguinte?** Do jeito que está escrito, depois de pago o aluno fica pago para sempre.

**O que fazer:** criar o conceito **Mensalidade** (aluno, mês de referência, valor, data de pagamento) e uma regra nova, por exemplo:

> RN13. No primeiro dia de cada mês, o sistema gera uma mensalidade com status "Pendente" para cada aluno ativo, com o valor do plano contratado.

## 1.2 Regras que se contradizem

**RN02.** "Não pode haver duplicidade de CPF ou e-mail **dentro de um mesmo perfil**." Se a restrição já é só dentro do mesmo perfil, repetir dados entre Professor e Aluno já é permitido, e a "exceção" não é exceção. Pior: a regra deixa um Administrador e um Aluno usarem o mesmo e-mail, e o RF01 só prevê escolha de portal para Professor + Aluno.

Perguntas que o documento precisa responder:

- Um administrador pode ter o mesmo e-mail de um aluno? Se sim, o que o login faz?
- No vínculo duplo existem duas senhas, uma em cada registro? E se forem diferentes?

Veja como a regra pode ficar mais precisa:

=== "Antes"

    > **RN02.** Não pode haver duplicidade de CPF ou e-mail dentro de um mesmo perfil de ator. Contudo, como exceção controlada, um Professor pode registrar-se também como Aluno de outro instrumento musical, permitindo que seus dados cadastrais se repitam entre os registros de Professor e Aluno.

=== "Depois"

    > **RN02.** Cada CPF e cada e-mail identificam **uma única pessoa** no sistema, qualquer que seja o perfil.
    >
    > **RN02.1.** Uma pessoa com perfil Professor pode ter também o perfil Aluno, desde que em instrumento diferente (RN03). Os dois perfis compartilham os mesmos dados pessoais e a mesma senha.
    >
    > **RN02.2.** Uma pessoa com perfil Administrador não pode ter outro perfil.

A versão "depois" responde às duas perguntas e deixa claro como o login deve se comportar.

**Super Administrador.** `PerfilAcesso` tem `SUPER_ADMIN` e `ADMIN`, e o glossário diz que o Super Admin gerencia os outros administradores. Mas o RF02 deixa **qualquer** admin criar outro, e nenhum requisito diferencia os dois. Ou ele ganha requisitos próprios, ou sai do modelo.

**RN11 x RK04.** A RN11 apaga em cascata os agendamentos ao excluir aluno ou professor. O RK04 diz que perder histórico é um risco. A cascata **é** a perda de histórico. Uma alternativa comum é inativar o registro (exclusão lógica) em vez de apagar.

## 1.3 O caso de borda que vira falha de segurança

Se o único administrador excluir a própria conta (RF12), o sistema volta a ter 0 administradores e, pela RN04, **o cadastro público reabre**. Qualquer pessoa vira administrador.

**O que fazer:** adicionar a regra "o sistema não permite excluir o último administrador".

!!! question "Exercício"
    Para cada RN, pergunte "e se for o último?", "e no mês seguinte?", "e se existir em dois perfis?". Anote o que o documento não responde.

## 1.4 Lacunas

- **Plano x aulas:** nada impede um aluno do plano 1x de ter 3 aulas por semana. Falta uma RN ligando plano e grade.
- **Disponibilidade declarada:** a RN06 bloqueia choque com aulas já marcadas. Mas a aula também precisa respeitar os dias e horários disponíveis cadastrados? E como o sistema sabe que o Professor X e o Aluno Y são a mesma pessoa: pelo CPF ou pela associação?
- **RF05 x UC05:** o RF05 fala em marcar, **alterar e cancelar**, mas o UC05 só especifica marcar.
- **UC13:** o professor pode deixar de ser aluno? O que acontece com o vínculo?
- **RNF de privacidade (LGPD):** o sistema guarda CPF e data de nascimento, muitas vezes de menores. É o RNF mais importante que falta.
- **Premissas e restrições:** tecnologia, hospedagem, volume esperado de alunos.
- **Backup:** aparece no glossário, mas nenhum requisito pede.

## 1.5 Requisitos que não dá para testar

| Requisito | Problema | Sugestão |
|---|---|---|
| RF08 "exibir imediatamente" | "Imediatamente" não se mede | "Ao abrir o Portal do Aluno, o status da mensalidade do mês é a primeira informação exibida." |
| RNF02 "intuitiva e responsiva" | Subjetivo | "Telas utilizáveis de 360 px a 1920 px; toda validação mostra a mensagem junto ao campo." |
| RNF05 "menos de 2 segundos" | Bom, mas sem carga | "... com até 500 alunos e 20 usuários simultâneos." |
| RN07 "07:00 às 20:00" | 20:00 é início ou fim? Quanto dura a aula? | "Aulas de 60 min, começando em hora cheia entre 07:00 e 20:00." |

Um **critério de aceitação** no formato Gherkin resolve a maioria desses casos e, mais à frente, vira teste automatizado ([etapa 4](04-testes.md)):

```gherkin
Dado que o professor Márcio tem aula na segunda às 18:00
Quando o administrador agenda outra aula com Márcio na segunda às 18:00
Então o sistema recusa o agendamento
E exibe "Professor já possui aula neste horário"
```

## 1.6 Classificação e conceitos

- **RNF01 mistura duas coisas:** "senha com hash" é RNF de segurança; "cada perfil acessa só o que é autorizado" já é a RN10.
- **RN05 e RN07 fixam valores.** Preço do plano e horário de funcionamento são **dados configuráveis**. A regra é "o valor da mensalidade é o do plano contratado". Se o preço mudar, nem o documento nem o código deveriam mudar.
- **Hash não é criptografia.** O glossário chama de "criptografia" o que o bcrypt faz. Hash é de mão única (não dá para voltar à senha); criptografia é reversível com a chave.
- **Prioridades:** 10 dos 13 RF são "Alta". Quando quase tudo é alta prioridade, a prioridade não ajuda a decidir. Experimente MoSCoW (Must, Should, Could, Won't).

## 1.7 Casos de uso e diagramas

**Diagrama de casos de uso**

- "Gerenciar Alunos" aparece duas vezes e falta "Gerenciar Professores".
- Confira se o Aluno está ligado a "Consultar Agenda de Aulas" (RF07).
- "Preencher instrumento automático" é um passo do sistema, não um objetivo do ator. Use «include» só para comportamento reaproveitado por **vários** casos de uso.
- Nomeie caso de uso pelo objetivo do ator: "Consultar Situação Financeira" em vez de "Notificar Status Financeiro".
- Use só o identificador UCxx ("Caso de Uso 01 — UC05" confunde).

**Modelo de domínio**

É **conceitual**: conceitos do negócio e associações. `id`, `senhaHash`, `List<...>` e enums são detalhes de projeto. E faltam conceitos do minimundo: **Plano**, **Mensalidade** e **Instrumento**.

**Diagrama de classes**

- Erros de digitação: `VOLAO` e `VOLIAO` (Violão e Violino), `SEXADO` (Sábado), `inslrumento`, `listerAlunosVinsclados`.
- `excluirConta()` duplicado e `alterarDadosConta(nome, string, email, emall, senha)` com assinatura quebrada.
- `Professor.criarAgendamento(...)` contradiz o RF05 (só o admin agenda).
- Cardinalidades diferentes do modelo de domínio: "gerencia" está 1 aqui e 0..1 lá (a RN12 exige 0..1); "registra-se como" está 0..\* aqui e 0..1 lá.
- `getValorMensalidade(): float`: dinheiro não se guarda em ponto flutuante. Use `Decimal` ou centavos em inteiro.

**Diagrama de sequência (Agendar Aula)**

- `verificarDisponibilidade` confere a disponibilidade **declarada** do aluno e do professor, não se já existe aula marcada naquele horário. Para atender a RN06, alguém precisa consultar os agendamentos existentes.
- A janela da RN07 não é validada.

**Diagrama de atividade (Agendar Aula)**

- A mesma condição de erro tem dois retornos (um laço em "Confere dados" e uma linha até "Seleciona o aluno"). O UC05 diz que volta ao passo 5. Deixe um retorno só, para "Define professor, dia e horário".
- "Confirma agendamento" não tem saída. A ordem deveria ser: Desiste? não → Confirma → Confere dados.

## 1.8 Versionamento

Os dois documentos têm históricos separados (Requisitos na 1.3, Especificação na 1.1), mas mudam nas mesmas datas. Quem lê acha que a Especificação 1.1 é mais antiga. Numere os dois juntos ou coloque na capa "baseada no Documento de Requisitos v1.3".

## 1.9 Matriz de rastreabilidade

Monte uma tabela ligando cada requisito ao resto. Ela mostra na hora o que ainda não foi feito.

| Requisito | Caso de uso | Classe / método | Arquivo no código | Teste | Status |
|---|---|---|---|---|---|
| RF05 / RN06 | UC05 | `AgendamentoController.agendarAula` | `controller/agendamento_controller.py` | — | ⚠️ Sem checagem de choque |
| RF06 / RN09 | UC06 | `Aluno.alterarStatusPagamento` | — | — | ❌ Só no navegador |
| RF13 / RN03 | UC13 | `Professor.registrarComoAluno` | — | — | ❌ Não implementado |
| RN01 | UC02 | `Administrador.validarCpf` | `controller/admin_controller.py` | — | ⚠️ Sem Módulo 11 |

## Teste seus conhecimentos

Clique na alternativa que você acha correta. A explicação aparece logo depois.

<div class="ed-quiz" data-correta="2">
<p class="ed-quiz__pergunta">Qual destes requisitos é verificável?</p>
<div class="ed-quiz__opcoes"><button type="button">O sistema deve ser rápido.</button><button type="button">A interface deve ser intuitiva.</button><button type="button">A grade semanal deve carregar em menos de 2 s com 500 alunos cadastrados.</button><button type="button">O aluno deve ver a mensalidade imediatamente.</button></div>
<p class="ed-quiz__explicacao">💡 Só a terceira tem um critério objetivo (tempo e volume). As outras dependem da opinião de quem testa.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="0">
<p class="ed-quiz__pergunta">Por que &quot;Preencher instrumento automático&quot; não deveria ser um caso de uso com «include»?</p>
<div class="ed-quiz__opcoes"><button type="button">Porque é um passo do sistema dentro de Agendar Aula, não um objetivo do ator.</button><button type="button">Porque «include» só pode ser usado com o ator Aluno.</button><button type="button">Porque casos de uso não podem ter verbos.</button><button type="button">Porque o instrumento deveria ser digitado pelo admin.</button></div>
<p class="ed-quiz__explicacao">💡 «include» é para comportamento reaproveitado por vários casos de uso. Um passo interno vira uma linha do fluxo principal.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

<div class="ed-quiz" data-correta="1">
<p class="ed-quiz__pergunta">O que acontece hoje, pelas regras do documento, se o último administrador excluir a própria conta?</p>
<div class="ed-quiz__opcoes"><button type="button">Nada, a conta não pode ser excluída.</button><button type="button">O sistema volta ao estado &quot;virgem&quot; e o cadastro público de administrador reabre.</button><button type="button">Todos os alunos são excluídos em cascata.</button><button type="button">O professor mais antigo vira administrador.</button></div>
<p class="ed-quiz__explicacao">💡 RF12 permite excluir a conta e RN04 reabre o cadastro quando há 0 administradores. Falta uma regra proibindo excluir o último.</p>
<button type="button" class="ed-quiz__refazer">Tentar de novo</button>
</div>

## Checklist

Marque cada item quando terminar. O progresso fica salvo neste navegador.

- [ ] Mensalidade modelada com ciclo mensal (conceito + regra)
- [ ] RN02, Super Admin e RN11 x RK04 resolvidos
- [ ] Regra que impede excluir o último administrador
- [ ] RNF de LGPD e seção de premissas e restrições
- [ ] Todo RF e RN com pelo menos um critério de aceitação
- [ ] Diagramas corrigidos e consistentes entre si
- [ ] Matriz de rastreabilidade completa
- [ ] Documentos com versão alinhada
