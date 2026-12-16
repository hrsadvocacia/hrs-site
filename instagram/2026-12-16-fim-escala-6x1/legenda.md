# Instagram — Fim da escala 6x1 (16/12/2026)

Conteúdo: carrossel do feed (7 imagens) + 3 stories do Instagram + 3 status do WhatsApp. TikTok (capa, título e legenda): ver `tiktok.md`.

Carrossel de 7 imagens, 1080 × 1350 (formato 4:5 do feed), com fotos reais de trabalhadores (Pexels). Nenhuma peça usa foto, nome ou número de um advogado específico: servem para todos os sócios. Publicar na ordem: `slide-1.png` a `slide-7.png`.

Para editar o texto: abrir `carrossel.html`, alterar e gerar as imagens de novo com
`node render.cjs "$PWD/carrossel.html" "$PWD"` (dentro desta pasta).

## Legenda

É hoje. 📅 A partir de 16 de dezembro de 2026, a escala 6x1 deixa de ser a regra no Brasil.

Com a Emenda Constitucional nº 141, quem trabalha com carteira assinada passa a ter:

✅ Duas folgas remuneradas por semana
✅ Jornada de até 42 horas semanais (antes eram 44)
✅ O mesmo salário: a redução da jornada não pode diminuir o pagamento

E tem mais: com menos horas no mês, cada hora de trabalho passa a valer mais, e isso muda o valor da hora extra. Em 16 de dezembro de 2027, a jornada cai de novo, para 40 horas.

Arraste para ver o que muda na prática, as próximas datas e o que conferir já nesta semana. 👉

💾 Salve este post e envie para quem ainda trabalha na escala 6x1.

A sua escala não mudou? Fale com a nossa equipe trabalhista pelo link na bio ou pelo QR code do último slide.

HRS Advocacia & Consultoria Jurídica · Atendimento em todo o Brasil
OAB/PI 8.815 · OAB/PI 22.759 · OAB/GO 76.478

Conteúdo informativo. Cada caso deve ser analisado individualmente.

#fimda6x1 #escala6x1 #direitotrabalhista #direitosdotrabalhador #jornadadetrabalho #CLT #horaextra #advocaciatrabalhista #teresina #timon #goiania #HRSAdvocacia

## Link da bio (com rastreamento)

https://hrsadvocacia.adv.br/post-escala-6x1-comeca-hoje.html?utm_source=instagram&utm_medium=organico&utm_campaign=fim-6x1-dez26

## Stories (3 telas, 1080 × 1920)

Postar no mesmo dia do carrossel, de preferência logo depois dele. As figurinhas são colocadas no próprio Instagram, nos espaços vazios deixados para elas.

**Story 1 — `story-1.png`** (gancho)
- Figurinha de **enquete**, logo abaixo de "E a sua escala, já mudou?":
  - Pergunta: deixar em branco (a pergunta já está na imagem) ou "Já mudou?"
  - Opções: **"Já tenho 2 folgas"** / **"Ainda trabalho 6x1"**

**Story 2 — `story-2.png`** (resumo)
- Opcional: figurinha de **menção ao post** do carrossel (compartilhar o post no story) ou só deixar como está.

**Story 3 — `story-3.png`** (chamada, serve para todos os sócios)
- Sem foto nem nome de um advogado específico: estátua da Justiça ao fundo e assinatura do escritório com as três OABs. Qualquer sócio pode postar no próprio perfil.
- No lugar do número, um **QR code** que abre o WhatsApp oficial do escritório (o mesmo do site) com a mensagem pronta e a origem marcada `[origem: instagram/story-qr/fim-6x1-dez26]`. O QR também está separado em `qrcode-whatsapp.svg`.
- Quem vê o story no próprio celular não consegue escanear a tela. Por isso, vale também pôr uma figurinha de **link** ("FALAR NO WHATSAPP") no espaço vazio entre o quadro do QR e o nome do escritório, com o mesmo link do QR:
  `https://wa.me/5586988064858?text=Ol%C3%A1!%20Vi%20o%20story%20de%20voc%C3%AAs%20sobre%20o%20fim%20da%20escala%206x1%20e%20quero%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20minha%20escala.%0A%5Borigem%3A%20instagram%2Fstory-qr%2Ffim-6x1-dez26%5D`

