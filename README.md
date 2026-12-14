<div align="center">

<img src="assets/icon.svg" width="96" alt="Cude">

# Cude para Mac

**Todas tus IAs juntas en una app de escritorio, con un agente de código gratuito.**

![Versión](https://img.shields.io/badge/versión-2.1.0-blue)
![Sistema](https://img.shields.io/badge/sistema-macOS-black)
![Licencia](https://img.shields.io/badge/licencia-MIT-green)
![Electron](https://img.shields.io/badge/Electron-app-47848f)

¿Tienes Windows? Tu versión es **[Cude para Windows](https://github.com/pedrocedronpena-blip/Cude-Windows)**.

</div>

## Qué es Cude

| Pestaña | Para qué |
|---|---|
| **Muse** | Tu agente personal de Muse, con tu cuenta y tu memoria |
| **Cude** | Código con **OpenCode**, agente gratuito con modelos incluidos, sin clave |
| **Gemini** | La segunda IA |
| **Claude** | La tercera IA |
| **Obsidian** | Todo lo hecho se guarda en tu bóveda, con sincronización nocturna |
| **Ajustes** | Motores, modelos y claves opcionales cifradas |

Claude Code es opcional: si tienes licencia, también puedes usarlo como motor; si no, Cude funciona igual con OpenCode. Sin Ollama y sin pagar nada para programar.

## Instalación en Mac

1. Instala **Node.js LTS** desde https://nodejs.org si no lo tienes.
2. Descarga este repositorio (**Code → Download ZIP**) y descomprímelo.
3. En la Terminal, dentro de la carpeta:

   ```bash
   npm install
   npm start
   ```

4. En **Ajustes**, pulsa **Instalar OpenCode** (instalador oficial, sin cuenta ni clave).
5. Entra en Muse, Gemini y Claude con tus cuentas; las sesiones quedan guardadas en la app.

Sin instaladores `.command`: macOS los bloquea y aquí no hacen falta.

## Código con Cude

Abre la carpeta de un proyecto, edita archivos (guardar con **⌘S**), usa la terminal del proyecto y pídele cosas a OpenCode en español: crear, arreglar, probar, mejorar. Sin marcar «Permitir que edite archivos», solo lee y responde.

## Bóveda de Obsidian

Cada sesión y nota se guarda en `03-Herramientas-IA/Cude/` de tu bóveda. Además, Cude puede recoger cada noche a las **23:00** la bóveda actualizada desde la carpeta privada `Muse-Boveda-Sync` de Google Drive: comprueba el zip, guarda copia de seguridad fechada (conserva las 3 últimas) y sustituye el contenido sin cambiar la carpeta que Obsidian tiene abierta. Déjalo abierto o minimizado por la noche.

## Privacidad

Las claves opcionales (Gemini, Anthropic, Groq, OpenRouter) se guardan **cifradas en tu Mac** y nunca se escriben en la bóveda ni en este repositorio. Sin claves, mandan los modelos gratuitos de OpenCode.

## Vídeos

- [Cude actualizado: Muse, OpenCode, Gemini, Claude y Obsidian](https://youtu.be/7N18T_LP1hg)
- [El Cude original](https://youtu.be/zUrk621HmJg)

## Crear la app instalable

```bash
npm run dist
```

Genera `.dmg` y `.zip` en `dist/`. Como no va firmado con certificado de Apple, la primera vez puede pedir clic derecho → **Abrir**.

---

Proyecto personal de [MuseIAvideosMaker](https://www.youtube.com/@MuseIAvideosMaker). No es un producto oficial de Meta. Licencia MIT.
