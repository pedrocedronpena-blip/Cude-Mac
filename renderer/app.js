const $ = (selector) => document.querySelector(selector);

const state = {
  root: null,
  currentFile: null,
  dirty: false,
  running: false,
  settings: { model: 'muse-wonder-1.0', effort: 'high', contributorMode: false, hasApiKey: false, vaultSyncEnabled: true, vaultPath: '', vaultDrivePath: '', vaultSyncTime: '23:00', lastVaultSyncAt: '', lastVaultSyncResult: '' }
};

/* ---------- Navegación ---------- */
document.querySelectorAll('.nav-btn').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b === button));
    document.querySelectorAll('.view').forEach((view) => {
      view.classList.toggle('active', view.id === `view-${button.dataset.view}`);
    });
  });
});

/* ---------- Vista Muse ---------- */
$('#muse-reload').addEventListener('click', () => {
  const webview = $('#muse-webview');
  if (webview.reload) webview.reload();
});
$('#muse-external').addEventListener('click', () => window.cude.openExternal('https://muse.ai'));

/* ---------- Estado de Muse Code ---------- */
async function refreshStatus() {
  const pill = $('#muse-status');
  const settingsStatus = $('#settings-status');
  try {
    const status = await window.cude.museStatus();
    if (status.installed) {
      pill.textContent = `Muse Code listo${status.version ? ` · ${status.version}` : ''}`;
      pill.className = 'status-pill ok';
      settingsStatus.textContent = `Detectado en ${status.binary}${status.version ? ` (${status.version})` : ''}.`;
    } else {
      pill.textContent = 'Falta Muse Code: míralo en Ajustes';
      pill.className = 'status-pill bad';
      settingsStatus.textContent = 'Todavía no se detecta Muse Code en este Mac. Instálalo con el comando de arriba y pulsa «Comprobar otra vez».';
    }
  } catch (error) {
    pill.textContent = 'No se pudo comprobar Muse Code';
    pill.className = 'status-pill bad';
    settingsStatus.textContent = String(error.message || error);
  }
}
$('#check-again').addEventListener('click', refreshStatus);

/* ---------- Explorador de archivos ---------- */
function renderTree(nodes, container) {
  const ul = document.createElement('ul');
  for (const node of nodes) {
    const li = document.createElement('li');
    const row = document.createElement('div');
    row.className = `node ${node.type}`;
    row.textContent = node.type === 'dir' ? `▸ ${node.name}` : node.name;
    row.title = node.path;
    li.appendChild(row);
    if (node.type === 'dir') {
      const childBox = document.createElement('div');
      childBox.hidden = true;
      renderTree(node.children || [], childBox);
      li.appendChild(childBox);
      row.addEventListener('click', () => {
        childBox.hidden = !childBox.hidden;
        row.textContent = `${childBox.hidden ? '▸' : '▾'} ${node.name}`;
      });
    } else {
      row.addEventListener('click', () => openFile(node.path, row));
    }
    ul.appendChild(li);
  }
  container.appendChild(ul);
}

async function refreshTree() {
  const tree = $('#tree');
  tree.innerHTML = '';
  if (!state.root) {
    tree.innerHTML = '<p class="empty">Todavía no hay carpeta abierta.</p>';
    return;
  }
  const nodes = await window.cude.listTree(state.root);
  if (!nodes.length) {
    tree.innerHTML = '<p class="empty">Carpeta vacía. Pídele a Cude que cree el primer archivo.</p>';
    return;
  }
  renderTree(nodes, tree);
}

$('#open-folder').addEventListener('click', async () => {
  const folder = await window.cude.openFolder();
  if (!folder) return;
  state.root = folder;
  $('#project-label').textContent = folder;
  await refreshTree();
  logAgent('system', `Proyecto abierto: ${folder}\n`);
});

/* ---------- Editor ---------- */
async function openFile(file, row) {
  if (state.dirty && !confirm('Tienes cambios sin guardar. ¿Descartarlos?')) return;
  try {
    const result = await window.cude.readFile(state.root, file);
    state.currentFile = result.path;
    state.dirty = false;
    $('#editor').value = result.content;
    $('#editor-file').textContent = result.path.split('/').pop();
    $('#editor-dirty').hidden = true;
    $('#save-file').disabled = false;
    document.querySelectorAll('.tree .node.selected').forEach((n) => n.classList.remove('selected'));
    if (row) row.classList.add('selected');
  } catch (error) {
    alert(error.message || error);
  }
}

