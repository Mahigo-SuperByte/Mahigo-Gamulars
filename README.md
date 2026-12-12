# Mahigo Gamulars 🎮✨

<p align="center">
  <!-- SVG Banner Logo -->
  <svg width="720" height="220" viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1D4ED8" />
        <stop offset="50%" stop-color="#2563EB" />
        <stop offset="100%" stop-color="#1E40AF" />
      </linearGradient>
      <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.05" />
      </linearGradient>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.35" />
      </filter>
    </defs>

    <!-- Background Card -->
    <rect x="10" y="10" width="700" height="200" rx="24" fill="url(#bgGrad)" filter="url(#shadow)" />

    <!-- Decorative Grid / Glow Lines -->
    <path d="M 50 110 L 670 110" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="2" stroke-dasharray="8 8" />
    <circle cx="100" cy="60" r="35" fill="#FFFFFF" fill-opacity="0.08" />
    <circle cx="620" cy="160" r="45" fill="#FFFFFF" fill-opacity="0.06" />

    <!-- Logo Icon Mark -->
    <g transform="translate(45, 45)">
      <rect x="0" y="0" width="90" height="90" rx="20" fill="#FFFFFF" filter="url(#shadow)" />
      <path d="M22 65 L36 30 L48 52 L60 30 L74 65" fill="none" stroke="#2563EB" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="48" cy="22" r="5" fill="#2563EB" />
    </g>

    <!-- Title & Subtitle -->
    <text x="160" y="92" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="38" fill="#FFFFFF" letter-spacing="-1">Mahigo Gamulars</text>
    <text x="160" y="128" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="16" fill="#93C5FD">Kids Game Creation Suite · Scratch Blocks &amp; .GLORY Engine</text>

    <!-- Feature Badges -->
    <g transform="translate(160, 150)">
      <rect x="0" y="0" width="120" height="28" rx="8" fill="url(#cardGrad)" stroke="#FFFFFF" stroke-opacity="0.2" />
      <text x="60" y="18" font-family="system-ui" font-weight="700" font-size="11" fill="#FFFFFF" text-anchor="middle">Blockly Scratch</text>

      <rect x="132" y="0" width="115" height="28" rx="8" fill="url(#cardGrad)" stroke="#FFFFFF" stroke-opacity="0.2" />
      <text x="189" y="18" font-family="system-ui" font-weight="700" font-size="11" fill="#FFFFFF" text-anchor="middle">Workflow Editor</text>

      <rect x="264" y="0" width="125" height="28" rx="8" fill="url(#cardGrad)" stroke="#FFFFFF" stroke-opacity="0.2" />
      <text x="326" y="18" font-family="system-ui" font-weight="700" font-size="11" fill="#FFFFFF" text-anchor="middle">Mobile Joystick</text>
    </g>
  </svg>
</p>

---

## 🌟 Overview

**Mahigo Gamulars** is an advanced, high-performance web-based game creation studio built for creators, students, and game developers. It combines powerful visual programming (Blockly Scratch blocks, Workflow nodes, and Code editors), multi-layered sprite costume editors, 3D world creation, WebAssembly (KudWasm), and custom API integrations into a sleek, responsive workspace.

---

## 🖼️ Feature Illustrations (SVG Showcase)

### 1. Visual Block & Workflow Programming
<p align="center">
  <svg width="680" height="180" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="680" height="180" rx="16" fill="#F4F8FF" stroke="#D6E4FF" stroke-width="2" />
    <text x="30" y="35" font-family="system-ui" font-weight="800" font-size="16" fill="#0F294D">Living Code Blocks &amp; Workflow Node Engine</text>
    <text x="30" y="55" font-family="system-ui" font-weight="500" font-size="12" fill="#47648E">Snap blocks together or wire node workflows with real-time execution.</text>

    <!-- Block 1 -->
    <g transform="translate(30, 75)">
      <rect x="0" y="0" width="180" height="42" rx="8" fill="#2563EB" />
      <text x="15" y="26" font-family="system-ui" font-weight="700" font-size="13" fill="#FFFFFF">when [Green Flag] clicked</text>
    </g>
    <!-- Block 2 -->
    <g transform="translate(30, 125)">
      <rect x="0" y="0" width="210" height="42" rx="8" fill="#059669" />
      <text x="15" y="26" font-family="system-ui" font-weight="700" font-size="13" fill="#FFFFFF">move (10) steps &amp; point in direction</text>
    </g>

    <!-- Workflow Node Card -->
    <g transform="translate(420, 75)">
      <rect x="0" y="0" width="230" height="85" rx="12" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="2" />
      <rect x="0" y="0" width="230" height="28" rx="12" fill="#1E40AF" />
      <text x="15" y="18" font-family="system-ui" font-weight="700" font-size="11" fill="#FFFFFF">Node: Event Trigger</text>
      <text x="15" y="50" font-family="system-ui" font-weight="600" font-size="12" fill="#0F294D">Input: Green Flag Signal</text>
      <text x="15" y="68" font-family="system-ui" font-weight="600" font-size="12" fill="#059669">Output: 60 FPS Render Tick</text>
    </g>
  </svg>
