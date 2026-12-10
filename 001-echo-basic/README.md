# PROJECT ECHO / 01 — Basic

Uma interface experimental que escuta, interpreta comandos e responde com voz, cor e geometria. É um projeto didático, não um assistente de IA generativa.

## Executando

1. Abra a pasta 001-echo-basic no VS Code.
2. Abra o `index.html` usando Live Server, ou execute no terminal `python -m http.server 8000` (Windows: `py -m http.server 8000`). Acesse http://localhost:8000.
3. Recomenda-se testar primeiro no Chrome desktop, com internet e permissão de microfone. Outros navegadores podem não oferecer reconhecimento de voz. O recurso pode usar serviços remotos do navegador; não utilize informações pessoais nos testes.
4. Clique em Iniciar conversa e diga “mostre Saturno”. Também é possível digitar ou clicar em um comando de exemplo. Não é necessário instalar dependências, criar contas ou utilizar chaves de API. O modo texto funciona offline; a voz depende do navegador e do sistema.

## O que experimentar

| Comando | Comportamento |
|---|---|
| Olá | Apresentação |
| Mostre Saturno | Esfera com anéis, tons dourados |
| Mostre o oceano | Geometria ondulada, tons azuis |
| Mostre fogo | Geometria alongada, tons quentes |
| Que horas são? | Horário local |
| Volte ao normal | Geometria original |
| Uma frase desconhecida | Resposta de fallback |

Os estados são `idle`, `listening`, `thinking`, `speaking` e `error`. O tema visual fica ativo até outro comando ou reinício. A interface mantém o indicador de estado separado da cor temática do motor gráfico. No modo sem áudio, o estado de resposta dura brevemente para demonstrar o ciclo.

## Organização

```
001-echo-basic/
├── index.html          # Interface e controles
├── style.css           # Identidade visual e responsividade
├── js/
│   ├── states.js       # Configuração dos estados e temas
│   ├── sphere.js       # Motor gráfico pronto (Canvas 2D + projeção 3D)
│   ├── intelligence.js # Comandos e regras
│   ├── speech.js       # Adaptador de voz
│   └── main.js         # Controle de eventos e transições
├── tests/              # Teste automatizado das regras
└── README.md
```

O motor usa uma esfera de Fibonacci e conexões por proximidade, projetadas em 2D. Não utiliza Three.js nesta etapa para reduzir a instalação e facilitar a distribuição. O motor já está fornecido: não é necessário dominar as equações para começar. A pulsação de escuta e fala é simulada pelo estado, não mede a intensidade do microfone nem é sincronizada com a fala sintetizada. Isso é a evolução planejada da versão Reactive.

## Roteiro de aula (2 horas)

- 15 min: explorar a interface e identificar entrada, processamento e saída.
- 20 min: ler `states.js` e alterar duas propriedades de um estado.
- 25 min: ler `intelligence.js` e adicionar três comandos e respostas.
- 25 min: investigar `speech.js` e identificar eventos de início, resultado, erro e fim.
- 25 min: criar uma identidade e um novo tema geométrico (ou adaptar um existente).
- 10 min: testar e demonstrar a versão do grupo.

### Desafio

Crie uma entidade com uma identidade própria. Implemente três comandos novos, sendo pelo menos um deles desconhecido na versão inicial. Escolha uma cor e um comportamento visual. Teste também a ausência de permissão do microfone e a entrada de texto. O objetivo não é memorizar as fórmulas do motor, mas compreender como eventos disparam mudanças de estado e como regras produzem respostas.

### Critérios de verificação

- O estado visual comunica o que o sistema está fazendo, também por texto.
- Comandos conhecidos e desconhecidos recebem respostas coerentes.
- O modo texto continua utilizável sem reconhecimento de voz.
- A interface volta ao repouso depois da resposta e permite reiniciar.
- O grupo consegue explicar a função de cada arquivo alterado.

## Testes

Execute `node tests/rules.test.cjs` para verificar a lógica de comandos, se tiver Node.js instalado. Para testar o microfone e o áudio, utilize um navegador real com os dispositivos habilitados.

## Próximas versões

02 — Reactive: Web Audio API, volume RMS e espectro, deformações dirigidas pelo microfone.
03 — Intelligence: respostas de um LLM por meio de um backend, com contrato de resposta estruturada e validação.
04 — Commerce: integração específica com a loja-escola, após análise do projeto existente. O motor visual e os adaptadores permanecem independentes da fonte de respostas.

Referência: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API


[Spec](../.specs/001-echo-basic.md) · [Próxima fase: Reactive](../002-echo-reactive/README.md) · [Início](../README.md)
