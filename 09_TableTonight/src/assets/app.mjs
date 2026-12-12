import {matches, suggestions, sharedIds, exportText} from './logic.mjs';
import {readLocal, writeLocal, download} from './utils.mjs';

const $ = selector => document.querySelector(selector);
const controls = {
  players: $('#players'), time: $('#time'), age: $('#age'), kind: $('#style'),
  query: $('#game-search'), savedOnly: $('#saved-only'), coop: $('#coop')
};
const grid = $('.game-grid');
const status = $('#shortlist-status');
const games = [...grid.children].map(card => {
  const {game, min, max, time, kind, age, coop} = card.dataset;
  const labels = [...card.querySelector('.tag-row').children].map(t => t.textContent);
  return {
    id: game, min: Number(min), max: Number(max), time: Number(time), kind,
    age: Number(age), cooperative: coop === 'true', card, name: card.querySelector('h3').textContent,
    labels, stats: labels.join(' · '),
    play: card.querySelector('.play').textContent, fit: card.querySelector('.fit').textContent,
    caveat: card.querySelector('.caveat').textContent, source: card.querySelector('.source-link').href
  };
});
const ids = games.map(g => g.id);
const key = 'tabletonight-shortlist-v1';
const initial = readLocal(key, Array.isArray, []);
let saved = [...new Set(initial.filter(id => ids.includes(id)))];
const opener = $('#open-shortlist');
const dialog = $('#shortlist');
let shared = null;
let limit = 9;
let advice;

function filters() {
  const {players, time, age, kind, query, savedOnly, coop} = controls;
  return {
    players: Number(players.value), time: Number(time.value), age: Number(age.value),
    kind: kind.value, query: query.value, savedOnly: savedOnly.checked, coop: coop.checked, saved
  };
}

function update() {
  const current = filters();
  const results = games.filter(g => matches(g, current));
  const sort = $('#sort').value;
  if (sort === 'time') results.sort((a, b) => a.time - b.time);
  if (sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name, 'en', {numeric: true}));
  // Keep the current focus and open details intact when only a bookmark changes.
  const visible = results.slice(0, limit);
  for (const g of games) {
    g.card.hidden = !visible.includes(g);
    const button = g.card.querySelector('.save-game');
    const active = saved.includes(g.id);
    button.hidden = false;
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? 'Saved' : 'Save';
  }
  visible.forEach(({card}, i) => {
    if (grid.children[i] !== card) grid.insertBefore(card, grid.children[i]);
  });
  const count = results.length;
  $('#games-status').textContent = count + (count === 1 ? ' game' : ' games');
  $('#saved-count').textContent = '(' + saved.length + ')';
  opener.querySelector('span').textContent = saved.length;
  $('#games-empty').hidden = count > 0;
  $('.show-more').hidden = count <= limit;
  const extra = Math.min(9, Math.max(0, count - limit));
  $('#more').textContent = 'Show ' + extra + (extra === 1 ? ' more game' : ' more games');
  if (!count) {
    advice = suggestions(games, current);
    $('#empty-advice').textContent = advice
      ? 'Change one filter to see ' + advice.count + (advice.count === 1 ? ' game.' : ' games.')
      : 'Try a different combination. A player count or age limit may be too restrictive for this shelf.';
    $('#relax').textContent = advice?.label ?? 'Reset all filters';
  }
}

function filterChanged() {
  limit = 9;
  update();
}
function reset() {
  for (const field of Object.values(controls)) {
    if (field.type === 'checkbox') field.checked = false;
    else if (field.type === 'search') field.value = '';
    else field.selectedIndex = 0;
  }
  $('#sort').selectedIndex = 0;
  filterChanged();
}
function toggleSave(id) {
  saved = saved.includes(id) ? saved.filter(v => v !== id) : [...saved, id];
  persist();
}
function persist() {
  status.textContent = '';
  writeLocal(key, saved, status);
  update();
}

for (const control of [...Object.values(controls), $('#sort')]) control.addEventListener('input', filterChanged);
$('#reset-filters').addEventListener('click', reset);
$('#relax').addEventListener('click', () => {
  if (!advice) reset();
  else {
    const control = controls[advice.field];
    if (control.type === 'checkbox') control.checked = advice.value;
    else control.value = advice.value;
    filterChanged();
  }
  grid.querySelector('.game-entry:not([hidden]) .save-game')?.focus();
});
$('#more').addEventListener('click', () => {
  const first = limit;
  limit += 9;
  update();
  grid.children[first].querySelector('.save-game').focus();
});
grid.addEventListener('click', event => {
  const button = event.target.closest('.save-game');
  if (!button) return;
  const card = button.closest('article');
  const index = [...grid.children].indexOf(card);
  toggleSave(button.dataset.save);
  if (card.hidden) {
    const rest = grid.querySelectorAll('.game-entry:not([hidden]) .save-game');
    (rest[Math.min(index, rest.length - 1)] ?? $('#saved-only')).focus();
  }
});

