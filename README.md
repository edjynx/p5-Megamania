# 🎮 MEGAMANIA — Remake Arcade 8-bit

> Remake do clássico **Megamania** do Atari 2600, construído em HTML5 Canvas puro com estética pixel art e efeitos sonoros gerados via Web Audio API.

[![GitHub Pages](https://img.shields.io/badge/Play%20Online-GitHub%20Pages-brightgreen?logo=github)](https://edjynx.github.io/p5-Megamania/)
[![Licença MIT](https://img.shields.io/badge/licença-MIT-blue.svg)](LICENSE)

---

## 🕹️ Como Jogar

| Controle | Ação |
|---|---|
| `←` / `→` ou `A` / `D` | Mover a nave |
| `Espaço` ou `Z` | Atirar |
| `P` | Pausar / Retomar |

**Objetivo:** Destrua todas as ondas de inimigos antes que a barra de energia acabe ou que eles alcancem sua nave.

---

## 🚀 Executar Localmente

Nenhuma dependência necessária. Basta abrir o arquivo:

```bash
# Qualquer servidor HTTP local funciona. Exemplo com Node.js:
npx serve .
# Acesse: http://localhost:3000
```

Ou simplesmente **abra o `index.html`** no navegador.

---

## 👾 Ondas de Inimigos

| Fase | Inimigo |
|---|---|
| 1, 6, 11… | 🍔 Hambúrgueres Voadores |
| 2, 7, 12… | 🍪 Bolachas / Biscoitos |
| 3, 8, 13… | 👔 Ferros de Passar Roupa |
| 4, 9, 14… | 🎀 Gravatas Borboleta |
| 5, 10, 15… | 💎 Diamantes |

---

## ⚙️ Mecânicas

- **Barra de Energia** drena continuamente; destruir uma onda completa recupera energia
- **Inimigos** se movem em zigue-zague com amplitude crescente por nível
- **Velocidade** dos inimigos aumenta a cada onda vencida
- **Efeitos sonoros** gerados em tempo real via Web Audio API (sem assets externos)
- **Pixel art** desenhada dinamicamente no Canvas 2D

---

## 🛠️ Stack Técnica

- **HTML5 Canvas** — Renderização do jogo
- **JavaScript (ES6+ Vanilla)** — Lógica completa, sem frameworks
- **CSS3** — Efeito CRT (scanlines), glow e animações do menu
- **Web Audio API** — Efeitos sonoros procedurais
- **Google Fonts** — Press Start 2P (pixel font)

---

## 📁 Estrutura do Projeto

```
p5-Megamania/
├── index.html     # Estrutura principal e overlay de menu
├── style.css      # Visual CRT, scanlines, animações
├── game.js        # Motor do jogo (loop, sprites, física, áudio)
├── .gitignore     # Arquivos ignorados pelo Git
└── README.md      # Esta documentação
```

---

## 🔐 Segurança

Este projeto **não utiliza** chaves de API, tokens ou segredos. Toda a lógica roda 100% no navegador do cliente, sem backend ou variáveis de ambiente sensíveis.

---

## 📜 Licença

Distribuído sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para detalhes.

---

*Inspirado no Megamania original da Activision (1982), desenvolvido por Alan Miller para o Atari 2600.*
