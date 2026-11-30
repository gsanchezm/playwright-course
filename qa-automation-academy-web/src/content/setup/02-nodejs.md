# 02 — Node.js

> **¿Qué es?** Node.js es el "motor" que ejecuta JavaScript/TypeScript fuera del navegador. Sin él no puedes correr `tsx`, `pnpm`, ni Playwright.

> **Sitio oficial:** https://nodejs.org/

> **Versión recomendada para el curso:** una **LTS** (Long Term Support): **v26 "Lithium"**, la vigente, o **v24 "Krypton"**. Los cursos de TypeScript y de Playwright están probados con las dos.

---

## 🍎 macOS

### Opción A (recomendada): Homebrew

Si no tienes Homebrew, instálalo primero desde https://brew.sh/

```bash
$ brew install node@24
$ brew link --overwrite node@24
```

### Opción B: instalador oficial
1. Ve a https://nodejs.org/
2. Descarga el instalador **LTS** (no la "Current").
3. Ábrelo y sigue los pasos.

### Opción C (avanzada): nvm — gestor de versiones

`nvm` te permite tener varias versiones de Node y cambiar entre ellas. Útil si trabajas en proyectos con distintas versiones.

```bash
$ curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
$ source ~/.zshrc
$ nvm install --lts
$ nvm use --lts
```

- **Sitio oficial de nvm:** https://github.com/nvm-sh/nvm

---

## 🪟 Windows

### Opción A (recomendada): instalador oficial
1. Ve a https://nodejs.org/
2. Descarga el `.msi` **LTS** para Windows.
3. Ejecútalo y acepta los valores por defecto.
4. ⚠️ Asegúrate de marcar **"Add to PATH"** durante la instalación.

### Opción B: con winget
```powershell
> winget install OpenJS.NodeJS.LTS
```

### Opción C: nvm-windows
- **Sitio oficial:** https://github.com/coreybutler/nvm-windows
- Descarga `nvm-setup.exe` desde Releases.

---

## 🐧 Linux

### Ubuntu / Debian (con NodeSource — recomendado)

```bash
$ curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
$ sudo apt install -y nodejs
```

### Fedora / RHEL
```bash
$ sudo dnf install nodejs
```

### Arch
```bash
$ sudo pacman -S nodejs npm
```

---

## ✅ Verificación

Abre una terminal **nueva** (las viejas no ven los cambios de PATH) y ejecuta:

```bash
$ node --version
v26.x.x    # ← debe ser 26.x.x o 24.x.x (las dos son LTS)

$ npm --version
11.x.x      # ← cualquier versión 10.x u 11.x está bien
```

Si los dos comandos imprimen versiones, **Node.js está listo**.

---

### Ya tengo Node y quiero actualizar a la LTS

Elige el flujo según cómo instalaste Node originalmente:

- **Instalado con el `.msi` (Windows):** baja el instalador **LTS** de https://nodejs.org/ y ejecútalo encima. Reemplaza automáticamente la versión anterior (no necesitas desinstalar nada).

- **Homebrew (macOS):**
  ```bash
  $ brew install node@24
  $ brew link --overwrite node@24
  ```

- **nvm (todos los sistemas):**
  ```bash
  $ nvm install --lts
  $ nvm use --lts
  ```
  En Linux, fija además la LTS como versión por defecto:
  ```bash
  $ nvm alias default 'lts/*'
  ```

- **NodeSource (Linux):**
  ```bash
  $ curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
  $ sudo apt install -y nodejs
  ```

- **Chocolatey (Windows):**
  ```powershell
  > choco upgrade nodejs-lts
  ```

Tus paquetes globales y proyectos se conservan; solo cambia el motor de Node. Reabre la terminal y verifica con `node -v`.

> ⚠️ Evita las versiones "Current" impares (25, 27…): pueden ser inestables. Y ten en cuenta que Corepack dejó de venir incluido desde Node 25, así que la LTS 26 tampoco lo trae: instala pnpm con npm.

---

## ⚠️ Problemas comunes

### "command not found: node"
- Reinicia tu terminal después de instalar.
- En macOS: agrega `/usr/local/bin` o `/opt/homebrew/bin` a tu PATH.
- En Windows: vuelve a abrir Windows Terminal o reinicia la PC.

### "EACCES permission denied" al instalar paquetes
- En macOS/Linux: significa que estás intentando instalar como root sin necesidad. Configura npm para instalar en tu home:
  ```bash
  $ mkdir ~/.npm-global
  $ npm config set prefix '~/.npm-global'
  $ echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
  $ source ~/.zshrc
  ```

### Tengo Node.js v20 ¿es suficiente?
Para TypeScript, Git y Playwright sí: funcionan con **v20+**. El curso de CSS/XPath no: su motor (jsdom 31) pide Node 22.22+, 24.15+ o 26. Lo recomendado es **una LTS vigente (v26 o v24)**. Si tu proyecto del trabajo usa otra versión, no la cambies.

### ¿Puedo usar Bun o Deno en vez de Node.js?
Para este curso, **no**. Usaremos Node.js + pnpm porque son los más comunes en equipos de QA reales. Bun/Deno son alternativas válidas pero no las cubrimos.

➡️ Siguiente: [03-pnpm.md](./03-pnpm.md)
