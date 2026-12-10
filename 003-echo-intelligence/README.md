# Project Echo 3.0 | Intelligence

Uma entidade visual que ouve, responde e transforma a própria representação. Terceira versão do projeto didático (Basic → Reactive → Intelligence → Commerce).

## Executar sem IA

Abra a pasta pelo Live Server do VS Code ou execute `python server.py` e abra http://127.0.0.1:8000. O modo **Demonstração** usa regras locais; não requer Ollama, chave de API ou dependências. O modo local requer o servidor Python e a página servida por ele.

Experimente: “Explique o DNA”, “Mostre uma galáxia”, “Mostre um cristal”, “Mais energia”, “Fique calmo”, “Mostre Saturno”, “Volte ao normal”. A demonstração não é uma IA generativa e não responde a perguntas abertas.

## Executar com IA real (local)

1. Instale [Ollama](https://ollama.com/) e Python 3.10 ou superior.
2. Execute `ollama pull qwen3:4b` (download inicial; hardware e tempo dependem da máquina). Confirme que o serviço Ollama está ativo (`ollama serve` se não estiver).
3. Na pasta do projeto, execute `python server.py`.
4. Acesse http://127.0.0.1:8000 e selecione **LLM local · Ollama**. Faça uma pergunta aberta.
5. Para usar outro modelo já instalado (`ollama list`), configure `ECHO_MODEL` antes de executar o servidor. PowerShell: `$env:ECHO_MODEL='nome:tag'`; bash: `export ECHO_MODEL='nome:tag'`.

O servidor envia a solicitação para `http://127.0.0.1:11434/api/chat`, usando `format` com JSON Schema. O exemplo de modelo é uma escolha inicial, não uma exigência; escolha um modelo compatível com saídas estruturadas e com sua máquina. Não exponha o servidor à rede: é um protótipo local, não um serviço de produção. Não há chaves no frontend. Documentação: https://docs.ollama.com/capabilities/structured-outputs

## Contrato JSON

```json
{"reply":"O DNA possui uma estrutura de dupla hélice.","intent":"explain","visual":{"shape":"helix","color":"#65F3B1","energy":0.45,"rotation":0.4}}
```

`shape`: sphere, saturn, ocean, fire, galaxy, crystal, helix. `intent`: explain, create, greet, guide, unknown. `color`: hexadecimal RGB. `energy` e `rotation`: números entre 0 e 1. O backend e o frontend validam a saída. Campos não reconhecidos não são executados. O motor gráfico só aceita parâmetros, nunca JavaScript vindo do LLM. As formas são estilizadas, não modelos científicos precisos. A intenção é metadado, não uma autorização para ações externas.

O painel mostra o JSON e os últimos quatro turnos, armazenados apenas em memória na página. Ao reiniciar ou mudar de modo, o histórico é apagado. No modo local, o texto e os quatro turnos são enviados ao backend e Ollama. O áudio do microfone é analisado no navegador; a transcrição da Web Speech API pode depender de serviço remoto do navegador. Não use dados pessoais de alunos para testar. Não há persistência no servidor implementado. O modelo pode cometer erros factuais.

## Arquitetura

- `js/main.js`: máquina de estados, eventos, histórico, timeout e cancelamento da interface.
- `js/semantic.js`: adaptador de inteligência, simulador e validação do contrato.
- `js/intelligence.js`: regras legadas do Basic.
- `js/sphere.js`: Canvas 2D com projeção 3D, formas e interpolação.
- `js/audio.js`: RMS, FFT, microfone e sinal sintético.
- `js/speech.js`: reconhecimento e síntese de voz.
- `js/states.js`: perfis visuais.
- `server.py`: servidor HTTP local e adaptador para Ollama.

O cancelamento interrompe a espera do frontend; não garante interromper uma inferência já em execução no Ollama. O timeout do backend é 55 s e o do frontend 65 s. Falhas são exibidas, sem fingir respostas da IA. Use texto se o microfone não funcionar. A síntese usa eventos e pulsos simulados, não espectro real da saída de voz.

## Aula sugerida (2 encontros de 4h, incluindo intervalos)

Encontro 1: 30 min exploração; 45 min JSON e tipos; 45 min regras e contexto; 30 min intervalo; 50 min parâmetros e novas formas; 40 min testes e demonstrações.

Encontro 2: 30 min arquitetura cliente-servidor; 45 min configuração prévia do LLM e teste de endpoint; 45 min prompt e saídas estruturadas; 30 min intervalo; 55 min integração e erros; 35 min apresentações. Baixe os modelos antes da aula. Caso não haja hardware suficiente, use o simulador e explique a integração com o backend.

Desafio: implemente uma nova geometria (altere a lista de formas, o esquema Python, o motor e os testes), experimente um prompt e verifique se parâmetros inválidos são rejeitados. Evidências: JSON válido, mudança visual coerente, comando contextual e tratamento de erro. Na fase Commerce, observe como a coleta de campos e as ações permitidas são limitadas por regras de negócio e confirmação humana.

## Testes

Com Node.js e Python instalados, execute:

```bash
node tests/rules.test.cjs
node tests/audio.test.cjs
node tests/semantic.test.cjs
python tests/test_server.py
```

Os testes Python simulam a resposta do Ollama. Uma execução com modelo real e dispositivos de voz deve ser verificada no ambiente de aula.


[Spec](../.specs/003-echo-intelligence.md) · [Próxima fase: Commerce](../004-echo-commerce/README.md) · [Início](../README.md)
