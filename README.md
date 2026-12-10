# SamoriaHomolog

Ambiente de homologação: rascunhos, demos da prospecção e versões para o cliente aprovar. O link enviado ao cliente é `https://previa.samoria.com.br/<pasta>/` (GitHub Pages da organização SamoriaOrganization com domínio próprio; o antigo `barbosamuel.github.io` não funciona mais). Depois de pago e aprovado, o site é promovido para o repositório **SamoriaProd**, que publica no domínio do cliente pelo Cloudflare.

Repositório com os sites de demonstração para o comércio local. Cada site é estático, fica em uma pasta própria e usa apenas caminhos relativos.

| Site | Pasta | Endereço da prévia |
|---|---|---|
| Tem de Tudo Lago Azul | `tem-de-tudo/` | https://previa.samoria.com.br/tem-de-tudo/ |
| João e Maria | `joao-e-maria/` | https://previa.samoria.com.br/joao-e-maria/ |
| João e Maria · versão 2 (carrossel e fotos) | `joao-e-maria-v2/` | https://previa.samoria.com.br/joao-e-maria-v2/ |
| Malu Store | `malu-store/` | https://previa.samoria.com.br/malu-store/ |
| Malu Store · versão 2 (carrossel e fotos) | `malu-store-v2/` | https://previa.samoria.com.br/malu-store-v2/ |
| Aires & Fonseca Inteligência Contábil | `aires-e-fonseca/` | https://previa.samoria.com.br/aires-e-fonseca/ |
| Aires & Fonseca (institucional) | `aires-e-fonseca-institucional/` | https://previa.samoria.com.br/aires-e-fonseca-institucional/ |
| Ferro Lento · vitrine cinematográfica para o Instagram (marca fictícia) | `ferro-lento/` | https://previa.samoria.com.br/ferro-lento/ |

A raiz (`index.html`) é só um índice com links para os sites.

## Como adicionar um novo site
1. Crie uma pasta com o nome do negócio (ex.: `nome-da-loja/`) contendo `index.html`, `styles.css`, `script.js` e `assets/`.
2. Use somente caminhos relativos (`styles.css`, `assets/foto.webp`), nunca `/styles.css`.
3. Adicione um card no `index.html` da raiz.
4. Faça push na `main`: o workflow `.github/workflows/deploy-pages.yml` publica tudo automaticamente.

## Pendências por site
**Tem de Tudo (v3):** dados da loja em `tem-de-tudo/assets/js/config.js`. Confirmar produtos reais de cada corredor e fotos próprias.
**Tem de Tudo · proposta comercial (07/12/2026):** `tem-de-tudo/proposta/` (noindex), em https://previa.samoria.com.br/tem-de-tudo/proposta/. Etapa 1 Combo Presença Digital R$ 897 + Etapa 2 Mercado Livre (30 produtos) R$ 900 = R$ 1.797, entrada de 50% por Pix e o resto por etapa; gestão mensal (R$ 700), plano do site (R$ 89), atendente no WhatsApp (R$ 1.990 + R$ 297/mês) e anúncios Meta (R$ 490 + R$ 700/mês) aparecem só como opcionais, fora do total. Decidido por Samuel (07/12): fotos tiradas por ele (exceção para este cliente), prazo da Etapa 2 até 05/01/2027, cartão por link mantido, gestão mensal apresentada em duas formas (fixo R$ 700 ou R$ 450 + 3%).

**João e Maria:** WhatsApp (64) 99942-1583 e Instagram @joao_e_maria_kids_3r já são os reais da loja. Os horários de atendimento (seg–sex 8h–18h, sáb 8h–12h) e as descrições dos looks são sugestões: confirmar com a loja. Para trocar o número, procurar `5564999421583` na pasta `joao-e-maria/`. A página `joao-e-maria/natal.html` traz a galeria de Natal; depois das festas, basta remover o link do menu e o aviso do topo.
**Malu Store:** loja de moda e beleza da mesma dona do João e Maria (mesma porta, duas fachadas); os dois sites se ligam. O WhatsApp usa o link da bio do Instagram (`wa.link/2fs8kd`); trocar por `wa.me/55DDDNÚMERO` quando o número for confirmado, para ter mensagem pronta e mostrar o número na tela. Horário aparece como "consulte pelo WhatsApp" até a loja confirmar. Sem fotos por enquanto: as do Instagram são de campanhas das marcas; pedir fotos próprias da loja e da fachada.

