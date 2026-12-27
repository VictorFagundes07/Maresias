# Maresias Barbearia

Landing page estática em PT-BR baseada no protótipo **V6 Costa contínua** e na PRD v3.0. Não há back-end, banco de dados, cookies ou dependências JavaScript de produção.

## Executar

É possível abrir `index.html` diretamente no navegador: as fotos, o conteúdo e os links oficiais já estão no HTML. Para testar como será servida em hospedagem estática, execute `python -m http.server 8000` na raiz do projeto e abra `http://localhost:8000`.

## Conteúdo e manutenção

- `index.html`: conteúdo e links reais disponíveis mesmo sem JavaScript. Os URLs do AppBarber e das lojas correspondem aos três arquivos em `Documents/Links`.
- `src/config.js`: dados da barbearia, serviços, equipe, galeria e URLs oficiais.
- `src/links.js`: validação dos destinos externos, com `noopener noreferrer`.
- `src/main.js`: sincronização dos cards com os dados, carrossel e navegação ativa.
- `styles.css`: tokens visuais, layout contínuo e regras responsivas.
- `assets/images`: 10 fotos fornecidas, convertidas para WebP por `scripts/optimize_images.py` (requer Pillow).
- A seção de contato incorpora o Google Maps. Mantenha a consulta do iframe alinhada ao endereço e ao botão de localização ao mudar o ponto da barbearia.
- `assets/icons`: os três ícones originais adicionados ao Figma.
- `assets/fonts`: Cinzel e Inter hospedadas localmente, com licenças OFL.
- `_headers` e `vercel.json`: cabeçalhos de segurança para hospedagem estática compatível.

O número de WhatsApp **(17) 99656-2457** foi lido na foto da fachada fornecida. O endereço **Av. Líbero de Almeida Silvares, 2448, Fernandópolis, SP** foi conferido em [listagem da Maresias Barbearia](https://www.planetabrasileiro.com/fernandopolis/barbearias) e no [perfil de um profissional da equipe](https://www.beautynailhairsalons.com/BR/Fernand%C3%B3polis/436777042844830/Adry-Barbeiro). Confirme se ambos continuam atuais antes da publicação. Preços e horários aparecem como *sob consulta*, pois não foram fornecidos.

O [site público](https://victorfagundes07.github.io/Maresias/) usa o prefixo `/Maresias/` no GitHub Pages. Para adicionar uma página pública, inclua sua URL canônica em `sitemap.xml` e atualize o Mapa do site no rodapé da página inicial e da 404. Se mudar o endereço de publicação, atualize as URLs canônicas e de compartilhamento, o JSON-LD e os caminhos com prefixo em `404.html`. Se editar o JSON-LD, atualize seu hash SHA-256 na CSP de `_headers` e `vercel.json`.

HTTPS e HSTS dependem de ativação no provedor de hospedagem. A política de cabeçalhos só vale quando o provedor aplica `_headers` ou `vercel.json`; `python -m http.server` não aplica esses arquivos.

## Verificação

`node scripts/visual-check.mjs --file` verifica o arquivo aberto diretamente; sem `--file`, verifica o servidor local na porta 8000. O script usa o Chrome instalado no Windows e testa as larguras de 360, 390, 768 e 1440 px. Os resultados anteriores do Lighthouse precisam ser medidos novamente após a atualização visual.

## Atualização visual

Referências: exemplos Mobbin e Symmetry do [SaaS Landing Page](https://saaslandingpage.com/). A composição foi adaptada à identidade da Maresias, com azul-marinho, areia, dourado e fotos próprias.

- Abertura com texto e fotografia em duas colunas; conteúdo empilhado em telas menores.
- Serviços numerados, retratos da equipe e galeria com composição assimétrica.
- Agendamento em três etapas e perguntas frequentes com elementos nativos `details`.
- Navegação para serviços e equipe, foco visível e respeito à preferência por movimento reduzido.

Validação desta atualização: sintaxe JavaScript, arquivos locais, IDs únicos, destinos das âncoras, atributos dos links externos e hash do JSON-LD na CSP. A conferência visual automatizada ficou pendente porque o navegador não respondeu ao script local. As imagens `preview-*.png` existentes são de versões anteriores e não representam esta atualização.
