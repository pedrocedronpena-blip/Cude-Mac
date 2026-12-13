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

## Privacidad

- El modo Contributor viene **apagado** en Cude: tu código no se usa para entrenar modelos salvo que lo actives tú en Ajustes.
- La clave de API, si la guardas, se cifra con el llavero de macOS y nunca sale de tu Mac salvo hacia Meta.
- Cude solo puede leer y escribir dentro de la carpeta que abras.

## Crear la app .app instalable (opcional)

```bash
npm run dist
```

Genera un `.dmg` y un `.zip` en `dist/`. Como no va firmado con certificado de Apple, la primera vez macOS puede pedir abrirlo con clic derecho → **Abrir**. Para uso diario basta con `npm start`.

## Estructura

- `main.js` — proceso principal: ventana, archivos, terminal y lanzamiento de Muse Code.
- `preload.js` — puente seguro entre la interfaz y el sistema.
- `renderer/` — la interfaz (Muse, Cude y Ajustes).
