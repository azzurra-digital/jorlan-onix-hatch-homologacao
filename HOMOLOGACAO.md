# Publicar a homologação do Onix

**Destino de homologação confirmado:** `https://ofertasjorlanchevrolet.com.br/homologacao/onix-hatch/` (Onix Hatch BH).

1. Confira o domínio/espaço de homologação e faça backup apenas da pasta de destino se ela já existir. Não altere produção, a raiz do domínio ou o WordPress existente.
2. Clone o repositório e valide os arquivos com `shasum -a 256 -c SHA256SUMS`. Envie **o conteúdo de `site/`** para `homologacao/onix-hatch/` no diretório público do domínio. O `index.html` fica diretamente em `onix-hatch/`, não numa subpasta `site`. Use o gerenciador de arquivos, SFTP ou SSH autorizado.
3. Sirva a pasta como arquivos estáticos, com HTTPS, `index.html` como índice, rotas relativas e tipos MIME para JS, CSS, WebP, AVIF, SVG e fontes. Se regras globais do WordPress interceptarem a URL, exclua apenas essa pasta dessas regras no servidor, sem mexer no restante.
4. Abra a URL com barra final. Teste Safari e Chrome, mobile e desktop: imagens, fontes, menu, carrossel, comparador, mapa isométrico, política da página e favicon; procure 404 no Network. Valide os balões de erro de nome e telefone em todos os CTAs de WhatsApp, que o flutuante mobile e o filtro aparecem lado a lado e que a contagem navega para `https://wa.me/553121223000` na mesma aba. Use dados fictícios, intercepte o redirecionamento e não envie uma mensagem real. Não há integração com CRM ou e-mail. No comparador, troque as versões dos dois lados e confira que os destaques rodam no mesmo espaço e não deslocam os botões. Os seis airbags e o controle de estabilidade constam como itens de série no [Onix 2027](https://www.chevrolet.com.br/carros/novo-onix); os cinco anos de garantia só aparecem onde constam na oferta cadastrada. Mantenha `noindex`.
5. Confira o OG da página e a URL da imagem. Se o domínio confirmado for outro, corrija apenas a URL absoluta de `og:image` e atualize o manifesto. Não use os preços da homologação como campanhas reais.
6. Entregue a URL após validar HTTP 200 pela internet. Se precisar reverter, restaure apenas o backup da pasta `homologacao/onix-hatch/`.

Não há instalação WordPress nem gerenciamento de plugins. A publicação em homologação não autoriza uso em produção.
