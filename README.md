<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&height=180&color=0A0A0A&text=Portf%C3%B3lio&fontColor=FF5A3C&fontSize=52&fontAlignY=40&desc=Camilla%20Paschoal%20%C2%B7%20Content%20Designer&descSize=17&descAlignY=62" alt="Portfólio · Camilla Paschoal · Content Designer" width="100%">
</p>

<p align="center">
  <a href="https://ccpaschoal.github.io/"><img src="https://img.shields.io/badge/Ver%20o%20site-ccpaschoal.github.io-FF5A3C?style=for-the-badge&logo=githubpages&logoColor=F7F6F3" alt="Ver o site"></a>
  <img src="https://img.shields.io/badge/HTML-161616?style=for-the-badge&logo=html5&logoColor=F7F6F3" alt="HTML">
  <img src="https://img.shields.io/badge/CSS-161616?style=for-the-badge&logo=css&logoColor=F7F6F3" alt="CSS">
  <img src="https://img.shields.io/badge/JavaScript-161616?style=for-the-badge&logo=javascript&logoColor=F7F6F3" alt="JavaScript">
</p>

Meu portfólio de **content design**: sites, carrosséis para Instagram e identidade visual para redes. O site é feito em HTML, CSS e JavaScript, sem frameworks, e é publicado pelo GitHub Pages.

## Destaques

- Visual formal e minimalista, baseado num design system enxuto montado no Figma
- Seções de tela cheia que sobem uma por cima da outra, com fade (seções empilhadas)
- Cubo 3D que se monta conforme a rolagem, feito com uma sequência de 180 imagens: monta na tela inicial e, a cada seção, faz um giro de camada (três de ida e três de volta), chegando resolvido no contato
- Letreiro com os sites publicados, que pausa com o mouse ou o foco do teclado
- Carrosséis mostrados pela capa, que abre o carrossel completo numa janela
- Estudos de caso (problema, o que foi feito e resultado) em janelas abertas pela seção de sites
- No celular, atalho fixo para o WhatsApp, que some na tela inicial e no contato
- Site todo escuro, com a arte em neon na tela inicial; tipografia em **Montserrat**, responsivo para celular e computador
- Cubo neon fixo no fundo: as seções sobem por cima dele com a borda de cima em degradê
- Respeita "reduzir movimento": sem fade, cubo parado e letreiro rolável à mão

## Design tokens

Os valores vêm do arquivo "Portfólio · Design System" no Figma e ficam no topo de
`styles/style.css`, no `:root`. O site tem um tema só, escuro.

| Token | Claro | Uso |
| --- | --- | --- |
| `--cor-fundo` | `#0A0A0A` | fundo da página |
| `--cor-superficie` | `#141414` | fundo de imagens carregando |
| `--cor-texto` | `#F4F1EC` | texto principal |
| `--cor-texto-apoio` | `#9A948E` | textos secundários |
| `--cor-borda` | `#262422` | linhas finas |
| `--cor-destaque` | `#FF5A3C` | a única cor de destaque, o coral neon da arte (botão, rótulos) |

Espaçamento: `--espaco-1` a `--espaco-9` = 4, 8, 16, 24, 32, 48, 64, 96 e 128 px.

## Estrutura

```
├── index.html              # conteúdo do site
├── catalogo.html           # catálogo com simulador (estilo próprio)
├── styles/style.css        # tokens, layout e responsividade
├── scripts/app.js          # menu, seções empilhadas, cubo e janela dos carrosséis
├── scripts/vendor/         # GSAP e ScrollTrigger (cópia local, por causa da CSP)
├── assets/inicio/          # arte da tela inicial (computador e celular)
├── assets/cubo/            # cubo neon em folhas de 6 quadros (3 × 2), fundo preto: desktop (30 folhas, 1080 px por quadro),
│                           # mobile (15 folhas, 640 px, só os quadros pares) e final.webp (cubo montado, parado)
├── assets/sites/           # mockups dos sites
├── assets/carrosseis/      # slides dos carrosséis
├── robots.txt, sitemap.xml # orientação para buscadores
└── .env.example            # explica por que não há variáveis necessárias hoje
```

O cubo foi renderizado com Three.js. O gerador fica fora do site; para mudar o cubo,
gere os quadros de novo, monte as folhas (6 quadros cada, da esquerda para a direita, linha de cima primeiro)
e substitua os arquivos de `assets/cubo/` com os mesmos nomes. No computador, cada giro de camada
acontece enquanto uma seção sobe (veja `giros` no `scripts/app.js`).

## 💻 Ver no computador

Abra o `index.html` no navegador, ou rode um servidor local:

