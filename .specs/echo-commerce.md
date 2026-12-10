# Echo Commerce v4 — extensão experimental
## Objetivo
Como visitante da Loja Escola, quero explorar o catálogo por voz ou texto e manipular um carrinho simulado com confirmação, para aprender como interfaces conversacionais controlam aplicações.
## Escopo
- Vitrine existente (HTML/Bootstrap/JS), sem migrar para React/Java nesta entrega.
- Catálogo derivado dos cards existentes: id, nome, categoria, descrição, preço em centavos. Nenhuma invenção de produto.
- Ações permitidas: filter, reset, compare, cheapest, details, add, remove, cart, checkout, help.
- Respostas e totais derivados do catálogo pela aplicação; modelo apenas propõe ações e visual.
- Estados idle, listening, thinking, speaking, confirm, error. Canvas com projeção 3D; áudio real do microfone controla expansão durante escuta.
- Modo regras padrão; modo Ollama opcional via servidor Python local.
- Carrinho em sessionStorage e checkout experimental opt-in via ?echo=1; fluxo manual original preservado.
## Critérios de aceite
1. Dado o catálogo original, quando buscar papelaria, apenas Caderno Modular e Estojo Pixel aparecem.
2. Dado limite de R$ 100, quando filtrar, aparecem Caderno Modular, Garrafa Fluxo e Estojo Pixel.
3. Ao comparar caderno e estojo, mostrar os dois preços e diferença de R$ 20,00.
4. Dado pedido de adicionar fone, não alterar carrinho até clicar Confirmar; cancelar preserva estado.
5. Ao confirmar duas unidades do Fone Nuvem, total R$ 299,80; limitar quantidade a 10.
6. Dados inválidos (ID, quantidade, tipo de ação, parâmetros visuais) são rejeitados.
7. Checkout apenas com carrinho não vazio e confirmação explícita; nunca concluir compra automaticamente.
8. Resumo experimental mostra itens e total; fluxo original permanece fixo se aberto diretamente.
9. Sem acesso ao microfone ou Ollama, texto e regras continuam disponíveis.
10. Nenhum dado do formulário de checkout é enviado ao modelo; não há API keys no frontend.
## Fora do escopo
Login, backend comercial, MySQL, pagamentos, estoque real, correção das páginas de produto fixas, autenticação, produção e multiagentes.
## Contrato
JSON com action e visual. Ação validada em commerce.js; visual contém shape, color (#RRGGBB), energy/rotation [0,1]. Só o adaptador decide o que executar.