function selected() {
  return (shared ?? saved).map(id => games.find(g => g.id === id));
}
function clearLink() {
  $('#manual').hidden = true;
  $('#list-status').textContent = '';
}

function renderList() {
  clearLink();
  const list = selected();
  $('#list-title').textContent = shared ? 'Shared shortlist' : 'My shortlist';
  $('#list-note').textContent = shared
    ? (list.length ? 'This is a snapshot. Save individual picks to keep them on this device.' : 'This link has no recognised games. Ask for a new link.')
    : list.length ? 'All your saved games, including those outside the current filters.' : 'Use Save on a game to compare it here and share your picks.';
  const panel = $('#compare');
  panel.replaceChildren();
  if (list.length) {
    const table = document.createElement('table');
    table.innerHTML = '<thead><tr><th>Game</th><th>Players</th><th>Play time</th><th>Age</th><th>What to expect</th><th>Shortlist</th></tr></thead>';
    const body = table.createTBody();
    list.forEach((game, index) => {
      const row = body.insertRow();
      const title = document.createElement('th');
      title.scope = 'row';
      row.append(title);
      const link = document.createElement('a');
      link.href = game.source;
      link.textContent = game.name + '\u00a0↗';
      title.append(link);
      const style = game.card.querySelector('.genre').cloneNode(true);
      title.append(style);
      for (const [i, value] of ['players', 'duration', 'age'].entries()) {
        const cell = row.insertCell();
        cell.className = value;
        cell.textContent = game.labels[i];
      }
      const fit = row.insertCell();
      fit.className = 'reasons';
      fit.textContent = game.play;
      const note = document.createElement('p');
      note.textContent = game.caveat;
      fit.append(note);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'plain';
      button.textContent = saved.includes(game.id) ? 'Remove' : 'Save';
      button.setAttribute('aria-label', button.textContent + ' ' + game.name);
      button.addEventListener('click', () => {
        toggleSave(game.id);
        renderList();
        const buttons = panel.querySelectorAll('button');
        (buttons[Math.min(index, buttons.length - 1)] ?? $('#close')).focus();
      });
      row.insertCell().append(button);
    });
    panel.append(table);
  }
  $('#list-status').textContent = status.textContent;
  $('#clear-shortlist').hidden = !!shared || !list.length;
  $('#export-shortlist').disabled = $('#copy').disabled = !list.length;
  $('#clear-shortlist').textContent = 'Clear saved';
}
function showList(snapshot) {
  shared = snapshot;
  renderList();
  dialog.showModal();
  $('.dialog-body').scrollTop = 0;
}
opener.addEventListener('click', () => showList(null));
$('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (shared && location.hash.startsWith('#shortlist=')) {
    history.replaceState(null, '', location.pathname + location.search);
    opener.focus();
  }
  shared = null;
});
$('#clear-shortlist').addEventListener('click', event => {
  if (event.target.textContent === 'Clear saved') {
    event.target.textContent = 'Confirm clear';
    return;
  }
  saved = [];
  persist();
  renderList();
  $('#close').focus();
});
$('#export-shortlist').addEventListener('click', () => {
  clearLink();
  download('tabletonight-shortlist.txt', exportText(selected()));
  $('#list-status').textContent = 'Download requested.';
});
$('#copy').addEventListener('click', async () => {
  const url = new URL(location.href);
  url.search = '';
  url.hash = 'shortlist=' + selected().map(g => g.id).join(',');
  clearLink();
  try {
    await navigator.clipboard.writeText(url.href);
    $('#list-status').textContent = 'Share link copied. Only these games are included.';
  } catch {
    $('#manual').hidden = false;
    const input = $('#manual input');
    input.value = url.href;
    input.select();
  }
});
function loadSnapshot() {
  const snapshot = sharedIds(location.hash, ids);
  if (snapshot) showList(snapshot);
}
window.addEventListener('hashchange', loadSnapshot);
window.addEventListener('pageshow', event => { if (event.persisted) update(); });
opener.hidden = $('.filter-panel').hidden = $('.sort-label').hidden = false;
update();
loadSnapshot();
