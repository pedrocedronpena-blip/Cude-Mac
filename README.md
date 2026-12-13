# Muse Desktop con Cude

Aplicación de escritorio para Mac con dos apartados:

- **Muse**: tu agente personal de Muse (muse.ai) dentro de la app, con tu cuenta y tu memoria.
- **Cude**: el apartado de código, parecido a Claude Code pero con **la IA de Muse**. Abres la carpeta de un proyecto, ves y editas sus archivos, tienes terminal y le pides cosas a Muse en español: crear, arreglar, probar y mejorar código. Por debajo usa **Muse Code**, el agente de código oficial de Meta (modelos Muse Wonder y Muse Spark).

Inspirado en la idea de colecciones como IA-PARA-TODOS (agentes, chatbots y herramientas de IA en español), pero como una sola app de escritorio.

## Puesta en marcha en tu Mac (una sola vez)

1. Instala **Node.js LTS** desde https://nodejs.org (si no lo tienes).
2. Descarga el código desde GitHub (botón verde **Code → Download ZIP**) y descomprímelo donde quieras, por ejemplo en Documentos.
3. Abre la **Terminal**, entra en la carpeta y arranca:

   ```bash
   cd ~/Documents/cude-muse-desktop
   npm install
   npm start
   ```

4. Para que Cude piense con la IA de Muse, instala **Muse Code** (una vez):

   ```bash
   curl -fsSL https://dev.meta.ai/install.sh | sh
   muse login
   ```

   `muse login` abre el navegador para entrar con tu cuenta de Meta. Muse Code tiene planes de suscripción (desde el plan Everyday) o, si lo prefieres, puedes crear una clave en https://dev.meta.ai y pegarla en **Ajustes** de la app: se guarda cifrada en tu Mac y se paga por uso.

5. En la pestaña **Muse**, entra con tu cuenta de Muse como en la web. La sesión se queda guardada en la app.

## Cómo se usa Cude

1. Pulsa **Abrir carpeta…** y elige tu proyecto (por ejemplo, la carpeta de Samurai Simulator o cualquier código).
2. A la izquierda ves los archivos; clic para abrirlos en el editor. Guardas con **⌘S**.
3. A la derecha, escribe qué quieres: «crea una web de…», «busca errores y arréglalos», «añade tests»… y pulsa **Que lo haga Cude** (o ⌘+Enter).
4. Elige modelo: **Muse Wonder 1.0** para lo difícil, **Muse Spark 1.2** para lo rápido.
5. Si desmarcas «Permitir que edite archivos», Cude solo lee y responde, sin tocar nada.
6. Abajo tienes una terminal del proyecto para tus comandos, y el botón **Estado git** para ver qué ha cambiado.

## Bóveda Obsidian: sincronización nocturna

Cude puede recoger cada noche la bóveda actualizada que tu Muse personal sube a Google Drive y sustituir tu bóveda local por ella. El sistema completo es así:

1. **22:45** — tu Muse sube `Muse-boveda-actualizada.zip` a una carpeta privada de tu Google Drive llamada **Muse-Boveda-Sync**.
2. **Google Drive para Mac** descarga ese zip a tu Mac automáticamente.
3. **23:00** — Cude recoge el zip, comprueba que dentro hay una bóveda válida, guarda una copia de seguridad fechada de tu bóveda actual (por ejemplo `Muse-copia-2026-12-14-2300`, junto a la bóveda; conserva solo las 3 últimas) y sustituye el contenido de tu carpeta de bóveda por el nuevo. La carpeta en sí no cambia, así que Obsidian sigue apuntando al mismo sitio y ve los cambios al momento.

Para activarlo, en **Ajustes → Bóveda Obsidian**:

1. Elige la carpeta de tu bóveda local (la que abres en Obsidian).
2. Elige la carpeta `Muse-Boveda-Sync` dentro de tu Google Drive local (o directamente el zip).
3. Deja la hora en **23:00** (o cámbiala) y guarda. Con **Sincronizar bóveda ahora** puedes probarlo al momento.

Requisitos y detalles:

- Google Drive para Mac instalado y con la **misma cuenta** donde Muse sube el zip, para que la carpeta `Muse-Boveda-Sync` aparezca en tu Mac.
- Si Cude está abierto a la hora fijada, sincroniza solo. Si está cerrado, sincroniza al abrirlo cuando ya pasó la hora y aún no se había hecho.
- Si el zip aún no ha bajado de Drive, Cude lo reintenta a los 10 minutos. Si el zip no es más nuevo que la última sincronización, no toca nada.
- Si algo falla (zip corrupto, no es una bóveda, error al copiar), tu bóveda queda como estaba y el error se ve en Ajustes. La copia de seguridad de esa noche nunca se borra en esa misma sincronización.

## Privacidad

- El modo Contributor viene **apagado** en Cude: tu código no se usa para entrenar modelos salvo que lo actives tú en Ajustes.
- La clave de API, si la guardas, se cifra con el llavero de macOS y nunca sale de tu Mac salvo hacia Meta.
- Cude solo puede leer y escribir dentro de la carpeta que abras, y en la carpeta de tu bóveda si activas la sincronización nocturna.

## Crear la app .app instalable (opcional)

```bash
npm run dist
```

Genera un `.dmg` y un `.zip` en `dist/`. Como no va firmado con certificado de Apple, la primera vez macOS puede pedir abrirlo con clic derecho → **Abrir**. Para uso diario basta con `npm start`.

## Estructura

- `main.js` — proceso principal: ventana, archivos, terminal, lanzamiento de Muse Code y temporizador de la bóveda.
- `vault-sync.js` — sincronización segura de la bóveda: validación del zip, copia de seguridad y sustitución.
- `preload.js` — puente seguro entre la interfaz y el sistema.
- `renderer/` — la interfaz (Muse, Cude y Ajustes).
- `tests/` — pruebas de la lógica de sincronización (`npm test`).