**João e Maria · versão 2:** carrossel com títulos letra por letra, categorias com foto (Pexels, crianças e brincadeiras), fotos reais da loja (de `joao-e-maria/assets/`), pagamento e entrega e faixa da família ligada à `malu-store-v2/` (e vice-versa). Tem `noindex`. Pagamento, entrega, embalagem de presente, troca, sacolinha e horário são **fictícios, a confirmar**. Fotos de crianças do Pexels são ilustrativas; as fotos reais de crianças da loja precisam de autorização dos pais.

**Malu Store · versão 2:** opção com carrossel de destaques, categorias com foto, inspirações e pagamento/entrega. Tem `noindex` (é alternativa à versão 1). **Fictícios, a confirmar com a loja:** horário (seg–sex 8h–18h, sáb 8h–13h), Pix/crédito em até 3x/débito/dinheiro, entrega no mesmo dia em Três Ranchos até as 15h, envio pelos Correios, sacolinha condicional e troca em 7 dias. Fotos do Pexels (licença livre, carregadas direto de images.pexels.com); trocar por fotos da loja quando houver. O WhatsApp é configurado em `script.js` (`WA_NUMERO`).

**Aires & Fonseca (institucional):** versão multipágina (início, serviços, sobre, contato, guias da escala 5x2 e da Reforma Tributária, com calculadoras). Os textos de serviços, "Sobre nós" e dos sócios são sugestões/fictícios para apresentação. Os guias refletem a situação em **17/11/2026** (EC 141/2026, liminar do STF de 12/11/2026 ainda sujeita a referendo do Plenário, alíquota da CBS a ser fixada pelo Senado até 15/12/2026): revisar a cada mudança. Divisores 210/200 e o efeito do 2º DSR sobre comissões são entendimentos, ainda sem regulamentação. Mesmo endereço da rua pendente da versão simples.

**Ferro Lento (10/12/2026, versão 2):** vitrine para o perfil de Instagram sobre IA, não é cliente. Marca, especificações e textos são **fictícios** (avisado no rodapé e na virada final). O filme é um vídeo de 5 s gerado por Samuel no ElevenLabs (modelo Seedance), convertido em 121 quadros (`quadros/`, WebP): a rolagem escolhe o quadro, com tarjas de cinema, código de tempo real, luz ambiente tirada do próprio quadro e, no fim, a anatomia da peça marcada sobre a imagem. A versão 1 (faca 3D em Three.js) foi substituída e fica só no histórico do git. Fonte em `ferro-lento/fonte/`; gerar com `sh ferro-lento/fonte/build.sh`. O botão do Instagram só aparece quando `PERFIL_INSTAGRAM` for preenchido em `site.src.js`. `?gravar` libera o modo de gravação quadro a quadro. Sem card no índice da raiz.

## Demos da prospecção
Antes de montar: procurar o Instagram da empresa e do dono e conferir a bio e o link da bio (site próprio = lead descartado; Linktree e WhatsApp não contam). Toda prévia leva o Instagram no contato e no rodapé. Pasta `demo-<nome-do-negocio>/`, com `<meta name="robots" content="noindex">` e o aviso de prévia. **Não** adicionar card no `index.html` da raiz. Apagar a pasta após 30 dias sem resposta.

Padrão visual: como as versões 2 do João e Maria e da Malu Store (fotos do Pexels com crédito no rodapé + motion design, respeitando `prefers-reduced-motion`).