```bash
python -m http.server 8000 --bind 127.0.0.1
# acesse http://localhost:8000
```

O servidor acima é apenas para desenvolvimento local. Ele serve a pasta inteira,
inclusive `.git` e eventuais arquivos `.env`: não compartilhe essa porta nem exponha
esse servidor à internet. O `.gitignore` protege o versionamento, não o acesso HTTP.

## Configurações e segurança

Não há instalação, build, framework, dependência de produção, API autenticada ou
variável de ambiente obrigatória. Não é necessário criar `.env`. O `.env.example`
contém somente instruções, sem credenciais ou variáveis sem uso.

- Conteúdo, contatos e URLs públicos: `index.html`.
- Estudos de caso: ficam em `<dialog class="visor caso">` no fim do `index.html`. Se algum texto ainda for suposição, marque com `<span class="a-confirmar">` (aparece uma etiqueta) e tire antes de publicar.
- Design tokens: `styles/style.css`, em `:root`.
- Comportamento e configurações de interação: `scripts/app.js`.
- GSAP fica em `scripts/vendor/`: a CSP só aceita scripts do próprio site.
- Armazenamento no navegador: nenhum (o site é só escuro, não guarda preferência de tema).
- Arquivos `.env` e variantes são ignorados; a exceção versionada é `.env.example`.

Nunca coloque credenciais em HTML, CSS, JavaScript, assets, URLs, mensagens de erro
ou valores substituídos no build. Uma variável de ambiente copiada para o JavaScript
continua pública. Se uma integração futura exigir segredo, faça a operação no
servidor e conceda somente as permissões necessárias. Não armazene tokens privados
no `localStorage`. Caso uma credencial vaze, removê-la do código não basta:
é necessário avaliar revogação/rotação no serviço, com autorização do responsável.

A CSP em `index.html` permite recursos locais e o hash do script inicial de tema.
Se alterar esse script inline, recalcule seu hash; alterações em `scripts/app.js`
não exigem outro hash. Atualize os parâmetros `?v=` do CSS e JS ao mudar esses arquivos.

## Testes e manutenção

Os testes de navegador ficam fora deste repositório, em
`projetos/testes-e2e`, e usam Playwright, axe e o Edge instalado. Nessa pasta:

```powershell
npx.cmd --no-install playwright test portfolio.spec.js
```

A configuração compartilhada inicia também os outros projetos. O `portfolio.spec.js`
cobre carregamento e CSP, letreiro (pausa com mouse e teclado, cópia escondida),
cubo, janela dos carrosséis, menu do celular, seções empilhadas, tela inicial com a arte,
movimento reduzido, WCAG automatizada e sitemap.
Os testes axe complementam a verificação manual com teclado, zoom e leitor de tela;
não certificam conformidade WCAG completa. Não há ESLint/Prettier configurados.
Para verificar a sintaxe do JavaScript sem instalar dependências:

```powershell
node --check scripts/app.js
```

## Hospedagem e eventual Netlify

A publicação atual continua sendo GitHub Pages. `robots.txt`, `sitemap.xml`,
canonical e metadados apontam para `https://ccpaschoal.github.io/`. Uma migração de
domínio exige revisar esses endereços juntos; as seções com `#` não são páginas separadas.

Não há configuração Netlify ativa nem variável a cadastrar no painel hoje.
Se optar por migrar, revise o domínio canônico e publique somente `index.html`,
`styles/`, `scripts/`, `assets/`, `robots.txt` e `sitemap.xml` em uma pasta dedicada.
Não publique a raiz de uma cópia local que contenha `.git`, `.env`, backups ou logs.
O site não precisa de comando de build para funcionar nem de redirecionamento
genérico para `index.html`: páginas inexistentes devem continuar retornando 404.

Somente se uma integração real precisar de credenciais, cadastre-as no painel,
com escopo Functions quando disponível, e leia-as exclusivamente no servidor.
Não adicione segredos a `netlify.toml` nem a arquivos públicos. Documentação:
[variáveis em Functions](https://docs.netlify.com/build/functions/environment-variables/).
Avalie `X-Content-Type-Options`, `Referrer-Policy` e CSP via headers na migração;
defina proteção contra iframe somente após decidir se o portfólio poderá ser incorporado.
Não é necessário migrar a hospedagem para aplicar as correções locais.

## 💌 Contato

[WhatsApp](https://wa.me/5521982566564) · [Email](mailto:camillacpaschoal@gmail.com) · [Instagram](https://instagram.com/camillapaschoal) · [LinkedIn](https://www.linkedin.com/in/camillapaschoal/)

<sub>© 2026 Camilla Paschoal. Todos os direitos reservados.</sub>
