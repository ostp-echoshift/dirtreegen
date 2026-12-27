/* ═══════════════════════════════════════════════════════
   OSTP DevTool — CMD / PowerShell Module (v1.3.0: sin límite de 6)
   src/modules/cmd/cmd.js
   @echoShift · QUANTUM.qnu
═══════════════════════════════════════════════════════ */

import { State }    from '../../core/state.js';
import { Events }   from '../../core/events.js';
import { buildPs1 } from '../exporter/exporter.js';
import { ensureContentsLoaded } from '../../ui/sidebar/sidebar.js';

export function initCmd() {
  Events.on('view:changed', ({ view }) => { if (view === 'cmd') renderCmd(); });
  Events.on('filter:changed', () => { if (State.view === 'cmd') renderCmd(); });
}

async function renderCmd() {
  const out = document.getElementById('output');
  if (!out || !State.treeRoot) return;
  await ensureContentsLoaded();
  out.innerHTML = '';

  const ps = buildPs1();

  const d = document.createElement('div');
  d.className = 'v-cmd';

  const label = document.createElement('div');
  label.className = 'label';
  label.style.marginBottom = '10px';
  label.textContent = '→ ostp generate --powershell --format console';
  d.appendChild(label);

  const block = document.createElement('div');
  block.className = 'cmd-block';

  const copyBtn = document.createElement('button');
  copyBtn.className = 'cmd-copy';
  copyBtn.textContent = 'Copy';
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(ps).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy', 1500);
    }).catch(() => {
      Events.emit('log:add', { type: 'err', msg: '✗ Clipboard no disponible' });
    });
  });
  block.appendChild(copyBtn);
  block.appendChild(document.createTextNode(ps));

  d.appendChild(block);
  out.appendChild(d);
}