</p>

### 2. Mobile & Tablet Touch Joystick Controller
<p align="center">
  <svg width="680" height="180" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg">
    <rect width="680" height="180" rx="16" fill="#0F294D" />
    <text x="30" y="40" font-family="system-ui" font-weight="800" font-size="16" fill="#FFFFFF">Responsive Mobile &amp; Tablet Touch Support</text>
    <text x="30" y="60" font-family="system-ui" font-weight="500" font-size="12" fill="#93C5FD">Analog circular joystick, WASD keys, numbers (1, 2, 3), and spacebar for mobile play.</text>

    <!-- Virtual Joystick Graphic -->
    <g transform="translate(60, 80)">
      <circle cx="50" cy="50" r="45" fill="#FFFFFF" fill-opacity="0.1" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="2" />
      <circle cx="50" cy="40" r="18" fill="#2563EB" stroke="#FFFFFF" stroke-width="2" />
      <text x="50" y="115" font-family="system-ui" font-weight="700" font-size="11" fill="#93C5FD" text-anchor="middle">Analog Joystick (Zero Drift)</text>
    </g>

    <!-- Keypad Graphic -->
    <g transform="translate(240, 90)">
      <rect x="0" y="0" width="36" height="36" rx="8" fill="#FFFFFF" fill-opacity="0.2" />
      <text x="18" y="23" font-family="monospace" font-weight="700" font-size="14" fill="#FFFFFF" text-anchor="middle">1</text>
      
      <rect x="46" y="0" width="36" height="36" rx="8" fill="#FFFFFF" fill-opacity="0.2" />
      <text x="64" y="23" font-family="monospace" font-weight="700" font-size="14" fill="#FFFFFF" text-anchor="middle">2</text>

      <rect x="92" y="0" width="36" height="36" rx="8" fill="#FFFFFF" fill-opacity="0.2" />
      <text x="110" y="23" font-family="monospace" font-weight="700" font-size="14" fill="#FFFFFF" text-anchor="middle">3</text>

      <rect x="138" y="0" width="90" height="36" rx="10" fill="#F59E0B" />
      <text x="183" y="23" font-family="system-ui" font-weight="800" font-size="12" fill="#0F294D" text-anchor="middle">SPACE</text>
      <text x="115" y="60" font-family="system-ui" font-weight="700" font-size="11" fill="#93C5FD" text-anchor="middle">Quick Actions &amp; Keypad Drawer</text>
    </g>

    <!-- PC Notice -->
    <g transform="translate(510, 95)">
      <rect x="0" y="0" width="140" height="50" rx="10" fill="#2563EB" />
      <text x="70" y="22" font-family="system-ui" font-weight="700" font-size="12" fill="#FFFFFF" text-anchor="middle">PC Auto-Detect</text>
      <text x="70" y="38" font-family="system-ui" font-weight="500" font-size="10" fill="#DBEAFE" text-anchor="middle">Keyboard &amp; Mouse</text>
    </g>
  </svg>
</p>

---

## ✨ Key Features

- **Blockly Scratch & Workflows**: Snap together rich programming blocks or switch to Rete.js / LiteGraph.js node workflows.
- **Mobile Touch Controls**: Buttery-smooth analog circular joystick with auto-detection for mobile and tablets, featuring zero stick drift and a collapsible keypad drawer.
- **.GLORY Project Archives**: Robust compressed project files supporting sounds, vector costumes, sprites, and custom settings.
- **Cloud & Account Integration**: Save your games locally with IndexedDB or sync to your account.
- **Built-in Templates**: Over 500 starter templates and games ready to play and remix instantly.

---

## 📞 Contact & Community

- **Fluxer (Alternative Discord)**: [https://fluxer.gg/yjqeSH0f](https://fluxer.gg/yjqeSH0f)
- **Lemmy Community**: [https://lemmy.world/c/MahigoGamulars](https://lemmy.world/c/MahigoGamulars)
- **Support Email**: [fossguru7@gmail.com](mailto:fossguru7@gmail.com)

---
<p align="center">Made with ❤️ for Creators and Gamers</p>