$('#editor').addEventListener('input', () => {
  if (!state.currentFile) return;
  state.dirty = true;
  $('#editor-dirty').hidden = false;
});

async function saveFile() {
  if (!state.currentFile) return;
  await window.cude.writeFile(state.root, state.currentFile, $('#editor').value);
  state.dirty = false;
  $('#editor-dirty').hidden = true;
}
$('#save-file').addEventListener('click', saveFile);
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    saveFile();
  }
});

/* ---------- Terminal del proyecto ---------- */
function printTerminal(text) {
  const out = $('#terminal-out');
  out.textContent += text;
  out.scrollTop = out.scrollHeight;
}
$('#terminal-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('#terminal-input');
  const command = input.value.trim();
  if (!command) return;
  if (!state.root) { printTerminal('Abre primero la carpeta de un proyecto.\n'); return; }
  input.value = '';
  printTerminal(`$ ${command}\n`);
  const result = await window.cude.runShell(state.root, command);
  printTerminal(`${result.output || ''}${result.output && result.output.endsWith('\n') ? '' : '\n'}`);
});

$('#git-info').addEventListener('click', async () => {
  if (!state.root) { alert('Abre primero la carpeta de un proyecto.'); return; }
  const result = await window.cude.gitInfo(state.root);
  printTerminal(`$ git status\n${result.output}\n`);
});

/* ---------- Cude: agente Muse ---------- */
function logAgent(kind, text) {
  const log = $('#agent-log');
  const empty = log.querySelector('.empty');
  if (empty) empty.remove();
  const last = log.lastElementChild;
  if (last && last.dataset.kind === kind && kind !== 'user') {
    last.textContent += text;
  } else {
    const div = document.createElement('div');
    div.className = `msg ${kind}`;
    div.dataset.kind = kind;
    div.textContent = text;
    log.appendChild(div);
  }
  log.scrollTop = log.scrollHeight;
}

window.cude.onCudeOutput(({ kind, text }) => logAgent(kind, text));

async function runCude() {
  if (state.running) return;
  const prompt = $('#agent-prompt').value.trim();
  if (!state.root) { alert('Primero abre la carpeta de un proyecto.'); return; }
  if (!prompt) { alert('Escribe qué quieres que haga Cude.'); return; }
  state.running = true;
  $('#run-cude').hidden = true;
  $('#stop-cude').hidden = false;
  logAgent('user', prompt);
  try {
    const result = await window.cude.runCude({
      root: state.root,
      prompt,
      model: $('#model-select').value,
      effort: $('#effort-select').value,
      allowWrite: $('#allow-write').checked,
      contributorMode: state.settings.contributorMode
    });
    if (result.ok) $('#agent-prompt').value = '';
    await refreshTree();
    if (state.currentFile && !state.dirty) {
      try {
        const fresh = await window.cude.readFile(state.root, state.currentFile);
        $('#editor').value = fresh.content;
      } catch { /* el archivo pudo desaparecer */ }
    }
  } catch (error) {
    logAgent('stderr', `\n${error.message || error}\n`);
  } finally {
    state.running = false;
    $('#run-cude').hidden = false;
    $('#stop-cude').hidden = true;
  }
}
$('#run-cude').addEventListener('click', runCude);
$('#stop-cude').addEventListener('click', () => window.cude.stopCude());
$('#agent-prompt').addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') runCude();
});
document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    $('#agent-prompt').value = chip.dataset.prompt;
    $('#agent-prompt').focus();
  });
});

/* ---------- Ajustes ---------- */
function formatVaultDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function showVaultStatus(payload = {}) {
  const status = $('#vault-status');
  if (!status) return;
  const last = formatVaultDate(payload.lastVaultSyncAt || state.settings.lastVaultSyncAt);
  const message = payload.message || payload.lastVaultSyncResult || state.settings.lastVaultSyncResult || '';
  const parts = [];
  if (last) parts.push(`Última sincronización correcta: ${last}.`);
  if (message) parts.push(message);
  if (payload.lastVaultSyncBackupPath || state.settings.lastVaultSyncBackupPath) {
    parts.push(`Copia de seguridad: ${payload.lastVaultSyncBackupPath || state.settings.lastVaultSyncBackupPath}`);
  }
  status.textContent = parts.join(' ') || 'Todavía no se ha sincronizado desde Cude.';
  status.className = `tiny${payload.ok === false ? ' bad' : (last || payload.ok ? ' ok' : '')}`;
  const button = $('#sync-vault-now');
  if (button) button.disabled = Boolean(payload.running || payload.vaultSyncRunning);
}

