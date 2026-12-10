# Echo Commerce 4.1 — voice-first
## Visão
Uma loja sem navegação tradicional: a entidade é a interface. A primeira dobra é o palco; configurações e catálogo de referência ficam abaixo.
## Escopo
Um produto por pedido, 1–10 unidades, pagamento fictício Pix/crédito/boleto, frete grátis fictício, confirmação explícita, comprovante na mesma tela. Não coletar endereço, cadastro, dados de cartão, chave Pix ou pagamento real. Pedido apenas em memória da página.
## Fluxo
Descoberta → quantidade → pagamento → revisão → conclusão. Preencher campos já informados; perguntar apenas o que falta. Correções voltam à revisão; cancelamento reinicia. Confirmação só por frase explícita ou botão na revisão. Sem dupla execução. O modelo opcional complementa campos, nunca autoriza operações.
## Critérios
- “Quero três cadernos modulares e vou pagar no cartão” leva diretamente à revisão, R$ 179,70.
- Fone → dois → Pix → confirmar compra gera R$ 299,80, recibo na mesma tela.
- Catálogo/limite de preço e ambiguidade exibem opções. Nome inexistente não inventa produto.
- Corrigir quantidade ou pagamento atualiza total e exige nova confirmação. Quantidade fora dos limites é rejeitada.
- Microfone só após clique inicial. Reescuta depois da fala, nunca durante síntese; pausa por silêncio, erro ou conclusão. Texto como alternativa, redução de movimento respeitada.
- Sem backend, o fluxo principal funciona com regras. Ollama opcional extrai slots para frases não reconhecidas, com validação e fallback.
- Sem navegação para checkout, sem transação real, sem armazenar ou enviar dados de formulários.
## Limites
Reconhecimento de fala depende do navegador e pode usar serviço remoto; modo regras tem vocabulário limitado. Não é produto de pagamento. Motor Canvas é projeção 3D, não WebGL. Página original e exercício preservados na main; arquivos antigos permanecem como material de estudo.
