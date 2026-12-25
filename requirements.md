# Requisitos — Natal em Palavras

## Objetivo e tom
Oferecer a pessoa que chega de um Story uma pequena experiência de Natal, cinematográfica, sofisticada, emocional, compartilhável e em português brasileiro. Não é uma landing page comercial. A identidade usa verde-floresta, dourado e creme; o slogan é “Pequenas palavras. Grandes sentimentos.”; a experiência é mobile-first, fluida e sem cadastro.

## Percurso
Apresentar uma cena natalina e a pergunta “Você gosta do Natal?” com opções “SIM! ❤️” e “NÃO! 😅”. O “NÃO” escapa algumas vezes, limitado à área visível, e depois deixa a pessoa continuar. No celular, reage às tentativas de toque. A brincadeira não impede acesso ao presente. A resposta SIM sempre avança. Um presente refinado abre com rapidez e revela uma carta com mensagem positiva, original, natural em português brasileiro e assinatura carinhosa.

## Conteúdo e ações
Incluir 60 mensagens originais, dez em cada categoria: Amor e carinho; Família; Amizade; Fé e bênçãos; Esperança e novos começos; Gratidão e reflexão. O sorteio não repete imediatamente a mensagem atual. A carta da aba é preservada durante a sessão. Oferecer outra mensagem, compartilhar via Web Share API ou WhatsApp, copiar mensagem ou link e baixar um card 1080 × 1920 para Instagram Stories. Música instrumental original é opcional, acionada somente por interação explícita e com controle de volume.

## Arte, acessibilidade e desempenho
Floresta natalina, luzes douradas, neve, partículas discretas, presente e carta elegantes. Animações moderadas, suporte a `prefers-reduced-motion`, controles grandes e legíveis, layout responsivo para celulares e acessibilidade por toque e teclado.

## Técnica e entrega
Aplicação de página única em **Node.js e React com TypeScript**, com **Vite** para desenvolvimento e build. As instruções de execução no terminal devem apresentar `npm install` e `npm run dev`. Sem backend, login ou banco de dados. Compartilhamento e card são processados no navegador. Metadados Open Graph preparados; a URL absoluta do domínio precisa ser definida ao implantar. Entregar código-fonte e instruções em ZIP, além de servir o preview web.
