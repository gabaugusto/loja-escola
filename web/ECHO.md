# ECHO / Commerce 4.1
Uma compra simulada, inteiramente em uma tela, com a voz como interface principal.
## Rodar
Na pasta web: `python -m http.server 8000`; abra http://localhost:8000 (Chrome ou Edge, teste microfone previamente). Clique Iniciar conversa uma vez. A aplicação alterna escuta, processamento, fala e reescuta; pausa por silêncio ou erro. Para continuar, clique novamente. Texto é alternativa na primeira dobra. Configurações abaixo.
## Roteiro rápido
1. “Quero comprar o Fone Nuvem.”
2. “Dois, por favor.”
3. “Pix.”
4. “Confirmar compra.”
Resultado: R$ 299,80 e comprovante na mesma tela. Experimente “Quero três cadernos modulares e vou pagar no cartão”; deverá ir direto à revisão (R$ 179,70). Diga “mude para 4”, “boleto”, “cancelar” ou “nova compra”.
O pagamento é exclusivamente fictício: não fale CPF, endereço, cartão, chave Pix ou senha. O reconhecimento do navegador pode usar serviços remotos. Não há persistência do pedido após recarregar.
## IA opcional
Instale Ollama e execute `ollama pull qwen3:4b`. Na pasta web, rode `python echo_server.py`, acesse http://127.0.0.1:8000 e selecione Ollama no laboratório. Ele só extrai campos em comandos não reconhecidos pelas regras; não confirma compra, nem controla preço. Sem Ollama, fluxo principal funciona normalmente. Servidor local, não exponha em produção.
## Trilha pedagógica
- Basic: eventos, estados, comandos e voz.
- Reactive: Web Audio API, RMS, bandas de frequência e animação.
- Intelligence: JSON, contexto, validação e LLM opcional.
- Commerce: catálogo, estado de pedido, coleta de campos, confirmação e recibo.
Arquivos: catalog.js (fonte de verdade); journey.js (máquina de estados pura); experience-orb.js (Canvas); voice.js (escuta/síntese); experience.js (interface); echo_server.py (modelo opcional). Alterar produtos em catalog.js, preços em centavos.
## Aula final sugerida (4h)
20 min experimentar; 35 min investigar estado; 35 min mapear os campos e contratos; 30 min intervalo; 45 min alterar catálogo e regras; 45 min personalizar a esfera e voz; 30 min testar/apresentar. Desafio: cada grupo transforma a loja em uma experiência de produtos impossíveis, sem aumentar o escopo comercial.
## Testes
`node tests/echo-journey.test.cjs` e `node tests/echo-commerce.test.cjs` (legado). Teste manual com microfone, negativa de permissão, silêncio, correções, cancelamento, confirmação e modo de movimento reduzido. O reconhecimento de fala e o Ollama real dependem do ambiente. 
