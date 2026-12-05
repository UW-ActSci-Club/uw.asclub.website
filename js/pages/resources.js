import { esc, pic } from '../utils.js';
import { store } from '../data.js';

/** `text` can be one string, or a list: a string is a paragraph, a list of strings is a bullet list. */
const body = t => (Array.isArray(t) ? t : [t]).map(x =>
  Array.isArray(x) ? `<ul class="bullets">${x.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(x)}</p>`).join('');

export function render() {
  return `<h2 class="page-h">Resources</h2><div class="stack">` + store.resources.map(r => `
    <section class="card two res"><div>
      <h3>${esc(r.title)}</h3>${body(r.text)}
      <ul class="linklist">${r.links.map(l => `<li><a href="${esc(l.url)}"${l.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)}</a></li>`).join('')}</ul>
    </div>${pic(r.image, r.title, '')}</section>`).join('') + `</div>`;
}