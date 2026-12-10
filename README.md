# Project Echo
## Beyond the Interface | Uma jornada de desenvolvimento web

Boas-vindas! Este repositório é um espaço de experimentação. Você não precisa saber programar tudo o que encontrará aqui. A graça está em descobrir como pequenos conhecimentos se conectam para construir algo que talvez pareça impossível.

Imagine uma loja. Para comprar, você procura um produto, abre uma página, escolhe a quantidade e preenche um formulário. E se fosse possível fazer tudo isso conversando com a própria interface?

Vamos começar pelo começo: uma página web. Depois, vamos dar presença, sentidos, inteligência e propósito a uma entidade digital chamada Echo.

> O objetivo não é decorar código. É compreender o que ele faz, experimentar mudanças e aprender a explicar suas decisões.

## Comece por aqui

| Ordem | Projeto | O que você vai descobrir |
| --- | --- | --- |
| 000 | [Echo Zero — The Interface](000-echo-zero/README.md) | Estrutura e aparência de uma loja tradicional: HTML e CSS. |
| 001 | [Echo Basic — Presence](001-echo-basic/README.md) | Como eventos, condições e estados dão vida a uma interface. |
| 002 | [Echo Reactive — Perception](002-echo-reactive/README.md) | Como o som se transforma em movimento. |
| 003 | [Echo Intelligence — Understanding](003-echo-intelligence/README.md) | Como um modelo de IA conversa com um programa usando dados estruturados. |
| 004 | [Echo Commerce — Purpose](004-echo-commerce/README.md) | Como uma conversa se torna uma compra simulada em uma tela. |
| Final | [Beyond the Interface](BEYOND-THE-INTERFACE.md) | Sua missão criativa: reinterpretar a interface. |

Siga a ordem indicada pelo professor. Cada pasta é uma versão independente. Não misture arquivos nem instale todas as tecnologias de uma vez. A última versão é o grande finale; vale deixar a descoberta para o momento certo.

## Prólogo — Echo Zero
Antes de ouvir uma voz ou perceber um movimento, a web precisa ter estrutura. Nesta fase, explore a loja-escola: vitrine, detalhes de produto, checkout e confirmação.

HTML organiza o conteúdo. CSS estabelece a aparência. Links conectam páginas. As telas são exemplos didáticos, não uma loja real. Experimente alterar um título, uma cor ou a disposição dos cartões. Recarregue e observe.

## Project Echo

### 1. Echo Basic
**A inteligência ganha presença.**

JavaScript, eventos e máquina de estados.

A entidade ouve comandos, responde e altera cor e geometria. As respostas são regras programadas, não um LLM. A animação de escuta e fala é simulada. HTML e CSS continuam dando forma à interface; JavaScript acrescenta comportamento.

### 2. Echo Reactive
**A inteligência percebe o ambiente.**

Web Audio API e processamento de sinais.

A entidade reage ao áudio real do microfone. Volume e frequências modificam a aparência; o simulador permite experimentar sem microfone. Não é preciso dominar toda a matemática para começar.

### 3. Echo Intelligence
**A inteligência interpreta e se representa.**

LLMs, contexto e Structured Outputs.

A entidade pode receber JSON com resposta e parâmetros visuais. O modo demonstração funciona sem modelo; o modo local usa Ollama e Python. Observe a diferença entre regras e IA generativa e a importância da validação.

### 4. Echo Commerce
**A inteligência interage com uma aplicação.**

Tool Calling, regras de negócio e confirmação humana.

A loja e o Echo se encontram. Uma conversa coleta produto, quantidade e meio de pagamento fictício. O programa pergunta o que falta, calcula o total, apresenta o resumo e pede confirmação. Tudo na mesma tela. O conceito de Tool Calling é ilustrado por um contrato de extração de campos e funções autorizadas, não por uma API nativa de ferramentas. O LLM é opcional e nunca confirma a compra.

## A evolução do projeto

✓ = disponível; — = não implementado ou não se aplica.

