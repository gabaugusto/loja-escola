# Project Echo 4.0 | Commerce
Extensão didática da vitrine da Loja Escola. O Echo não é um sistema de compras real.
## Executar
- Modo regras: abra a pasta web no VS Code e use Live Server, ou execute `python -m http.server 8000` dentro de web.
- Acesse http://localhost:8000.
- Modo LLM: instale Ollama, execute `ollama pull qwen3:4b`, inicie o serviço Ollama e execute `python echo_server.py` dentro de web. Acesse http://127.0.0.1:8000 e escolha LLM local. Ajuste ECHO_MODEL se desejar.
- O modo LLM envia comando, catálogo público e até três turnos ao serviço local; não digite dados pessoais. Reconhecimento de voz do navegador pode usar serviço remoto. Teste em Chrome/Edge com permissão de microfone.
## Experimente
- Mostre papelaria
- Tenho até 100 reais
- Compare o caderno e o estojo
- Qual o mais barato?
- Detalhes do fone
- Adicione 2 unidades de fone
- Mostre meu carrinho
- Remova uma unidade do fone (o modo regras assume uma unidade quando não especificada numericamente)
- Quero finalizar
- Limpar filtros
## Organização
`js/echo/commerce.js`: lógica pura, validação, filtros, carrinho. `orb.js`: Canvas e geometria. `ui.js`: DOM, estados, confirmação, microfone, voz, integração com LLM. `checkout.js`: resumo experimental. `echo_server.py`: proxy local para Ollama.
O filtro lê os cards existentes. Para novos produtos mantenha ids numéricos únicos, categoria, nome e preço em formato brasileiro (R$ 59,90). O modo de regras reconhece palavras dos nomes; amplie o vocabulário conforme necessário. A página produto.html original ainda é estática, por isso o Echo exibe detalhes no próprio painel.
## Aula de 4h
20 min: exploração; 40 min: catálogo e filtros; 40 min: contrato de ações; 30 min: intervalo; 45 min: carrinho e confirmação; 35 min: integração ou simulador; 30 min: testes e apresentação. Desafio: trocar catálogo por produtos impossíveis e adicionar uma nova intenção segura.
## Testes
Execute `node tests/echo-commerce.test.cjs` a partir de web. Valide manualmente: preço, busca, comparação, confirmação/cancelamento, persistência na sessão, checkout e retorno ao catálogo, teclado, viewport móvel, microfone negado, Ollama desligado.
## Limites
A persistência em navegador é apenas didática, manipulável pelo cliente; produção exigiria preços/estoque e validação no servidor. Não há pagamento real nem finalização por voz. A síntese de voz usa pulsação estética, não análise do sinal de saída. Modo regras é limitado e não é LLM. O servidor é local, sem autenticação de produção.
