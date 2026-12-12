import { games, styles, checked } from './catalogue.mjs';
import { nights } from './nights.mjs';
import { xml } from '../src/assets/utils.mjs';

const header = `<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="wrap header-inner">
  <a class="brand" href="/"><img src="/assets/icon.svg" width="36" height="36" alt="">TableTonight</a>
  <nav aria-label="Main navigation" class="nav"><a href="/#games">Find a game</a><a href="/#notes">Guides</a>
  <button type="button" id="open-shortlist" hidden aria-haspopup="dialog">Shortlist <span>0</span></button></nav>
</div></header>`;
const footer = `<footer class="site-footer"><div class="wrap footer-inner"><div><a class="brand" href="/">TableTonight</a>
  <p>Game facts checked against publishers on ${checked}.</p></div><nav class="footer-links" aria-label="Site information">
  <a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/disclosure/">Disclosure</a></nav></div></footer>`;

function gameCard(g, decision) {
  return `<article class="game-entry ${g.kind}" data-game="${g.id}" data-min="${g.min}" data-max="${g.max}" data-time="${g.time}" data-kind="${g.kind}" data-age="${g.age}" data-coop="${g.cooperative}">
  <div class="game-top">
    <span class="genre">${xml(styles[g.kind])}${g.cooperative ? ' · Co-op' : ''}</span>
    ${decision ? '' : `<button type="button" class="save-game" data-save="${g.id}" aria-pressed="false" aria-label="Save ${xml(g.name)}" hidden>Save</button>`}
  </div>
  <div class="game-entry-body">
    <h3>${xml(g.name)}</h3>
    <div class="tag-row"><span>${g.players} ${g.players === '1' ? 'player' : 'players'}</span><span>${g.duration}</span><span>Ages ${g.age}+</span></div>
    ${g.id === 'rolling-america' ? '<p class="edition-note">Unavailable from publisher · For existing owners</p>' : ''}
    <p class="play">${xml(g.play)}</p>
    ${decision ? `<h4>${xml(decision[1])}</h4><p>${xml(decision[2])}</p>` : ''}
    <details><summary>Is it right for us?</summary>
      <p class="fit">${xml(g.fit)}</p>
      <p class="caveat"><strong>Plan ahead.</strong> ${xml(g.caveat)}</p>
    </details>
    <a class="source-link" href="${xml(g.source)}" rel="noopener">Publisher · ${xml(g.publisher)} ↗</a>
  </div></article>`;
}

function nightLink(n) {
  return `<a class="card card-link" href="/nights/${n.slug}/"><p class="kicker">${xml(n.label)}</p><h3>${xml(n.question)}</h3><span>${n.players} ${n.players === 1 ? 'player' : 'players'} · Up to ${n.time} min →</span></a>`;
}
export function layout(html) {
  return html.replace('__HEADER__', header).replace('__FOOTER__', footer);
}

export function finder(page) {
  const options = values => values.map(([value, label]) => `<option value="${value}">${xml(label)}</option>`).join('');
  return page.replace('__PLAYERS__', options(Array.from({length:12}, (_, i) => [i + 1, i === 0 ? '1 player' : (i + 1) + ' players'])))
    .replace('__AGES__', options(Array.from({length:10}, (_, i) => [i + 5, i === 9 ? '14+ years' : (i + 5) + ' years'])))
    .replace('__STYLES__', options(Object.entries(styles)))
    .replace('__COUNT__', games.length)
    .replace('__CARDS__', games.map(g => gameCard(g)).join('\n'))
    .replace('__NIGHTS__', nights.map(nightLink).join('\n'));
}

export function guide(n) {
  const cards = n.picks.map(pick => gameCard(games.find(g => g.id === pick[0]), pick)).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${xml(n.title)} — TableTonight</title><meta name="description" content="${xml(n.intro)}">__SEO__
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css">
<script type="module" src="/assets/guide.mjs"></script></head>
<body>__HEADER__
<main id="main" class="wrap">
  <section class="guide">
    <a class="back" href="/#notes">← Game-night guides</a>
    <h1>${xml(n.title)}</h1><h2>${xml(n.question)}</h2>
    <p class="lead">${xml(n.intro)}</p>
    <div class="actions"><a id="open-picks" class="button" data-picks="${n.picks.map(p=>p[0]).join(',')}" href="/#games" hidden>Compare &amp; share these picks</a>
    <a href="/#games" class="button secondary">Browse all games</a></div>
    <div class="game-grid">${cards}</div>
    <div class="note"><h3>A change of plan</h3><p>${xml(n.backup)}</p></div>
    <p class="small">Times cover play. <a href="/guides/make-time-for-the-teach/">Allow for teaching and setup</a> when planning your night.</p>
    <template data-ad-slot="article-end"></template><template data-recommendations></template>
  </section>
  <section class="section"><h2>More game nights</h2><div class="grid night-list">${nights.filter(m => m !== n).map(nightLink).join('')}</div></section>
</main>__FOOTER__</body></html>`;
}
