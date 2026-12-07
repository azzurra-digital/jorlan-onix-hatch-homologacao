# Jorlan Chevrolet · Onix Hatch BH

Versão estática da landing page aprovada, separada da cópia de teste de novas ofertas. **Não usa WordPress, PHP, banco de dados, nem precisa de build**. React e dependências de execução já estão incluídos nos arquivos estáticos.

## Prévia local

```sh
python3 -m http.server 8847 --bind 127.0.0.1 --directory site
```

Abra `http://127.0.0.1:8847/`. O mapa isométrico é a visualização padrão. Consulte [o passo a passo de homologação](HOMOLOGACAO.md).

## O que vai no pacote

Página, estilos, scripts, imagens, galeria, fontes, mapa, favicon e OG, incluídos em `site/`. As ofertas são as da versão aprovada e servem de demonstração; não são anúncio de estoque atual. O fluxo de WhatsApp solicita nome e telefone e abre, após 5 segundos, o WhatsApp oficial de vendas da Jorlan BH: (31) 2122-3000 ([fonte](https://chevroletjorlan.com.br/bh/)). Os dados entram somente no texto pré-preenchido, sem gravação, CRM ou disparo automático. O envio da mensagem é feito pela própria pessoa no WhatsApp. Os depoimentos usam os nomes e retratos da versão aprovada. Material de QA, backups e arquivos do servidor não entram no repositório. Marcas e imagens continuam pertencendo aos titulares; a visibilidade pública não concede licença de reutilização.

Para conferir os arquivos: `shasum -a 256 -c SHA256SUMS`.