Depois de postar, salvar os 3 stories num destaque chamado **"6x1"** ou **"Trabalhista"**.

Para editar: alterar `stories.html` e gerar de novo com `node render-stories.cjs "$PWD/stories.html" "$PWD"` (dentro desta pasta).

## Status do WhatsApp (3 telas, 1080 × 1920)

Versão própria para o status, porque o WhatsApp não tem figurinha de enquete nem de link, e quem vê o status já está no WhatsApp (não precisa de QR code). Em vez disso, as telas pedem para a pessoa **responder o status**: a resposta chega direto na conversa de quem postou. Serve para qualquer sócio postar do próprio WhatsApp.

Postar nesta ordem, cada imagem com o texto abaixo no campo de legenda (no status, o link da legenda fica clicável):

**`status-whatsapp-1.png`**
> Acabou a escala 6x1! A partir de hoje (16/12), duas folgas por semana e jornada de até 42 horas, com o mesmo salário. A sua escala já mudou? Responda aqui.

**`status-whatsapp-2.png`**
> O que muda, as próximas datas e a conta da hora extra: https://hrsadvocacia.adv.br/post-escala-6x1-comeca-hoje.html?utm_source=whatsapp&utm_medium=status&utm_campaign=fim-6x1-dez26

**`status-whatsapp-3.png`**
> A sua escala não mudou? Responda este status com a sua dúvida. Atendimento em todo o Brasil.

Para editar: as telas ficam no fim de `stories.html` (ids `wa1` a `wa3`). Gerar de novo com `node render-stories.cjs "$PWD/stories.html" "$PWD" wa status-whatsapp` (dentro desta pasta).

## Texto alternativo (acessibilidade)

1. Trabalhadora de avental, de olhos fechados e mão na testa, com cara de cansaço. Título: "A escala 6x1 chegou ao fim", hoje, 16 de dezembro.
2. Repositor arrumando prateleiras de supermercado. O que passa a valer: duas folgas, 42 horas semanais e salário mantido.
3. A mesma trabalhadora cansada ("até ontem", em preto e branco) e sorrindo ("a partir de hoje"). Comparação: 6x1 vira 5x2, 1 folga vira 2, 44h vira 42h, divisor 220 vira 210.
4. Próximas datas: 16/12/2026, 16/10/2027 (terceirizados do poder público) e 16/12/2027 (40 horas). Profissional de saúde cansada ao lado do aviso sobre a escala 12x36.
5. Trabalhador de depósito ao fundo. Exemplo com salário de R$ 2.200: hora normal de R$ 10,00 para R$ 10,48; hora extra de R$ 15,00 para R$ 15,71.
6. Checklist do que conferir nesta semana.
7. Estátua da Justiça diante de uma estante de livros, com o QR code do WhatsApp do escritório e as inscrições na OAB (PI 8.815, PI 22.759 e GO 76.478).

## Fotos

Fotos de banco de imagens do Pexels (licença do Pexels: uso comercial gratuito, sem obrigação de crédito). Ficam em `fotos/`, com o número da foto no Pexels como nome do arquivo:

| Arquivo | Onde aparece | Página no Pexels |
|---|---|---|
| `3801394.jpg` | Capa e slide 3 (até ontem) | https://www.pexels.com/photo/3801394/ (Andrea Piacquadio) |
| `3800577.jpg` | Slide 3 (a partir de hoje) | https://www.pexels.com/photo/3800577/ (Andrea Piacquadio) |
| `40240972.jpg` | Slide 2 | https://www.pexels.com/photo/40240972/ (Khaya Motsa) |
| `4270360.jpg` | Slide 4 | https://www.pexels.com/photo/4270360/ (Cedric Fauntleroy) |
| `4483943.jpg` | Slide 5 (fundo) | https://www.pexels.com/photo/4483943/ |
| `6077123.jpg` | Slide 7 e story 3 | https://www.pexels.com/photo/6077123/ |

Os créditos vêm da busca na web, não das próprias páginas, que bloqueiam acesso automático. A licença do Pexels proíbe mostrar pessoas identificáveis de forma ofensiva ou em situação que as prejudique. Aqui o uso é ilustrativo (cansaço no trabalho), mas vale conferir as páginas antes de publicar. 