function applyVaultSettings(settings) {
  $('#vault-sync-enabled').checked = settings.vaultSyncEnabled !== false;
  $('#vault-path').value = settings.vaultPath || '';
  $('#vault-drive-path').value = settings.vaultDrivePath || '';
  $('#vault-sync-time').value = settings.vaultSyncTime || '23:00';
  showVaultStatus(settings.lastVaultSyncStatus || settings);
}

async function loadSettings() {
  state.settings = await window.cude.getSettings();
  $('#model-select').value = state.settings.model;
  $('#effort-select').value = state.settings.effort;
  $('#contributor-mode').checked = state.settings.contributorMode;
  applyVaultSettings(state.settings);
  $('#key-status').textContent = state.settings.hasApiKey
    ? 'Hay una clave guardada (cifrada) en este Mac.'
    : 'Sin clave guardada: Cude usará tu sesión de «muse login».';
}

async function persistSettings(extra = {}) {
  const result = await window.cude.saveSettings({
    model: $('#model-select').value,
    effort: $('#effort-select').value,
    contributorMode: $('#contributor-mode').checked,
    vaultSyncEnabled: $('#vault-sync-enabled').checked,
    vaultPath: $('#vault-path').value.trim(),
    vaultDrivePath: $('#vault-drive-path').value.trim(),
    vaultSyncTime: $('#vault-sync-time').value || '23:00',
    ...extra
  });
  state.settings = { ...state.settings, ...result, contributorMode: $('#contributor-mode').checked };
  return result;
}

$('#save-settings').addEventListener('click', async () => {
  await persistSettings();
  $('#save-status').textContent = 'Ajustes guardados.';
});
$('#save-key').addEventListener('click', async () => {
  const apiKey = $('#api-key').value.trim();
  if (!apiKey) { $('#key-status').textContent = 'Pega primero la clave.'; return; }
  try {
    await persistSettings({ apiKey });
    $('#api-key').value = '';
    $('#key-status').textContent = 'Clave guardada y cifrada en este Mac.';
  } catch (error) {
    $('#key-status').textContent = error.message || String(error);
  }
});
$('#clear-key').addEventListener('click', async () => {
  await persistSettings({ clearApiKey: true });
  $('#key-status').textContent = 'Clave borrada. Cude usará tu sesión de «muse login».';
});
$('#pick-vault-path').addEventListener('click', async () => {
  const folder = await window.cude.pickVaultFolder('vault');
  if (folder) $('#vault-path').value = folder;
});
$('#pick-drive-folder').addEventListener('click', async () => {
  const folder = await window.cude.pickVaultFolder('drive');
  if (folder) $('#vault-drive-path').value = folder;
});
$('#pick-drive-zip').addEventListener('click', async () => {
  const zip = await window.cude.pickVaultZip();
  if (zip) $('#vault-drive-path').value = zip;
});
$('#save-vault-settings').addEventListener('click', async () => {
  await persistSettings();
  showVaultStatus({ ok: true, message: 'Ajustes de la bóveda guardados.' });
});
$('#sync-vault-now').addEventListener('click', async () => {
  await persistSettings();
  showVaultStatus({ ok: true, running: true, message: 'Sincronizando la bóveda ahora…' });
  const result = await window.cude.syncVaultNow();
  state.settings = { ...state.settings, ...result };
  showVaultStatus(result);
});
window.cude.onVaultSyncStatus((payload) => {
  state.settings = { ...state.settings, ...payload };
  showVaultStatus(payload);
});

$('#open-dev').addEventListener('click', () => window.cude.openExternal('https://dev.meta.ai'));
document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = '¡Copiado!';
    setTimeout(() => { button.textContent = button.dataset.copy.startsWith('curl') ? 'Copiar instalación' : 'Copiar login'; }, 1500);
  });
});
$('#model-select').addEventListener('change', () => persistSettings());
$('#effort-select').addEventListener('change', () => persistSettings());

loadSettings();
refreshStatus();
