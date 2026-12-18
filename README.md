# Flora

Vitrine de floricultura em português brasileiro com painel administrativo. Todas as flores, folhas, embalagens, marca e ícones são desenhados em CSS. O JavaScript monta os elementos, administra a sacola e conversa com uma API do mesmo servidor. Não há imagens, dependências externas em execução ou serviços de terceiros no carregamento.

## Executar

Use Node.js 24 ou superior, com SQLite nativo. Na raiz do projeto, execute `npm start`. Não é necessário instalar pacotes. Acesse http://localhost:3000 e http://localhost:3000/admin. Reinicie o servidor após alterar arquivos do site, pois eles são lidos e compactados na inicialização.

Na primeira execução sem `ADMIN_PASSWORD`, o servidor gera uma senha aleatória em `data/admin-password`. Leia com `cat data/admin-password` no Linux ou `Get-Content data/admin-password` no PowerShell. Guarde essa senha e não compartilhe o arquivo. Use o botão Sair em computadores compartilhados.

## Publicar na Vercel

O deploy do GitHub usa a pasta `public` para a vitrine e `api/handler.js` para a API. Mantenha o preset Other e a raiz do projeto no diretório do repositório. Na Vercel o catálogo inicial abre em modo de leitura. Para ativar o painel em `/admin` e salvar alterações entre invocações e deploys, siga estas etapas.

1. Em Storage, conecte um banco Upstash Redis exclusivo ao projeto, no ambiente Production. Verifique as variáveis `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` ou `KV_REST_API_URL` e `KV_REST_API_TOKEN`. Use o token de escrita. Não vincule o banco de produção a previews de código não confiável.
2. Em Settings → Environment Variables, defina `ADMIN_PASSWORD` em Production com uma senha aleatória longa de pelo menos 12 caracteres. Nunca inclua segredos no Git.
3. Faça um novo deploy, abra `/admin` e salve o contato. O banco começa com os exemplos do projeto. Dados do SQLite local não são migrados automaticamente. O catálogo utiliza a chave `flora:catalog:v1`. Mantenha backups e evite políticas de descarte de chaves.

## Personalizar e publicar em servidor com disco

1. Substitua a marca e os textos em `public/index.html`, `public/admin.html` e `public/shop.js`. Os nomes, preços e descrições iniciais são fictícios.
2. No painel, ajuste os produtos e informe o telefone de pedidos com 55, DDD e número. Sem o telefone, a sacola permite copiar o resumo. Com o telefone, abre o WhatsApp com a mensagem pronta para o cliente enviar. Entrega, pagamento e disponibilidade são combinados no atendimento. Não há cobrança nem registro de pedidos no servidor.
3. Use uma hospedagem Node com uma instância e disco persistente. Configure HTTPS no proxy, `NODE_ENV=production`, `ADMIN_PASSWORD` com uma senha única de pelo menos 12 caracteres e `DATA_DIR` apontando para o volume privado. `PORT` tem valor padrão 3000. Publique apenas pelo servidor Node. Não exponha a pasta de dados. Não use hospedagem exclusivamente estática.
4. Faça backups consistentes do SQLite com o comando .backup do SQLite ou copie o banco com a aplicação parada. Teste a restauração. As sessões administrativas duram oito horas e expiram ao reiniciar o processo.

## Manutenção

- `store.js` concentra SQLite, criação de tabelas e dados iniciais. O banco padrão é `data/flora.db`. O catálogo de exemplo é criado somente na primeira inicialização. Para usar um banco remoto, substitua o adaptador e aguarde métodos assíncronos nas rotas.
- `local.js` serve arquivos e a API JSON. A leitura pública em `GET /api/catalog` retorna apenas produtos publicados. A sessão iniciada em `POST /api/login` permite `GET /api/admin`, `POST /api/products`, `PUT` e `DELETE /api/products/:id`, `PUT /api/phone` e `POST /api/logout`. Os preços são inteiros em centavos.
- `public/art.js` e `public/flowers.css` definem as ilustrações. Preserve a ordem dos estilos existentes ao adicionar composições, pois o banco armazena seus índices. As fontes locais DM Sans e Fraunces estão sob a SIL Open Font License. Os textos das licenças acompanham os arquivos.
- `npm test` verifica a API num banco isolado, incluindo autenticação, validação, publicação, persistência após reinício e exclusão.

### Arte da abertura

A peônia usa três camadas de pétalas, com curvas em CSS `shape()` e uma alternativa arredondada para navegadores antigos. As dimensões, a luz e o ângulo de cada pétala são definidos em `public/art.js`. Os estilos ficam em `public/flowers.css`. A animação de aproximação roda uma vez e a queda das pétalas pausa quando a seção sai da tela.

O arquivo `public/fonts/flora-heading.woff2` contém apenas os caracteres de “por você.” em Fraunces itálica. Ao trocar essa frase, atualize o subconjunto e a regra `unicode-range` em `public/style.css`. A fonte original foi preservada na mesma pasta, com a licença em `fraunces.txt`.
