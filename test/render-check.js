// Renders every UMN component and page template with its starting values and
// checks the output. Run: node test/render-check.js [file of allowed dp- classes]
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'src');
['tokens.js', 'parts.js', 'components.js'].forEach((f) => {
  (0, eval)(fs.readFileSync(path.join(src, f), 'utf8'));
});
const BK = globalThis.BK;
const ctx = { origin: 'https://canvas.umn.edu', courseId: '611281' };
// Every dp- class found in the live pages, discussions and assignments of
// course 611281 on Dec 22 2026, plus the two column classes its discussions use.
const allowed = new Set(('dp-accordion-default dp-back-card dp-card dp-col-2-eq dp-col-2-split-9-3 dp-column-container ' +
  'dp-ext-ignore dp-flip-card dp-flip-card-fast dp-flip-card-inner dp-flip-card-show-both dp-front-card dp-has-icon ' +
  'dp-header dp-heading dp-heading-ignore dp-icon dp-icon-content dp-ignore-theme dp-panel-content dp-panel-group ' +
  'dp-panel-heading dp-panels-wrapper dp-qc dp-qc-answer dp-qc-answer-type dp-qc-answers dp-qc-content dp-qc-correct ' +
  'dp-qc-question dp-qc-response dp-qc-si dp-tabs dp-wrapper').split(' '));
let failed = 0;
function check(name, html) {
  const problems = [];
  ['undefined', 'NaN', '[object'].forEach((bad) => { if (html.indexOf(bad) !== -1) problems.push('contains ' + bad); });
  (html.match(/class="[^"]*"/g) || []).forEach((c) => {
    c.slice(7, -1).split(/\s+/).forEach((k) => { if (k.indexOf('dp-') === 0 && !allowed.has(k)) problems.push('unknown class ' + k); });
  });
  if (!/^<[a-z0-9]+ [^>]*>/.test(html)) problems.push('does not start with a tag');
  if (problems.length) { failed++; console.log('FAIL ' + name + ': ' + problems.join('; ')); }
}
Object.keys(BK.components).forEach((id) => {
  const html = BK.render(id, null, ctx);
  check(id, html);
  if (html.indexOf('data-bk="' + id + '"') === -1 || html.indexOf('data-bk-v="') === -1) { failed++; console.log('FAIL ' + id + ': no data-bk markers'); }
  if (!BK.config.tiles[id]) { failed++; console.log('FAIL ' + id + ': no tile'); }
  if (BK.config.groupOrder.indexOf(BK.components[id].group) === -1) { failed++; console.log('FAIL ' + id + ': group not in order'); }
});
Object.keys(BK.templates).forEach((id) => {
  check('template ' + id, BK.renderTemplate(id, null, ctx));
  if (!BK.config.tiles[id]) { failed++; console.log('FAIL template ' + id + ': no tile'); }
});
console.log(Object.keys(BK.components).length + ' components, ' + Object.keys(BK.templates).length + ' templates, ' + failed + ' failures');
if (process.argv[2]) {
  const out = {};
  Object.keys(BK.components).forEach((id) => { out[id] = BK.render(id, null, ctx); });
  Object.keys(BK.templates).forEach((id) => { out['template:' + id] = BK.renderTemplate(id, null, ctx); });
  fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
}
process.exit(failed ? 1 : 0);
