'use strict';
function stepper(c, mini) {
  const { done, cur, stop } = stageState(c);
  const items = STAGES.map((n, i) => {
    const cls = i === stop ? 'stop' : done[i] ? 'done' : i === cur ? 'cur' : '';
    const glyph = i === stop ? '!' : done[i] ? '✓' : i + 1;
    return `<li class="${cls}"><i>${glyph}</i><span>${n}</span></li>`;
  }).join('');
  const at = stop > -1 ? stop : cur;
  const label = at === -1 ? 'Complete' : `Stage ${at + 1} of ${STAGES.length}: ${STAGES[at]}`;
  return `<ol class="track${mini ? ' mini' : ''}" aria-label="${label}">${items}</ol>`;
}