| Funcionalidade | Zero | Basic | Reactive | Intelligence | Commerce |
| --- | :---: | :---: | :---: | :---: | :---: |
| HTML e CSS | ✓ | ✓ | ✓ | ✓ | ✓ |
| Vitrine de produtos | ✓ | — | — | — | ✓ |
| Comunicação por voz | — | ✓ | ✓ | ✓ | ✓ |
| Máquina de estados | — | ✓ | ✓ | ✓ | ✓ |
| Transformações geométricas | — | ✓ | ✓ | ✓ | ✓ |
| Reatividade sonora real | — | — | ✓ | ✓ | ✓ |
| Análise de frequências | — | — | ✓ | ✓ | ✓ (graves/agudos) |
| Simulador de áudio | — | — | ✓ | ✓ | — |
| Integração com LLM local opcional | — | — | — | ✓ | ✓ |
| Respostas estruturadas | — | — | — | ✓ | ✓ (campos) |
| Memória contextual | — | — | — | ✓ (4 turnos) | ✓ (estado do pedido) |
| Controle visual pela IA | — | — | — | ✓ | — (estados locais) |
| Backend Python opcional | — | — | — | ✓ | ✓ |
| Validação de respostas do LLM | — | — | — | ✓ | ✓ (campos permitidos) |
| Inspetor de JSON | — | — | — | ✓ | ✓ (estado) |
| Compra guiada por conversa | — | — | — | — | ✓ |
| Confirmação e recibo na mesma tela | — | — | — | — | ✓ |

Commerce não replica todo o laboratório de Intelligence: sua prioridade é a jornada de compra. A animação durante a fala sintetizada não analisa o espectro da saída de voz.

## Como executar

1. Baixe pelo botão Code → Download ZIP do GitHub, ou use `git clone https://github.com/gabaugusto/loja-escola.git`.
2. Abra a pasta da fase indicada no VS Code.
3. Zero: abra index.html no navegador ou use Live Server.
4. Echo 001–004: use Live Server ou, na pasta da fase, `python -m http.server 8000` (Windows: `py -m http.server 8000`). Acesse http://localhost:8000. Encerre o servidor antes de iniciar outra fase.
5. Para voz, teste Chrome/Edge, permita o microfone e use localhost ou HTTPS. Se não funcionar, use texto. O reconhecimento pode depender de serviço remoto do navegador.
6. Ollama e Python para inferência são opcionais em 003 e 004. Consulte o README da fase quando o professor orientar. Node.js é necessário apenas para testes JS.

Não é necessário configurar React, Java, MySQL, contas pagas ou chaves de API. Use exclusivamente dados fictícios.

## Desenvolvendo com agentes de IA

Um agente de desenvolvimento pode ler, explicar, editar e testar código quando tem ferramentas e permissões. É diferente do Echo, que é uma interface do usuário. A IA ajuda a aprender; não substitui a leitura nem a responsabilidade de quem desenvolve.

| Onde | Para que serve |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Orientações gerais para trabalhar no repositório. |
| [docs/](docs/README.md) | Contexto e exemplos de documentação de produto. |
| [.skills/](.skills/README.md) | Exemplos de procedimentos especializados. |
| [.specs/](.specs/README.md) | Especificações pequenas e verificáveis. |

Leia o [guia de desenvolvimento com IA](docs/desenvolvimento-com-ia.md) quando começarmos a utilizar agentes. Ele apresenta os quatro guias específicos.

**Primeiro prompt:** “Leia AGENTS.md e a spec 000. Explique o HTML da loja como se eu estivesse aprendendo. Não altere arquivos.”

## Nosso combinado

Explore primeiro, faça uma mudança pequena, teste, explique o resultado e registre o que aprendeu. Use IA para perguntar, comparar ideias e revisar. Os exemplos avançados são referências, não exigências de implementação integral.

## O grande finale

Depois de conhecer as cinco fases, leia [Beyond the Interface](BEYOND-THE-INTERFACE.md).

Durante décadas, ensinamos pessoas a utilizarem computadores. Agora, nossa missão é imaginar como as máquinas podem compreender as pessoas.

**Bem-vindo ao Project Echo.**
