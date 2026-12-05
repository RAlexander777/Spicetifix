<p align="center">
  <img src="web/assets/logo.png" alt="Spicetifix Logo" width="140">
</p>

# ❯ SPICETIFIX

> **Instalación automatizada de Spotify y Spicetify, gestor de extensiones y centro de control tipo terminal para Windows.**

[English](README.md) · **Español**

Spicetifix es una aplicación de escritorio minimalista con estilo de terminal para instalar, configurar y administrar **Spotify** y **Spicetify** en Windows. Usa una **ventana nativa de pywebview** (WebView2) que envuelve un **backend API en Python (sidecar)** servido en `127.0.0.1`.

---

## ⚡ Características

- **Ventana nativa de escritorio** — Corre en una ventana **pywebview** (WebView2), sin depender del navegador.
- **Instalación automatizada** — Instala Spotify, Spicetify CLI, temas y Marketplace, y configura todo con un clic.
- **Pestaña Marketplace nativa** — Explora, busca e instala/desinstala extensiones (por ejemplo *Adblock*, *Popup Lyrics*, *Full App Display*, *Loopy Loop*, *Bookmark*, *Auto Skip Explicit*) y temas con un clic, como **archivos locales persistentes** (`.js`), además de explorar Custom Apps.
- **Actualizaciones del Marketplace** — Un filtro "Updates" lista los elementos instalados con una versión más nueva, con actualización individual por ítem, "Update all", skeletons de carga y orden (nombre / actualizados recientemente / estrellas).
- **Gestión persistente de extensiones** — Descarga los `.js` a `Extensions/` y los registra en `config-xpui.ini` y `spicetify.yaml`, garantizando que sobrevivan a reinicios/caché y compatibilidad total con el respaldo ZIP.
- **Gestor de extensiones** — Detecta automáticamente extensiones `.js`/`.mjs` y custom apps instaladas con interruptores en vivo y estado de versión.
- **Widget de Spotify en vivo** — Now Playing con controles Anterior / Reproducir-Pausar / Siguiente.
- **14 temas de interfaz** — Cyber Emerald, Dracula, Amber CRT, Nordic Frost, Matrix Void, Tokyo Night, Catppuccin Mocha, y más, con diálogos y notificaciones compactas adaptadas al tema.
- **Instancia única y foco de ventana** — Un mutex con nombre evita instancias duplicadas y trae la ventana existente al frente si se vuelve a abrir.
- **Recuperación del sistema** — `spicetify restore backup apply` con un clic tras actualizaciones de Spotify.
- **Diagnóstico del sistema** — Checklist en tiempo real de todas las rutas del sistema, con acciones de reparación en un clic (instalar / cambiar).
- **Backup y restauración** — Exporta/importa toda la configuración de Spicetify como `.zip`, con respaldos de seguridad automáticos (retención acotada) antes de instalar, recuperar o desinstalar.
- **Comprobador de actualizaciones** — Consulta GitHub Releases y descarga el último `Spicetifix.zip` con acceso directo para abrir la carpeta.
- **Accesibilidad y multiidioma** — Gestión de foco en diálogos, anillos de foco visibles, soporte para `prefers-reduced-motion`, anuncios de estado en vivo e interfaz completa en Inglés y Español.

---

## 🚀 Inicio rápido

### Opción 1: Ejecutar desde el código fuente

```bash
git clone https://github.com/RAlexander777/Spicetifix.git
cd Spicetifix
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

Ejecutar `python main.py` abre una **ventana nativa de pywebview** (WebView2). Si falta el runtime de
WebView2, usa un navegador como respaldo (modo `--app`). También puedes visitar `http://127.0.0.1:8765`
directamente en cualquier navegador.

### Opción 2: Descargar el EXE portable

Descarga el último `Spicetifix.zip` desde [Releases](https://github.com/RAlexander777/Spicetifix/releases), descomprímelo y ejecuta `Spicetifix.exe`.

---

## 🧪 Ejecutar tests

Backend en Python:

```bash
python -m unittest discover -s tests
```

Frontend (lint + tests):

```bash
npm install
npm run lint
npm test
```

---

## 📦 Compilar el ejecutable

```bash
.\venv\Scripts\activate
pip install pyinstaller
python scripts/build_exe.py
```

Salida: `dist/Spicetifix/` (onedir) + `dist/Spicetifix.zip` (archivo comprimido).

---

## 🛠 Estructura del proyecto

```
spicetifix/
├── spicetifix/
│   ├── __init__.py            # Versión del paquete + User-Agent compartido
│   ├── api.py                 # Servidor HTTP API en Python (sidecar, auth por token)
│   ├── core/
│   │   ├── backup.py          # Exportación/importación de respaldos (.zip)
│   │   ├── config.py          # Manejo de config INI de Spicetify y YAML
│   │   ├── i18n.py            # Textos en inglés / español
│   │   ├── installer.py       # Motor de instalación y recuperación
│   │   ├── marketplace_fetcher.py # Obtención del catálogo del Marketplace
│   │   ├── spotify_control.py # Controles de Spotify vía Win32
│   │   ├── themer.py          # Gestor de temas de Spicetify
│   │   ├── ui_theme.py        # Paletas de temas de la interfaz
│   │   ├── updater.py         # Comprobación de releases de GitHub y descarga del ZIP
│   │   └── utils.py           # Utilidades
├── web/
│   ├── assets/
│   │   ├── logo.png           # Logo de la aplicación
│   │   └── logo.ico           # Ícono del ejecutable en Windows
│   ├── index.html             # UI principal (cargada en la ventana pywebview)
│   ├── app.js                 # Lógica del frontend
│   ├── style.css              # CSS estilo terminal
│   ├── changelog.json         # Notas de versión in-app (espejo de CHANGELOG.md)
│   └── i18n/
│       ├── es.json            # Traducciones al español
│       └── en.json            # Traducciones al inglés
├── scripts/
│   └── build_exe.py           # Script de build con PyInstaller
├── docs/
│   └── DESKTOP_APPS_GUIDE.md  # Guía reutilizable de apps de escritorio
├── tests/                     # Tests unitarios (Python + frontend)
├── .github/                   # Workflows de CI + release
├── main.py                    # Punto de entrada (ventana pywebview + API)
├── pyproject.toml             # Metadatos de empaquetado de Python
├── requirements.txt           # Dependencias de Python
├── spicetifix.yaml.example    # Config de ejemplo (copia viva: %APPDATA%\Spicetifix\spicetifix.yaml)
└── LICENSE                    # Licencia MIT
```

---

## 🔗 Créditos y enlaces

- **Spotify** — [spotify.com](https://www.spotify.com)
- **Spicetify** — [spicetify.app](https://spicetify.app)

---

## 🤖 Desarrollo asistido por IA

Este proyecto contó con el apoyo de modelos de IA (**Deepseek 4.1 flash** y **Gemini 3.8 flash**) para asistir en la implementación de código, refactorización, pruebas y documentación, bajo la dirección y revisión del autor.

---

## 📄 Licencia

Distribuido bajo la **Licencia MIT**. Ver [`LICENSE`](LICENSE) para más detalles.

**Autor:** [RAlexander777](https://github.com/RAlexander777) · Copyright (c) 2026 RAlexander777

Si usas, haces fork o construyes sobre este proyecto, mantén el aviso de copyright y acredita al autor.