| Demo | Segmento (modelo) | Criada | Pendências |
|---|---|---|---|
| `demo-dr-gustavo-lobo/` | Ortopedia / ombro (v4) | 06/12/2026 | v4 (skill design-sites-motion): conceito "o ombro por dentro". Movimento com GSAP 3.15 + ScrollTrigger + SplitText embutidos em `site.js` (fonte em `fonte/site.src.js`); prótese 3D (`protese.js`, fonte em `fonte/protese.src.js`) carrega só quando a seção se aproxima. Momento principal: "Entenda a dor" fixada na tela, a ilustração muda conforme a rolagem. Fotos do médico tiradas do perfil público dele no Google, por decisão do Samuel em 06/12 (exceção à regra): cirurgia (abertura), recortes dos monitores de ressonância e artroscopia (seção "Quem vai cuidar") e consultório. A foto de jaleco recortada foi retirada. **Confirmar:** consultório na R. Dr. Pedro Ludovico, 526, se faz artroscopia e prótese, SBOT/SBRATE, "mais de dez anos em Catalão", convênios. Se ele recusar o site, apagar a pasta inteira. |
| `demo-larissa-marinho/` | Odontologia estética | 06/12/2026 | Conceito "pérola e ouro": moldura em arco (os espelhos do consultório) e o ouro da marca LM. História fixada: "Lentes em resina, camada por camada". Interativo: "O que você procura?" com mensagem pronta no WhatsApp. Retrato da abertura enviado pelo Samuel (Instagram @_dra.larissamarinho), em `img/dra-larissa.webp`; demais fotos do perfil Google (recepção, sala, consultório, xícara). A foto "sorrindo" do Google não é dela (é paciente/modelo) e foi retirada; as de antes e depois também ficaram de fora. **Confirmar:** CRO, se faz odontopediatria e as frases sobre medo de dentista. Se recusar, apagar a pasta. |
| `demo-chainara-dias/` | Advocacia criminal | 06/12/2026 | Conceito "estúdio": cinza-pedra das fotos dela e tipografia editorial. História fixada: "Prisão em flagrante: as primeiras 24 horas" (relógio de 24 h). Interativo: cartas "Seus direitos". Sem avaliações nem depoimentos (Provimento 205/2021). **Confirmar:** número do endereço, áreas de atuação e se mantém plantão para urgências. Se recusar, apagar a pasta. |
| `demo-joao-manoel-netto/` | Advocacia criminal (plantão 24h) | 06/12/2026 | Conceito "plantão": azul-marinho da madrugada e luz âmbar. História fixada: "Recebeu uma intimação para depor?" (documento conferido item a item, carimbo, assinatura). Interativo: "Testemunha ou investigado" e relógio ao vivo. **Confirmar:** número da OAB, se o escritório FMN tem site próprio. Se recusar, apagar a pasta. |
| `demo-gustavo-liberato/` | Ginecologia e Obstetrícia | 06/12/2026 | Conceito "sálvia": verde do monograma GL e rosa-argila. História fixada: "A gestação, trimestre a trimestre" (anel das 40 semanas). Interativo: calculadora da data provável do parto. O perfil Google não tem foto dele, então a abertura usa o monograma animado e a recepção da Santa Casa. **Confirmar:** RQE, foto do médico, se atende na Santa Casa e se faz partos. Se recusar, apagar a pasta. |
| `demo-prospec-contabil/` | Contabilidade (Prospec Soluções Contábeis) | 07/12/2026 | Conceito "livro-caixa" nas cores da marca (azul royal #051ACB, azul-claro #CBDCF0, coral #EC4C4C), logo redesenhada a partir da original (letra "p" com o quadrado coral). 3D: carimbo que marca "EM DIA" numa guia (botão "Carimbar de novo"). História fixada: calendário fiscal de 12 meses (DAS/FGTS dia 20, DEFIS 31/03, DASN-SIMEI 31/05, 13º). Interativo: "Por onde começar?" com mensagem pronta. Instagram @prospeccontabilidade (bio: especializada na área da saúde, atende todo o Brasil, CEO Fernanda Cristina): abertura e serviços focados em saúde. **Confirmar:** responsável técnico e CRC. |
| `demo-mesquita-sena/` | Advocacia (Mesquita & Sena Advogados) | 07/12/2026 | Cores da marca (preto e dourado) e monograma MS vetorizado da logo original. História em palco: pasta do processo que recebe uma folha por etapa. Interativo + 3D: checklist "O que levar" por assunto; a balança de latão se equilibra conforme a pessoa marca os documentos. Sem avaliações (Provimento 205/2021). Instagram @mesquitaesena_: áreas Cível, Família, Trabalhista, Previdenciário e Sucessões; sócios Diogo Mesquita e Karita Sena. **Confirmar:** OAB. |
| `demo-phellipe-willian/` | Fisioterapia da coluna (Dr. Phellipe Willian) | 07/12/2026 | É **fisioterapeuta** (CNPJ de clínica de fisioterapia), não médico: regras do COFFITO, sem promessa de resultado. 3D na abertura: segmento lombar L4–L5 com botão "Com hérnia" (o nervo fica vermelho). História: coluna no centro com texto alternando dos lados. Interativo: "Onde dói?" com alerta de pronto-socorro. Instagram @drphellipewillian. **Confirmar:** CREFITO-11, técnicas, convênios. |
| `demo-heber-rosa/` | Psiquiatria adulto e infantil (Dr. Heber Rosa) | 07/12/2026 | Cores da marca (papel-pedra, grafite esverdeado, sálvia) e monograma HS vetorizado da logo original, nome em Cinzel. História: consultório desenhado que se completa (agenda, conversa, caderno, plano, planta que cresce). 3D: esfera que guia 1 minuto de respiração (só começa no clique). Interativo: "Para quem é a consulta?". Aviso CVV 188 / SAMU 192. Sem Instagram profissional confirmado (rede social a incluir quando ele informar). **Confirmar:** CRM e RQE (inclusive de psiquiatria da infância), endereço atual (catálogo antigo cita Av. João XXIII, 88). |
| `demo-studio-oral-gold/` | Clínica odontológica (Studio Oral Gold) | 07/12/2026 | Conceito "joalheria": espresso e ouro. 3D na abertura: molar com cúspides e anel dourado. Trilho horizontal: a cárie em 5 cortes do dente (da mancha branca ao canal e coroa). Interativo: "Aberto agora" pelo horário de Brasília e "O que você procura?". Instagram @studiooralgold: rede com unidades em Goiânia e Catalão; lentes, implantes e ortodontia. **Confirmar:** responsável técnico e CRO. |

**Kit das prévias:** `tools/previa-kit/` (base.css, kit.js, historia-css.js e tres.js para o palco 3D com Three.js, carregado só quando a seção se aproxima, com pausa do giro e reserva sem WebGL). Gerar: `npm i gsap three esbuild` em `/tmp/t3` e `sh tools/previa-kit/build.sh demo-pasta`.

## SEO e publicação em produção (SamoriaProd)
Cada pasta já traz `404.html`, `robots.txt`, `sitemap.xml`, canonical, Open Graph e dados estruturados (JSON-LD). Aqui tudo aponta para o endereço do GitHub Pages.

Quando o cliente pagar e aprovar, a publicação é feita no repositório **SamoriaProd**, que troca o endereço provisório pelo domínio real e publica pelo Cloudflare (instruções no README de lá):
```
scripts/promover.sh ../SamoriaHomolog <pasta> www.dominio.com.br [--indexar]
```
- **Aires & Fonseca (as duas versões)** ainda têm `noindex`, de propósito (textos fictícios e endereço da rua pendentes). No lançamento, use `--indexar`.
- Depois de publicar, envie o `sitemap.xml` no Google Search Console e crie/atualize o Perfil da Empresa no Google com os mesmos dados do site.
- `tools/trocar-dominio.sh` continua aqui só para testes locais; o caminho oficial é o `promover.sh` do SamoriaProd.

Observações:
- O `404.html` usa caminhos com `/` e só funciona quando o site está na raiz de um domínio (não no GitHub Pages em subpasta).
- O JSON-LD de **Tem de Tudo** e **Aires & Fonseca** não traz horário de funcionamento (não confirmado). Os da Aires & Fonseca também não trazem rua nem CEP. Adicionar quando confirmados.
- O JSON-LD de **João e Maria** não traz CEP nem horário (sugestões a confirmar com a loja).

Kit comum das prévias: `tools/previa-kit/` (kit.js, base.css, wa.html). Para gerar uma prévia: `tools/previa-kit/build.sh demo-pasta` (junta base.css + fonte/site.css e empacota fonte/site.src.js com GSAP).

**Padrão de produção (07/12/2026):** todo site que vai para o SamoriaProd leva `404.html` personalizada (marca, caminhos que funcionam na raiz do domínio, botão para o início e WhatsApp), `robots.txt` (modelo em `tem-de-tudo/robots.txt.producao`), `sitemap.xml` e `llms.txt` (modelo em `tem-de-tudo/llms.txt`), com `{{DOMINIO}}` trocado pelo endereço real. Prévias continuam `noindex`.
