// ==UserScript==
// @name         UMN Course Components
// @namespace    umn-course-components
// @version      0.2.0
// @description  Side panel that inserts the AI Foundations course components, built on DesignPLUS, into the Canvas editor.
// @match        https://canvas.umn.edu/*
// @grant        unsafeWindow
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/blakeCS/umn-canvas-components/main/dist/umn-components.user.js
// @downloadURL  https://raw.githubusercontent.com/blakeCS/umn-canvas-components/main/dist/umn-components.user.js
// @noframes
// ==/UserScript==

/*
 * UMN Course Components: version, colors and panel settings.
 *
 * The colors are the ones the course "AI Foundations for PK-12 Educators"
 * (canvas.umn.edu, course 611281) uses in its pages. Each color has one
 * meaning in that course; the comments name it.
 *
 * BK.config holds the values that the shared panel code (src/panel.js,
 * src/edit.js) reads in place of the defaults of the Blake panel it came from.
 */
(function (root) {
  const BK = (root.BK = root.BK || {});

  BK.version = '0.2.0';

  BK.umn = {
    maroon: '#7a0019',        // course frame and actions: header band, buttons, current step, heading icons
    maroonDark: '#5b0013',
    maroonLight: '#900021',
    gold: '#ffde7a',          // workbook marker; header pill text
    goldIcon: '#ffcc33',      // icons on the maroon header band
    goldBar: '#ffb71e',       // workbook card left bar
    goldGround: '#fffcf0',    // workbook card background
    objective: '#946500',     // objective numbers and the objective icon
    teal: '#1e9d8b',          // insight: NOTICE, CONCEPT, Compare your thinking (border and icon only)
    tealText: '#176f64',
    blue: '#00759a',          // the participant's own earlier work: LOOK BACK, flip cards; text links
    blueText: '#006485',
    purple: '#4d3f75',        // text sent to or returned by AI: PROMPT, RESPONSE
    olive: '#6b7300',         // finished: completed steps, Module Complete
    oliveText: '#5c6803',
    oliveGround: '#e4e7a8',
    oliveBar: '#a1b505',
    border: '#d5d6d2',        // neutral borders, drop-downs, ALTERNATIVE
    band: '#f9f7f6',          // neutral heading bands
    text: '#333333',
    muted: '#5a5a5a',
  };

  // The four callout roles. In each, the color, the icon and the label word
  // always appear together.
  BK.umn.callouts = {
    notice: { border: '#1e9d8b', tint: '#eaf7f5', label: '#176f64', icon: 'fa-eye', word: 'NOTICE' },
    'look-back': { border: '#00759a', tint: '#edf7fa', label: '#006485', icon: 'fa-link', word: 'LOOK BACK' },
    warning: { border: '#c6093d', tint: '#fdf3f4', label: '#900021', icon: 'fa-lock', word: 'WARNING' },
    alternative: { border: '#d5d6d2', tint: '#ffffff', label: '#5a5a5a', icon: 'fa-life-ring', word: 'ALTERNATIVE' },
  };

  // The shared files read these only inside Blake-specific helpers. They are
  // defined so those files load without errors.
  BK.themes = {};
  BK.fonts = { serif: 'inherit', sans: 'inherit' };
  BK.text = { heading: '#333333', body: '#333333', muted: '#5a5a5a', cell: '#333333', onAccent: '#ffffff' };

  const M = BK.umn.maroon;
  const GREY = '#6b7280';
  BK.config = {
    title: 'UMN Course Components',
    logName: 'UMN Course Components',
    color: M,
    // Saved panel settings use their own names, so the UMN and Blake test
    // pages on one computer do not read each other's settings.
    storagePrefix: 'bk-umn-',
    groupOrder: ['Page frame', 'Callouts', 'Cards', 'Drop-downs and tabs', 'Sets and media', 'Overview and reflection', 'Layout'],
    // A form field whose text shares its element with fixed words (the
    // NOTICE label before a callout's text) is read with those words removed.
    fixedText: true,
    // Symbol and color of each tile in the component list.
    tiles: {
      overview: ['0', M], landing: ['1', M], step: ['▸', M], discussion: ['3', M], synthesis: ['4', M],
      shareout: ['5', M], reflection: ['7', M],
      header: ['▭', M], tracker: ['①', M], 'section-heading': ['H', GREY], 'sub-heading': ['h', GREY],
      'discussion-heading': ['H', M], 'intro-row': ['▣', GREY], 'discussion-intro': ['▣', GREY],
      notice: ['◉', BK.umn.teal], 'look-back': ['↩', BK.umn.blue], warning: ['!', '#c6093d'], alternative: ['○', GREY],
      'workbook-card': ['✎', BK.umn.objective], concept: ['✦', BK.umn.teal], 'case-study': ['▤', M],
      'key-idea': ['★', '#333333'], prompt: ['❝', BK.umn.purple], exchange: ['⇄', BK.umn.purple],
      compare: ['▾', BK.umn.teal], dropdown: ['▾', GREY], 'explore-further': ['▾', M],
      'step-tabs': ['1·2', M], 'choose-tabs': ['▭▭', GREY],
      'option-cards': ['▥', M], 'flip-cards': ['⟲', BK.umn.blue], 'video-row': ['▶', BK.umn.teal],
      'notice-wonder': ['◉?', BK.umn.teal], 'quick-check': ['⚡', M], button: ['⬭', M], table: ['▦', GREY],
      objectives: ['◎', BK.umn.objective], 'workbook-overview': ['✎', BK.umn.objective], focus: ['◎', BK.umn.objective],
      'module-preview': ['→', GREY], 'module-complete': ['✓', BK.umn.olive],
      columns: ['▯▯', GREY],
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
/*
 * UMN Course Components: shared parts.
 * Copied from the Blake Canvas Components project (version 0.14.1); see README.md.
 * Each function returns an HTML string that uses inline CSS only, because
 * Canvas removes <style> and <script> tags from saved content.
 */
(function (root) {
  const BK = root.BK;
  const F = BK.fonts;
  const C = BK.text;

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Escapes text and turns line breaks into <br>.
  function lines(value) {
    return esc(value).replace(/\r?\n/g, '<br>');
  }

  // Allows http, https and mailto links plus site-relative paths. Any other
  // scheme (for example javascript:) becomes "#". A bare domain gets https://.
  function safeUrl(url) {
    const u = String(url == null ? '' : url).trim();
    if (!u) return '#';
    if (/^(https?:|mailto:)/i.test(u)) return esc(u);
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '#';
    if (u[0] === '/' || u[0] === '#') return esc(u);
    return esc('https://' + u);
  }

  // Replaces {course} with the address of the course the teacher is editing.
  function resolveUrl(url, ctx) {
    const base = ctx && ctx.courseId ? ctx.origin + '/courses/' + ctx.courseId : '';
    return safeUrl(String(url == null ? '' : url).replace('{course}', base));
  }

  // The class and data attribute that identify a component in saved HTML.
  function mark(id) {
    return ' class="bk-' + id + '" data-bk="' + id + '"';
  }

  // Colored square holding a symbol. `inner` is trusted HTML.
  function iconBadge(inner, theme, opts) {
    const o = opts || {};
    const size = o.size || 26;
    const style =
      'display: inline-flex; align-items: center; justify-content: center; ' +
      'width: ' + size + 'px; height: ' + size + 'px; flex-shrink: 0; ' +
      (theme.hollow
        ? 'background-color: transparent; border: 2px solid ' + theme.accent + '; box-sizing: border-box; color: ' +
          theme.accent + '; '
        : 'background-color: ' + theme.accent + '; color: ' + C.onAccent + '; ') +
      'font-size: ' + (o.fontSize || 14) + 'px;' +
      (o.radius ? ' border-radius: ' + o.radius + 'px;' : '');
    if (o.href) {
      return '<a style="' + style + ' text-decoration: none;" href="' + o.href +
        '" title="' + esc(o.label) + '" aria-label="' + esc(o.label) + '">' + inner + '</a>';
    }
    return '<span style="' + style + '" aria-hidden="true">' + inner + '</span>';
  }

  // Icon square followed by a serif heading.
  function iconHeading(o) {
    return (
      '<div style="display: flex; align-items: center; gap: ' + (o.gap || 10) +
      'px; margin-bottom: ' + (o.marginBottom == null ? 10 : o.marginBottom) + 'px;">' +
      o.badge +
      '<' + o.tag + ' style="margin: 0; font-family: ' + F.serif + '; font-size: ' + o.size +
      'px; line-height: 1.2; color: ' + C.heading + ';">' + esc(o.text) + '</' + o.tag + '>' +
      '</div>'
    );
  }

  // variant: 'solid' or 'soft'. size: 'regular', 'large' or 'small'.
  function button(o) {
    const t = o.theme;
    const solid = o.variant !== 'soft';
    const color = t.hollow
      ? 'background-color: transparent; border: 1px solid ' + t.accent + '; color: ' + t.accent +
        '; text-decoration: none;'
      : 'background-color: ' + (solid ? t.accent : t.soft) + '; color: ' +
        (solid ? C.onAccent : t.link) + '; text-decoration: none;';
    let shape;
    if (o.size === 'large') {
      shape =
        'display: flex; align-items: center; justify-content: center; min-height: 48px; ' +
        'padding: 0 20px; font-size: 15px; border-radius: 10px; margin-top: auto;';
    } else if (o.size === 'small') {
      shape =
        'display: inline-block; padding: 8px 14px; font-size: 13px; line-height: 1.0; ' +
        'border-radius: 6px; text-align: center;';
    } else {
      shape =
        'display: block; padding: 10px 14px; font-size: 14px; line-height: 1.2; ' +
        'border-radius: 6px; text-align: center;';
    }
    return (
      '<a style="' + shape + ' ' + color + (o.style ? ' ' + o.style : '') + '" href="' +
      o.href + '">' + esc(o.text) + '</a>'
    );
  }

  // A row of equal columns that wraps on narrow screens. The row and its
  // columns have no border or background, so students see only the content.
  function columns(children, opts) {
    const o = opts || {};
    const min = o.minWidth || 220;
    const cols = children
      .map(function (child, i) {
        return (
          '<div class="bk-col" data-bk-slot="' + (i + 1) + '" style="flex: ' +
          (o.weights ? o.weights[i] + ' 1 0%' : '1 1 ' + min + 'px') + '; min-width: ' +
          Math.min(min, 240) + 'px; display: flex; flex-direction: column;">' + child + '</div>'
        );
      })
      .join('');
    return (
      '<div class="bk-columns" data-bk-container="columns" style="display: flex; flex-wrap: wrap; gap: ' +
      (o.gap || 12) + 'px; align-items: stretch;' +
      (o.marginBottom ? ' margin-bottom: ' + o.marginBottom + 'px;' : '') + '">' + cols + '</div>'
    );
  }

  BK.parts = {
    esc: esc,
    lines: lines,
    safeUrl: safeUrl,
    resolveUrl: resolveUrl,
    mark: mark,
    iconBadge: iconBadge,
    iconHeading: iconHeading,
    button: button,
    columns: columns,
  };
})(typeof window !== 'undefined' ? window : globalThis);
/*
 * UMN Course Components: component definitions and page templates.
 *
 * The markup of every component is copied from the live pages of
 * "AI Foundations for PK-12 Educators" (canvas.umn.edu, course 611281) and
 * from that course's own builders (Course Template/components.py).
 * Flip cards, drop-downs, tabs and Quick Checks use CidiLabs DesignPLUS
 * classes, so DesignPLUS supplies their behavior inside Canvas at UMN.
 * Every dp- class in this file appears in a live page of that course.
 *
 * Each definition has:
 *   id, name, group   how the component is listed
 *   fields            the form a teacher fills in
 *   render(v, ctx)    returns HTML built from the field values
 *   prepare(v)        optional: fills in a value before rendering
 *
 * Field types used here: text, textarea, url, choice, toggle, list.
 * In a url field, {course} stands for the address of the current course.
 * An icon field takes a Font Awesome 5 name such as fa-cogs. Canvas loads
 * Font Awesome 5, so a name that exists only in version 6 shows a blank box.
 */
(function (root) {
  const BK = root.BK;
  const P = BK.parts;
  const U = BK.umn;
  const esc = P.esc;
  const lines = P.lines;

  const components = {};
  function define(def) {
    components[def.id] = def;
  }

  /* ---------- Shared pieces ---------- */

  // The class and data attribute that identify a component in saved HTML.
  // `classes` are the DesignPLUS or Bootstrap classes the element also needs.
  function mark(id, classes) {
    return ' class="' + (classes ? classes + ' ' : '') + 'bk-' + id + '" data-bk="' + id + '"';
  }

  function iconName(name) {
    const n = String(name == null ? '' : name).trim().toLowerCase();
    return /^fa-[a-z0-9-]+$/.test(n) ? n : 'fa-star';
  }

  // A Font Awesome icon in the form DesignPLUS writes it. The hidden span
  // holds a space so the Canvas editor does not delete the empty <i>.
  function icon(name, style, dp) {
    return '<i class="' + (dp ? 'dp-icon ' : '') + 'fas ' + iconName(name) + '"' +
      (style ? ' style="' + style + '"' : '') +
      ' aria-hidden="true"><span class="dp-icon-content" style="display: none;">&nbsp;</span></i>';
  }

  function ph(text) {
    return '[Placeholder: ' + text + ']';
  }

  // Splits a long text into paragraphs at blank lines.
  function split(text) {
    const out = String(text == null ? '' : text).split(/\n\s*\n/).filter(function (p) { return p.trim(); });
    return out.length ? out : [''];
  }

  // Paragraphs with the course's spacing: 16px below in the page flow, 12px
  // inside a card or drop-down, 8px inside a callout, none after the last.
  const GAP = { flow: '0 0 16px', card: '0 0 12px', callout: '0 0 8px' };
  function paras(text, where, keepLastGap) {
    const list = split(text);
    return list.map(function (p, i) {
      const last = i === list.length - 1 && !keepLastGap;
      return '<p style="margin: ' + (last ? '0' : GAP[where || 'flow']) + ';">' + lines(p.trim()) + '</p>';
    }).join('\n');
  }

  function listHtml(tag, items, margin, gap) {
    return '<' + tag + ' style="margin: ' + margin + '; padding-left: 24px;">' +
      items.map(function (t, i) {
        return '<li style="padding: ' + (i === items.length - 1 ? '0' : '0 0 ' + (gap || '10px')) + ';">' + lines(t) + '</li>';
      }).join('') + '</' + tag + '>';
  }

  // The hidden markers that bracket each region of a page in this course.
  function sec(name, end) {
    return '<div class="phpally-ignore" style="display: none;" aria-hidden="true">==== ' +
      (end ? 'END' : 'BEGIN') + ' SECTION - ' + name + ' ====</div>';
  }

  // The section image. Each course holds its own copy of the eight section
  // images, so the form's address field names the file to show. Until one is
  // chosen, a dashed box names the image that belongs here.
  function sectionImage(v, ctx) {
    const own = String(v.imageUrl || '').trim();
    if (own) {
      return '<img role="presentation" src="' + P.resolveUrl(own, ctx) + '" alt="" loading="lazy">';
    }
    const name = (SECTION_OPTIONS.filter(function (o) { return o[0] === String(v.section); })[0] || ['', 'section'])[1];
    return '<span style="display: block; padding: 24px 10px; border: 1px dashed ' + U.border + '; color: ' + U.muted +
      '; font-size: 15px; text-align: center;">[Section image: ' + esc(name) + ']</span>';
  }

  const SECTION_OPTIONS = [
    ['0', '.0 Overview'], ['1', '.1 Explore'], ['2', '.2 Connect'], ['3', '.3 Discussion'],
    ['4', '.4 Synthesis'], ['5', '.5 Community Share-Out'], ['6', '.6 Self-Check'], ['7', '.7 Reflection'],
  ];
  const imageFields = [
    { key: 'section', label: 'Section (names the image placeholder)', type: 'choice', default: '1', options: SECTION_OPTIONS },
    { key: 'imageUrl', label: 'Section image address (blank shows a placeholder)', type: 'url', default: '' },
  ];
  function iconField(start, label) {
    return { key: 'icon', label: (label || 'Icon') + ' (Font Awesome 5 name)', type: 'text', default: start };
  }

  /* ---------- Page frame ---------- */

  define({
    id: 'header',
    name: 'Header band',
    group: 'Page frame',
    description: 'The maroon band at the top of every page: module label, time or step, title and an optional learning goal.',
    fields: [
      { key: 'chip', label: 'Module label', type: 'text', default: 'MODULE N.1 • EXPLORE' },
      { key: 'pillKind', label: 'Right-hand label shows', type: 'choice', default: 'minutes',
        options: [['minutes', 'A duration, with the stopwatch'], ['step', 'A step, such as STEP 2 OF 3']] },
      { key: 'pill', label: 'Right-hand label', type: 'text', default: '~N minutes' },
      { key: 'title', label: 'Page title', type: 'text', default: '[Page Title]' },
      { key: 'goal', label: 'Learning goal (blank hides it)', type: 'textarea', default: '' },
    ],
    render: function (v) {
      const right = (v.pillKind === 'step' ? '' : icon('fa-stopwatch', 'color: #ffcc33; margin-right: 5px;', true)) + esc(v.pill);
      const goal = String(v.goal || '').trim()
        ? '<div style="display: grid; grid-template-columns: 18px minmax(0px, 1fr); gap: 10px; align-items: start; ' +
          'margin-top: 15px; padding: 11px 14px; border-width: 1px; border-style: solid; ' +
          'border-color: rgba(255, 204, 51, 0.5); background: rgba(255, 255, 255, 0.1); border-radius: 11px; ' +
          'font-size: 13px; line-height: 1.5;">' + icon('fa-bullseye', 'color: #ffcc33; margin-top: 3px;', true) +
          '\n<p style="margin: 0; color: #ffffff;"><strong>Learning goal:</strong> ' + lines(v.goal) + '</p>\n</div>'
        : '';
      return (
        '<header' + mark('header') + ' style="background: #7a0019; background-image: linear-gradient(120deg,#5b0013 0%,#7a0019 58%,#900021 100%); ' +
        'color: #ffffff; padding: 24px 30px 22px;">\n' +
        '<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-bottom: 12px;">' +
        '<span class="phpally-ignore" style="font-size: 11px; color: #ffffff; background: rgba(255,255,255,.14); ' +
        'padding: 5px 11px; border-radius: 999px; margin: 3px 8px 3px 0;">' + esc(v.chip) + '</span>' +
        '<span class="phpally-ignore" style="font-size: 12px; color: #ffde7a; border-width: 1px; border-style: solid; ' +
        'border-color: rgba(255, 222, 122, 0.45); background: rgba(255, 255, 255, 0.09); padding: 5px 11px; ' +
        'border-radius: 999px; margin: 3px 0px;">' + right + '</span></div>\n' +
        '<h2 class="dp-heading" style="font-size: 27px; line-height: 1.2; margin: 0; color: #ffffff;">' + esc(v.title) + '</h2>\n' +
        goal + '</header>'
      );
    },
  });

  define({
    id: 'tracker',
    name: 'Step tracker',
    group: 'Page frame',
    description: 'The row of numbered steps under the header of a step page. Steps before the current one show a check.',
    fields: [
      { key: 'label', label: 'Name read by screen readers', type: 'text', default: 'Explore progress' },
      { key: 'current', label: 'Current step', type: 'choice', default: '1',
        options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']] },
      { key: 'steps', label: 'Steps', type: 'list', itemLabel: 'Step', min: 2, max: 6,
        itemFields: [
          { key: 'title', label: 'Step title', type: 'text' },
          { key: 'url', label: 'Address of the step page', type: 'url' },
        ],
        itemDefault: { title: '[Step Title]', url: '' },
        default: [{ title: '[Step 1 Title]', url: '' }, { title: '[Step 2 Title]', url: '' }, { title: '[Step 3 Title]', url: '' }] },
    ],
    // The form offers to copy the steps from the tracker on another page, so
    // the titles and addresses are typed once for a section. `body` holds the
    // other page's content. It reads a tracker this panel inserted and also
    // one built by hand in the same form: a <nav> holding a list of links.
    copyFrom: {
      label: 'Copy the steps from another page',
      read: function (body, ctx) {
        const navs = Array.prototype.slice.call(body.querySelectorAll('nav'));
        const nav = navs.filter(function (n) { return n.getAttribute('data-bk') === 'tracker'; })[0] ||
          navs.filter(function (n) { return n.querySelectorAll('ol > li > a').length >= 2; })[0];
        if (!nav) return null;
        const steps = Array.prototype.slice.call(nav.querySelectorAll('ol > li > a'), 0, 6).map(function (a) {
          // The link's text without the numbered or checked circle before it.
          const copy = a.cloneNode(true);
          if (copy.firstElementChild) copy.removeChild(copy.firstElementChild);
          return { title: copy.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), url: a.getAttribute('href') || '' };
        });
        if (steps.length < 2) return null;
        const slug = function (address) {
          const m = /\/pages\/([^/?#]+)/.exec(String(address || ''));
          return m ? decodeURIComponent(m[1]).toLowerCase() : '';
        };
        const here = slug(ctx && ctx.path);
        let current = 0;
        steps.forEach(function (s, i) { if (here && slug(s.url) === here) current = i + 1; });
        const values = { steps: steps };
        if (nav.getAttribute('aria-label')) values.label = nav.getAttribute('aria-label');
        if (current) values.current = String(current);
        return {
          values: values,
          message: 'Copied ' + steps.length + ' steps. ' + (current
            ? 'Current step set to ' + current + ', the step that links to this page.'
            : 'No step links to the page you are editing, so choose the current step.'),
        };
      },
    },
    render: function (v, ctx) {
      const current = Number(v.current) || 1;
      const dotBase = 'display: inline-flex; align-items: center; justify-content: center; flex: 0 0 28px; ' +
        'width: 28px; height: 28px; border-radius: 50%; ';
      const items = v.steps.map(function (s, i) {
        const n = i + 1;
        let a;
        let dot;
        if (n < current) {
          a = 'display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: #6b7300; padding: 7px 4px;';
          dot = '<span class="phpally-ignore" style="' + dotBase + 'font-size: 15px; background: #e4e7a8; color: #5c6803;">' +
            icon('fa-check', 'color: inherit; margin-right: 0px;') + '</span>';
        } else if (n === current) {
          a = 'display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: #7a0019; background: #ffffff; ' +
            'border-radius: 999px; padding: 6px 12px 6px 6px; border: 1px solid #7a0019;';
          dot = '<span class="phpally-ignore" style="' + dotBase + 'background: #7a0019; color: #ffffff;">' + n + '</span>';
        } else {
          a = 'display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: #5a5a5a; padding: 7px 4px;';
          dot = '<span class="phpally-ignore" style="' + dotBase + 'background: #d5d6d2; color: #555555;">' + n + '</span>';
        }
        return '<li style="margin: 0; padding: 0;"><a style="' + a + '" href="' + P.resolveUrl(s.url, ctx) + '">' +
          dot + ' ' + esc(s.title) + '</a></li>';
      });
      return (
        '<nav' + mark('tracker') + ' style="background: #f9f7f6; border-bottom: 1px solid #d5d6d2; padding: 13px 24px; ' +
        'font-size: 15px;" aria-label="' + esc(v.label) + '">\n' +
        '<ol style="display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 14px; ' +
        'list-style: none; margin: 0; padding: 0;">\n' + items.join('\n') + '\n</ol>\n</nav>'
      );
    },
  });

  define({
    id: 'section-heading',
    name: 'Section heading',
    group: 'Page frame',
    description: 'A 24px heading for a section of a page or assignment.',
    fields: [
      { key: 'text', label: 'Heading', type: 'text', default: '[Section Heading]' },
      { key: 'first', label: 'First thing on the page (no space above)', type: 'toggle', default: false },
    ],
    render: function (v) {
      return '<h2' + mark('section-heading') + ' style="font-size: 24px; line-height: 1.25; margin: ' +
        (v.first ? '0px 0 14px' : '25px 0 14px') + '; color: #333333;">' + esc(v.text) + '</h2>';
    },
  });

  define({
    id: 'sub-heading',
    name: 'Sub-heading',
    group: 'Page frame',
    description: 'An 18px heading inside a section.',
    fields: [{ key: 'text', label: 'Heading', type: 'text', default: '[Sub-Heading]' }],
    render: function (v) {
      return '<h3' + mark('sub-heading') + ' style="font-size: 18px; line-height: 1.4; color: #333333; margin: 22px 0 10px;">' +
        esc(v.text) + '</h3>';
    },
  });

  define({
    id: 'discussion-heading',
    name: 'Discussion heading',
    group: 'Page frame',
    description: 'A 20px maroon heading with an icon. Discussions use it in place of the section heading.',
    fields: [
      { key: 'text', label: 'Heading', type: 'text', default: 'What to Post' },
      iconField('fa-comment'),
    ],
    render: function (v) {
      return '<h2' + mark('discussion-heading') + ' style="font-size: 20px; line-height: 1.3; color: #7a0019; margin: 25px 0 14px;">' +
        icon(v.icon, 'color: #7a0019; margin-right: 7px;') + esc(v.text) + '</h2>';
    },
  });

  define({
    id: 'intro-row',
    name: 'Opening text and image',
    group: 'Page frame',
    description: 'The opening of a page: text at 9 columns beside the section image at 3. Used on N.0, N.1, N.2, N.4 and N.7.',
    fields: [
      { key: 'heading', label: 'Heading above the text (blank hides it)', type: 'text', default: '' },
      { key: 'text', label: 'Text (blank line between paragraphs)', type: 'textarea',
        default: ph('how this section connects to what participants did before it') + '\n\n' +
          ph('what participants will do, and the question the steps share') },
      { key: 'hidden', label: 'Heading for screen readers only (blank for none)', type: 'text', default: '' },
    ].concat(imageFields),
    render: function (v, ctx) {
      const heading = String(v.heading || '').trim()
        ? '<h2 style="font-size: 24px; line-height: 1.25; margin: 0px 0 14px; color: #333333;">' + esc(v.heading) + '</h2>\n'
        : '';
      let inner = heading + paras(v.text, 'flow');
      if (String(v.hidden || '').trim()) {
        inner = '<section aria-labelledby="ov-framing-heading">\n<h2 id="ov-framing-heading" class="phpally-ignore" ' +
          'style="position: absolute; width: 1px; height: 1px; overflow: hidden; margin: 0 0 14px;">' + esc(v.hidden) +
          '</h2>\n' + inner + '\n</section>';
      }
      return '<div' + mark('intro-row', 'row') + '>\n<div class="col-12 col-md-9">\n' + inner +
        '\n</div>\n<div class="col-12 col-md-3">' + sectionImage(v, ctx) + '</div>\n</div>';
    },
  });

  define({
    id: 'discussion-intro',
    name: 'Discussion opening',
    group: 'Page frame',
    description: 'The opening of a discussion: text beside the section image, in the DesignPLUS 9 and 3 column container.',
    fields: [
      { key: 'text', label: 'Text (blank line between paragraphs)', type: 'textarea',
        default: ph('what participants have done in Explore and Connect that this discussion draws on') + '\n\n' +
          ph('what the discussion is for: what participants will compare or work through together') },
      { key: 'section', label: 'Section (names the image placeholder)', type: 'choice', default: '3', options: SECTION_OPTIONS },
      imageFields[1],
    ],
    render: function (v, ctx) {
      return '<div' + mark('discussion-intro', 'dp-column-container container-fluid dp-col-2-split-9-3') +
        ' style="margin: 0 0 24px;">\n<div class="row dp-col-2-split-9-3">\n<div class="col-lg-9 col-md-9 col-12">\n' +
        paras(v.text, 'flow') + '\n</div>\n<div class="col-lg-3 col-md-3 col-12">\n<p style="margin: 0;">' +
        sectionImage(v, ctx) + '</p>\n</div>\n</div>\n</div>';
    },
  });

  /* ---------- Callouts ---------- */

  const CALLOUT_INFO = {
    notice: ['Notice', 'Points the participant toward something to look for while they work.',
      ph('what to look for while working, which leads toward an insight')],
    'look-back': ['Look back', 'Hands the participant something they made earlier, to use now. Name the source in the text.',
      'From your work in N.N: ' + ph('the thing the participant made, and what to do with it now')],
    warning: ['Warning', 'Tells the participant not to do something. Never on a page that has a Key idea.',
      ph('what not to do, and why')],
    alternative: ['Alternative', 'Another route for a participant who is stuck. Nothing in it is required.',
      ph('another route for a participant who is stuck')],
  };
  Object.keys(CALLOUT_INFO).forEach(function (role) {
    const c = U.callouts[role];
    define({
      id: role,
      name: CALLOUT_INFO[role][0],
      group: 'Callouts',
      description: CALLOUT_INFO[role][1],
      fields: [{ key: 'text', label: 'Text', type: 'textarea', default: CALLOUT_INFO[role][2] }],
      render: function (v) {
        return '<div' + mark(role) + ' style="background: ' + c.tint + '; border-left: 4px solid ' + c.border +
          '; border-radius: 4px 10px 10px 4px; padding: 11px 14px; font-size: 13px; line-height: 1.55; color: #333333; ' +
          'margin: 0 0 16px;"><span style="font-size: 10pt;"><strong style="display: block; margin-bottom: 2px; color: ' +
          c.label + ';">' + icon(c.icon, 'margin-right: 5px;') + c.word + '</strong>' + lines(v.text) + '</span></div>';
      },
    });
  });

  /* ---------- Drop-downs (DesignPLUS accordion) ---------- */

  // DesignPLUS removes any style on dp-panel-group when it rebuilds the
  // accordion for a reader, so the heading and the content carry the styles.
  function dropdown(attrs, title, inner, ic, icColor, optional, margin) {
    return '<div' + attrs + ' style="margin: ' + (margin || '0 0 24px') + ';">\n' +
      '<div class="dp-panel-group" style="border-radius: 12px; overflow: hidden; border: 1px solid #d5d6d2;">\n' +
      '<h3 class="dp-panel-heading" style="display: flex; align-items: center; gap: 10px; margin: 0px; padding: 13px 15px; ' +
      'background: #f9f7f6; color: #333333; font-size: 17px; line-height: 1.4; border: 0px none currentcolor;">' +
      icon(ic, 'color: ' + icColor + ';') + title +
      (optional ? ' <span style="color: #666666;">(Optional)</span>' : '') + '</h3>\n' +
      '<div class="dp-panel-content" style="background: #ffffff; padding: 16px 18px 18px; border-top: 1px solid #d5d6d2;">\n' +
      inner + '\n</div>\n</div>\n</div>';
  }
  const ACCORDION = 'dp-panels-wrapper dp-accordion-default';

  define({
    id: 'compare',
    name: 'Compare your thinking',
    group: 'Drop-downs and tabs',
    description: 'A reveal the participant opens after recording their own answer. DesignPLUS accordion.',
    fields: [
      { key: 'title', label: 'Heading participants click', type: 'text', default: 'Compare your thinking' },
      { key: 'text', label: 'Hidden content (blank line between paragraphs)', type: 'textarea',
        default: ph('a reveal to open after recording an answer: other reasonable answers, or what the activity was showing') },
    ],
    render: function (v) {
      return dropdown(mark('compare', ACCORDION), esc(v.title), paras(v.text, 'card'), 'fa-lightbulb', '#1e9d8b');
    },
  });

  define({
    id: 'dropdown',
    name: 'Reference drop-down',
    group: 'Drop-downs and tabs',
    description: 'Reference material a participant may want and does not need. A required step never goes in a drop-down.',
    fields: [
      { key: 'title', label: 'Heading participants click', type: 'text', default: '[Reference Title]' },
      iconField('fa-landmark'),
      { key: 'text', label: 'Hidden content (blank line between paragraphs)', type: 'textarea',
        default: ph('reference material a participant may want') },
    ],
    render: function (v) {
      return dropdown(mark('dropdown', ACCORDION), esc(v.title), paras(v.text, 'card'), v.icon, '#7a0019');
    },
  });

  define({
    id: 'explore-further',
    name: 'Explore Further',
    group: 'Drop-downs and tabs',
    description: 'Optional resources. The heading names their topic: Explore Further: Topic (Optional).',
    fields: [
      { key: 'topic', label: 'Topic', type: 'text', default: '[Topic]' },
      { key: 'items', label: 'Resources', type: 'list', itemLabel: 'Resource', min: 1, max: 8,
        itemFields: [
          { key: 'label', label: 'Link text', type: 'text' },
          { key: 'url', label: 'Address', type: 'url' },
          { key: 'note', label: 'One sentence on what it offers', type: 'text' },
        ],
        itemDefault: { label: '[Resource name]', url: '', note: ph('one sentence on what it offers') },
        default: [{ label: '[Resource name]', url: '', note: ph('one sentence on what it offers') }] },
    ],
    render: function (v, ctx) {
      const items = v.items.map(function (r, i) {
        return '<li style="padding: ' + (i === v.items.length - 1 ? '0' : '0 0 8px') + ';"><a class="inline_disabled" href="' +
          P.resolveUrl(r.url, ctx) + '" target="_blank">' + esc(r.label) + '</a> ' + esc(r.note) + '</li>';
      }).join('');
      return dropdown(mark('explore-further', ACCORDION), 'Explore Further: ' + esc(v.topic),
        '<ul style="margin: 0; padding-left: 24px;">' + items + '</ul>', 'fa-search', '#7a0019', true);
    },
  });

  /* ---------- Cards ---------- */

  define({
    id: 'workbook-card',
    name: 'Workbook card',
    group: 'Cards',
    description: 'Anything the participant writes in the workbook. Gold means the workbook and is used nowhere else.',
    fields: [
      { key: 'title', label: 'Card title', type: 'text', default: '[Workbook Card Title]' },
      { key: 'badge', label: 'Workbook marker', type: 'text', default: 'Participant Workbook • Section N.N.N' },
      { key: 'lead', label: 'Text above the prompts (blank for none)', type: 'textarea',
        default: ph('the question or task participants write about') },
      { key: 'prompts', label: 'Numbered prompts', type: 'list', itemLabel: 'Prompt', min: 1, max: 8,
        itemFields: [{ key: 'text', label: 'Prompt', type: 'textarea' }],
        itemDefault: { text: ph('prompt') },
        default: [{ text: ph('prompt 1') }, { text: ph('prompt 2') }] },
      { key: 'compare', label: 'End with a Compare your thinking reveal', type: 'toggle', default: false },
      { key: 'compareText', label: 'Reveal content', type: 'textarea',
        default: ph('a reveal participants open after writing their own answer') },
    ],
    render: function (v) {
      const lead = String(v.lead || '').trim() ? paras(v.lead, 'card', true) + '\n' : '';
      const list = listHtml('ol', v.prompts.map(function (p) { return p.text; }), v.compare ? '0 0 16px' : '0');
      const reveal = v.compare
        ? '\n' + dropdown(' class="' + ACCORDION + '"', 'Compare your thinking', paras(v.compareText, 'card'),
          'fa-lightbulb', '#1e9d8b', false, '0')
        : '';
      return (
        '<section' + mark('workbook-card') + ' style="background: #fffcf0; border-width: 1px 1px 1px 4px; border-style: solid; ' +
        'border-color: #ffde7a #d5d6d2 #d5d6d2 #ffb71e; border-radius: 5px 14px 14px 5px; padding: 18px 20px; ' +
        'margin: 0 0 24px;" aria-label="' + esc(v.title) + '">\n' +
        '<div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px 12px; margin-bottom: 10px;">\n' +
        '<h3 style="flex: 1 1 260px; margin: 0; font-size: 18px; line-height: 1.4; color: #333333;">' + esc(v.title) + '</h3>\n' +
        '<span style="font-size: 15px; color: #5b0013; background: #ffde7a; padding: 4px 9px; border-radius: 999px;">' +
        icon('fa-book', 'color: #7a0019; margin-right: 4px;') +
        '<span style="font-size: 10pt;">' + esc(v.badge) + '</span></span></div>\n' +
        lead + list + reveal + '\n</section>'
      );
    },
  });

  define({
    id: 'concept',
    name: 'Concept card',
    group: 'Cards',
    description: 'New content after an activity has prepared the participant for it: a definition, a framework, a research finding.',
    fields: [
      { key: 'title', label: 'Concept title', type: 'text', default: '[Concept Title]' },
      iconField('fa-cogs'),
      { key: 'text', label: 'Text (blank line between paragraphs)', type: 'textarea',
        default: ph('the idea the activity prepared participants for') + '\n\n' + ph('how it connects to what they just did') },
    ],
    render: function (v) {
      return (
        '<section' + mark('concept') + ' style="background: #f3faf8; border-width: 4px 1px 1px; border-style: solid; ' +
        'border-color: #1e9d8b #cfe6e1 #cfe6e1; border-radius: 12px; padding: 18px; margin: 0 0 24px;" aria-label="' +
        esc(v.title) + '">\n' +
        '<div style="margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid rgba(0,0,0,0.08);">\n' +
        '<div class="d-flex align-items-center" style="gap: 8px;">' + icon(v.icon, 'color: #1e9d8b; font-size: 22px;') + '\n' +
        '<div><p style="margin: 0; font-size: 12px; color: #176f64;">CONCEPT</p>' +
        '<h2 style="margin: 0; font-size: 19px; line-height: 1.35; color: #333333;">' + esc(v.title) + '</h2></div>\n' +
        '</div>\n</div>\n' + paras(v.text, 'card') + '\n</section>'
      );
    },
  });

  define({
    id: 'case-study',
    name: 'Case study',
    group: 'Cards',
    description: 'A situation the participant works with. It holds what happened; the analysis stays outside it.',
    fields: [
      { key: 'eyebrow', label: 'Small label', type: 'text', default: 'CASE STUDY' },
      { key: 'title', label: 'Case title', type: 'text', default: '[Case Title]' },
      { key: 'text', label: 'Text (blank line between paragraphs)', type: 'textarea', default: ph('the situation, read in order') },
    ],
    render: function (v) {
      return (
        '<section' + mark('case-study') + ' style="background: #f9f7f6; border: 1px solid #d5d6d2; border-left: 4px solid #7a0019; ' +
        'border-radius: 4px 12px 12px 4px; padding: 20px 22px; margin: 0 0 24px;" aria-label="' + esc(v.title) + '">\n' +
        '<div style="display: flex; align-items: center; gap: 12px; margin: 0 0 14px;">' +
        icon('fa-folder-open', 'color: #7a0019; font-size: 24px;') +
        '<div><p style="margin: 0; font-size: 12px; color: #5a5a5a;">' + esc(v.eyebrow) + '</p>' +
        '<h2 style="font-size: 24px; line-height: 1.25; margin: 0; color: #333333;">' + esc(v.title) + '</h2></div></div>\n' +
        paras(v.text, 'card') + '\n</section>'
      );
    },
  });

  define({
    id: 'key-idea',
    name: 'Key idea',
    group: 'Cards',
    description: 'The claim the page turns on. One per page at most, and never on a page that has a Warning.',
    fields: [{ key: 'text', label: 'Text', type: 'textarea', default: ph('the one claim this page turns on') }],
    render: function (v) {
      return '<div' + mark('key-idea') + ' style="background: #333333; border-radius: 14px; padding: 18px 20px; color: #ffffff; ' +
        'font-size: 15px; line-height: 1.6; margin: 0 0 24px;">' +
        '<strong style="display: block; margin-bottom: 4px; font-size: 12px; color: #ffde7a;">KEY IDEA</strong>' +
        '<span style="color: #ffffff;">' + lines(v.text) + '</span></div>';
    },
  });

  const AI_BOX = 'padding: 11px 14px; font-size: 13px; line-height: 1.55; color: #333333;';
  function promptLabel() {
    return '<strong style="display: block; margin-bottom: 2px; color: #4d3f75;">' +
      icon('fa-comment-dots', 'margin-right: 5px;') + 'PROMPT</strong>';
  }

  define({
    id: 'prompt',
    name: 'Prompt',
    group: 'Cards',
    description: 'Text for the participant to copy into an AI tool. Square brackets mark the parts they replace.',
    fields: [{ key: 'text', label: 'Prompt text', type: 'textarea',
      default: ph('text to copy into an AI tool, with [square brackets] around the parts to change') }],
    render: function (v) {
      return '<div' + mark('prompt') + ' style="background: #f7f6fa; border: 1px solid #4d3f75; border-radius: 10px; ' + AI_BOX +
        ' margin: 0 0 16px;"><span style="font-size: 10pt;">' + promptLabel() + lines(v.text) + '</span></div>';
    },
  });

  define({
    id: 'exchange',
    name: 'Exchange',
    group: 'Cards',
    description: 'A prompt and the response it produced, joined into one block, so the participant can examine the output.',
    fields: [
      { key: 'prompt', label: 'Prompt sent', type: 'textarea', default: ph('the prompt sent') },
      { key: 'response', label: 'Response returned', type: 'textarea', default: ph('the response returned') },
    ],
    render: function (v) {
      return '<div' + mark('exchange') + ' style="margin: 0 0 24px;">' +
        '<div style="background: #f7f6fa; border: 1px solid #4d3f75; border-radius: 10px 10px 0 0; ' + AI_BOX + '">' +
        '<span style="font-size: 10pt;">' + promptLabel() + lines(v.prompt) + '</span></div>' +
        '<div style="background: #ffffff; border: 1px dashed #4d3f75; border-top: 0; border-radius: 0 0 10px 10px; ' + AI_BOX + '">' +
        '<span style="font-size: 10pt;"><strong style="display: block; margin-bottom: 2px; color: #4d3f75;">RESPONSE</strong>' +
        lines(v.response) + '</span></div></div>';
    },
  });

  /* ---------- Tabs (DesignPLUS) ---------- */

  define({
    id: 'step-tabs',
    name: 'Step tabs',
    group: 'Drop-downs and tabs',
    description: 'A numbered sequence of steps, one DesignPLUS tab per step. Each opens on STEP N OF M and the step title.',
    fields: [
      { key: 'steps', label: 'Steps', type: 'list', itemLabel: 'Step', min: 2, max: 6,
        itemFields: [
          { key: 'word', label: 'Tab label (one word)', type: 'text' },
          { key: 'title', label: 'Step title', type: 'text' },
          { key: 'text', label: 'Step content (blank line between paragraphs)', type: 'textarea' },
        ],
        itemDefault: { word: 'Word', title: '[Step Title]', text: ph('what participants do in this step') },
        default: [
          { word: 'Choose', title: '[Step Title]', text: ph('what to choose or decide first') },
          { word: 'Create', title: '[Step Title]', text: ph('what to make, and what it must include') },
          { word: 'Check', title: '[Step Title]', text: ph('how participants check and finish') },
        ] },
    ],
    render: function (v) {
      const m = v.steps.length;
      const out = v.steps.map(function (s, i) {
        const n = i + 1;
        return '<div class="dp-panel-group">\n<h3 class="dp-panel-heading">' + n + '. ' + esc(s.word) + '</h3>\n' +
          '<div class="dp-panel-content">\n' +
          '<section style="border-radius: 14px; overflow: hidden; margin: 0px 0px 20px; border: 1px solid #d5d6d2;" aria-label="' +
          esc(s.title) + '">\n' +
          '<div style="background: #f9f7f6; padding: 12px 17px; border-bottom: 1px solid #d5d6d2;">\n' +
          '<p class="phpally-ignore" style="font-size: 15px; color: #7a0019; margin: 0 0 4px;">STEP ' + n + ' OF ' + m + '</p>\n' +
          '<h3 style="font-size: 18px; line-height: 1.4; margin: 0; color: #333333;">' + esc(s.title) + '</h3>\n</div>\n' +
          '<div style="padding: 15px 17px;">\n' + paras(s.text, 'card') + '\n</div>\n</section>\n</div>\n</div>';
      });
      return '<div' + mark('step-tabs', 'dp-panels-wrapper dp-tabs') + ' style="margin: 0 0 24px;">\n' + out.join('\n') + '\n</div>';
    },
  });

  define({
    id: 'choose-tabs',
    name: 'Choose-one tabs',
    group: 'Drop-downs and tabs',
    description: 'A choice among a few options that each have their own directions. Tabs show the first option without a click.',
    fields: [
      { key: 'options', label: 'Options', type: 'list', itemLabel: 'Option', min: 2, max: 6,
        itemFields: [
          { key: 'name', label: 'Option name', type: 'text' },
          { key: 'icon', label: 'Icon (Font Awesome 5 name)', type: 'text' },
          { key: 'text', label: 'Directions (blank line between paragraphs)', type: 'textarea' },
        ],
        itemDefault: { name: '[Option]', icon: 'fa-star', text: ph('directions for this option') },
        default: [
          { name: '[Option]', icon: 'fa-star', text: ph('directions for this option') },
          { name: '[Option]', icon: 'fa-star', text: ph('directions for this option') },
        ] },
    ],
    render: function (v) {
      const out = v.options.map(function (o) {
        return '<div class="dp-panel-group" style="margin-bottom: 10px; border-radius: 12px; overflow: hidden; border: 1px solid #d5d6d2;">\n' +
          '<h3 class="dp-panel-heading" style="margin: 0px; padding: 13px 15px; background: #f9f7f6; color: #333333; font-size: 15px; ' +
          'border: 0px none currentcolor;">' + icon(o.icon, 'color: #7a0019; margin-right: 7px;') + esc(o.name) + '</h3>\n' +
          '<div class="dp-panel-content" style="padding: 16px 18px 18px; border-top: 1px solid #d5d6d2;">\n' +
          paras(o.text, 'card') + '\n</div>\n</div>';
      });
      return '<div' + mark('choose-tabs', 'dp-panels-wrapper dp-tabs') + ' style="margin: 0 0 24px;">\n' + out.join('\n') + '\n</div>';
    },
  });

  /* ---------- Sets and media ---------- */

  define({
    id: 'option-cards',
    name: 'Option cards',
    group: 'Sets and media',
    description: 'A choice among formats that need no directions of their own. Three across for three options, two across otherwise.',
    fields: [
      { key: 'cards', label: 'Options', type: 'list', itemLabel: 'Option', min: 2, max: 4,
        itemFields: [
          { key: 'title', label: 'Option title', type: 'text' },
          { key: 'icon', label: 'Icon (Font Awesome 5 name)', type: 'text' },
          { key: 'what', label: 'What it is', type: 'text' },
          { key: 'suits', label: 'Who it suits (grey line)', type: 'text' },
        ],
        itemDefault: { title: '[Option]', icon: 'fa-star', what: ph('what it is'), suits: ph('Suits ...') },
        default: [
          { title: '[Option]', icon: 'fa-star', what: ph('what it is'), suits: ph('Suits ...') },
          { title: '[Option]', icon: 'fa-star', what: ph('what it is'), suits: ph('Suits ...') },
          { title: '[Option]', icon: 'fa-star', what: ph('what it is'), suits: ph('Suits ...') },
        ] },
    ],
    render: function (v) {
      const col = v.cards.length === 3 ? 'col-12 col-md-4' : 'col-12 col-md-6';
      const out = v.cards.map(function (c) {
        return '<div class="' + col + '" style="margin-bottom: 14px;">\n' +
          '<div style="height: 100%; border-radius: 12px; background: #ffffff; padding: 15px 17px; border-width: 4px 1px 1px; ' +
          'border-style: solid; border-color: #7a0019 #d5d6d2 #d5d6d2;">\n' +
          '<h4 style="margin: 0 0 6px; font-size: 17px; line-height: 1.4; color: #333333;">' +
          icon(c.icon, 'color: #7a0019; margin-right: 6px;') + esc(c.title) + '</h4>\n' +
          '<p class="dp-heading-ignore" style="margin: 0 0 6px; font-size: 15px; line-height: 1.55;">' + esc(c.what) + '</p>\n' +
          '<p class="dp-heading-ignore" style="margin: 0; font-size: 15px; line-height: 1.55; color: #5a5a5a;">' + esc(c.suits) + '</p>\n' +
          '</div>\n</div>';
      });
      return '<div' + mark('option-cards', 'container-fluid px-0') + ' style="margin: 0 0 24px;">\n<div class="row">\n' +
        out.join('\n') + '\n</div>\n</div>';
    },
  });

  function flipCard(c, n) {
    const num = (n < 10 ? '0' : '') + n;
    return (
      '<div class="dp-flip-card dp-flip-card-fast dp-flip-card-show-both" style="width: 100%; height: 100%;" ' +
      'aria-label="' + esc(c.term) + ' flip card" data-front="' + esc(c.term) + '" data-back="Definition and evidence">\n' +
      '<div class="dp-flip-card-inner" style="height: 100%;">\n<div class="dp-front-card" style="height: 100%;">\n' +
      '<div class="dp-card card h-100 text-center" style="border-width: 4px 1px 1px; border-style: solid; border-color: #00759a #d5d6d2 #d5d6d2;">\n' +
      '<div class="card-body d-flex flex-column align-items-center justify-content-center">' +
      icon(c.icon, 'color: #00759a; font-size: 26px; margin-bottom: 10px;') + '\n' +
      '<p style="color: #00759a; margin: 0 0 5px;">Term ' + num + '</p>\n' +
      '<h3 class="dp-ignore-theme" style="font-size: 20px; line-height: 1.3; color: #333333; margin: 0;">' + esc(c.term) + '</h3>\n' +
      '</div>\n</div>\n</div>\n<div class="dp-back-card" style="height: 100%;">\n' +
      '<div class="dp-card card h-100" style="border: 1px solid #b8dce5;">\n<div class="card-body">\n' +
      '<h3 class="dp-ignore-theme" style="font-size: 20px; line-height: 1.3; color: #00759a; margin: 0 0 7px;">' + esc(c.term) + '</h3>\n' +
      '<p class="card-text" style="line-height: 1.55; color: #4f4f4f; margin: 0 0 12px;">' + esc(c.definition) + '</p>\n' +
      '<div style="padding: 10px 12px; background: #edf7fa; border-left: 4px solid #00759a; border-radius: 4px 8px 8px 4px;">' +
      '<strong style="display: block; color: #006485; margin-bottom: 3px;">' + esc(c.evidenceLabel) + '</strong> ' +
      '<span style="line-height: 1.5; font-style: italic; color: #555555;">' + esc(c.evidence) + '</span></div>\n' +
      '</div>\n</div>\n</div>\n</div>\n</div>'
    );
  }
  const FLIP_DEFAULT = { term: '[Term]', icon: 'fa-star', definition: ph('definition'),
    evidenceLabel: '[Evidence label]', evidence: ph('where the participant saw it in their own work') };

  define({
    id: 'flip-cards',
    name: 'Flip cards',
    group: 'Sets and media',
    description: 'Vocabulary only. DesignPLUS flip cards: the front names the term, the back gives the definition and an evidence box.',
    fields: [
      { key: 'cards', label: 'Cards', type: 'list', itemLabel: 'Card', min: 1, max: 6,
        itemFields: [
          { key: 'term', label: 'Term', type: 'text' },
          { key: 'icon', label: 'Icon (Font Awesome 5 name)', type: 'text' },
          { key: 'definition', label: 'Definition', type: 'textarea' },
          { key: 'evidenceLabel', label: 'Evidence box label', type: 'text' },
          { key: 'evidence', label: 'Evidence from the participant\'s own work', type: 'textarea' },
        ],
        itemDefault: FLIP_DEFAULT,
        default: [FLIP_DEFAULT, FLIP_DEFAULT] },
    ],
    render: function (v) {
      // Two cards to a row at 48% each, all one height.
      const slots = v.cards.map(function (c, i) {
        return '<div style="flex: 0 1 48%; min-width: 260px; display: flex;">' + flipCard(c, i + 1) + '</div>';
      });
      return '<div' + mark('flip-cards') + ' style="display: flex; flex-wrap: wrap; justify-content: center; align-items: stretch; ' +
        'gap: 16px; margin: 0 0 24px;">' + slots.join('') + '</div>';
    },
  });

  // Numbered questions with a line between them, as in the Notice panels.
  function panelList(items, rgb) {
    return '<ol style="margin: 0; padding-left: 24px; line-height: 1.6;">' + items.map(function (t, i) {
      const last = i === items.length - 1;
      return '<li style="' + (last ? 'padding: 2px 0 0;'
        : 'padding: 2px 0 12px; margin-bottom: 10px; border-bottom: 1px solid rgba(' + rgb + ',0.18);') + '">' + lines(t) + '</li>';
    }).join('') + '</ol>';
  }
  function panel(o) {
    return '<section style="background: ' + o.ground + '; border-radius: 14px; padding: 18px; height: 100%; border: 1px solid ' +
      o.color + ';" aria-label="' + esc(o.title) + '">\n' +
      '<div style="margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid rgba(0,0,0,0.08);">\n' +
      '<div class="d-flex align-items-center gap-2">' + icon(o.icon, 'color: ' + o.color + '; font-size: 18px;') + '\n' +
      '<h3 style="margin: 0; font-size: 19px; line-height: 1.35; color: #333333;">' + esc(o.title) + '</h3>\n</div>\n' +
      '<p style="margin: 6px 0 0; color: #555555;">' + esc(o.lead) + '</p>\n</div>\n' +
      panelList(o.items, o.rgb) + '\n</section>';
  }
  function questionList(key, label, start) {
    return { key: key, label: label, type: 'list', itemLabel: 'Question', min: 1, max: 5,
      itemFields: [{ key: 'text', label: 'Question', type: 'textarea' }],
      itemDefault: { text: ph('question') }, default: start };
  }
  function texts(list) {
    return list.map(function (x) { return x.text; });
  }

  define({
    id: 'video-row',
    name: 'Video row',
    group: 'Sets and media',
    description: 'A YouTube video with a green Notice panel of what to watch for beside it, 40 and 60, one height.',
    fields: [
      { key: 'lead', label: 'Line under the Notice heading', type: 'text', default: 'As you watch:' },
      questionList('lookFors', 'What to watch for', [{ text: ph('look-for 1') }, { text: ph('look-for 2') }]),
      { key: 'videoId', label: 'YouTube video ID (the part after v=)', type: 'text', default: 'VIDEO_ID' },
      { key: 'start', label: 'Start at second', type: 'text', default: '0' },
      { key: 'title', label: 'Video title for screen readers', type: 'text', default: '[Video title]' },
      { key: 'source', label: 'Source line: creator, title, length', type: 'text', default: '[Creator], “[Title]” · [length]' },
    ],
    render: function (v) {
      const id = String(v.videoId || '').replace(/[^A-Za-z0-9_-]/g, '');
      const start = parseInt(v.start, 10) || 0;
      return (
        '<div' + mark('video-row', 'container-fluid px-0') + ' style="margin: 0 0 24px;">\n' +
        '<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch;">\n' +
        '<div style="flex: 2 1 0; min-width: 220px;">\n' +
        panel({ ground: '#eefaf8', color: '#1e9d8b', icon: 'fa-eye', title: 'Notice', lead: v.lead, items: texts(v.lookFors), rgb: '23,120,105' }) +
        '\n</div>\n<div style="flex: 3 1 0; min-width: 280px;">\n' +
        '<section style="background: #f9f7f6; border-radius: 14px; padding: 18px; height: 100%; border: 1px solid #d5d6d2;" aria-label="Video">\n' +
        '<div style="margin: 0 0 10px;">\n' +
        '<div style="position: relative; width: 100%; height: 0; padding-bottom: 56.25%; overflow: hidden; border-radius: 10px;">' +
        '<iframe style="position: absolute; top: 0px; left: 0px; width: 100%; height: 100%; border: 0px none currentcolor;" ' +
        'title="' + esc(v.title) + '" src="https://www.youtube.com/embed/' + id + '?start=' + start + '" loading="lazy" ' +
        'allowfullscreen="allowfullscreen" allow="encrypted-media; picture-in-picture"></iframe></div>\n</div>\n' +
        '<p style="margin: 0; font-size: 15px; color: #5a5a5a;">' + esc(v.source) + ' · <a class="inline_disabled" ' +
        'style="color: #00759a;" href="https://www.youtube.com/watch?v=' + id + '&amp;t=' + start + 's" target="_blank">Open on YouTube</a></p>\n' +
        '</section>\n</div>\n</div>\n</div>'
      );
    },
  });

  define({
    id: 'notice-wonder',
    name: 'Notice and Wonder',
    group: 'Sets and media',
    description: 'Two panels of reflection questions side by side: green Notice and blue Wonder. Used on the last step of Explore.',
    fields: [
      { key: 'noticeLead', label: 'Line under Notice', type: 'text', default: ph('what to look back at') },
      questionList('notice', 'Notice questions', [{ text: ph('question 1') }, { text: ph('question 2') }, { text: ph('question 3') }]),
      { key: 'wonderLead', label: 'Line under Wonder', type: 'text', default: ph('how to extend what was observed') },
      questionList('wonder', 'Wonder questions', [{ text: ph('question 1') }, { text: ph('question 2') }, { text: ph('question 3') }]),
    ],
    render: function (v) {
      return '<div' + mark('notice-wonder', 'container-fluid px-0') + ' style="margin: 0 0 24px;">\n<div class="row gy-3">\n' +
        '<div class="col-12 col-md-6">\n' +
        panel({ ground: '#eefaf8', color: '#1e9d8b', icon: 'fa-eye', title: 'Notice', lead: v.noticeLead, items: texts(v.notice), rgb: '23,120,105' }) +
        '\n</div>\n<div class="col-12 col-md-6">\n' +
        panel({ ground: '#eef6f9', color: '#00759a', icon: 'fa-lightbulb', title: 'Wonder', lead: v.wonderLead, items: texts(v.wonder), rgb: '0,117,154' }) +
        '\n</div>\n</div>\n</div>';
    },
  });

  function randomId() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let out = 'qc';
    for (let i = 0; i < 10; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }
  const QC_WRONG = { text: ph('an answer that is reasonable and not correct'), feedback: ph('why this answer does not hold'), correct: false };

  define({
    id: 'quick-check',
    name: 'Quick Check',
    group: 'Sets and media',
    description: 'A DesignPLUS Quick Check: one question, answers to choose from, and feedback shown for the answer chosen.',
    fields: [
      { key: 'title', label: 'Name in DesignPLUS (not shown to participants)', type: 'text', default: 'Quick Check 1' },
      { key: 'qcId', label: 'DesignPLUS ID (leave blank to have one made)', type: 'text', default: '' },
      { key: 'question', label: 'Question (blank line between paragraphs)', type: 'textarea', default: ph('the question') },
      { key: 'answers', label: 'Answers', type: 'list', itemLabel: 'Answer', min: 2, max: 6,
        itemFields: [
          { key: 'text', label: 'Answer', type: 'textarea' },
          { key: 'feedback', label: 'Feedback shown when it is chosen', type: 'textarea' },
          { key: 'correct', label: 'This is the correct answer', type: 'toggle' },
        ],
        itemDefault: QC_WRONG,
        default: [
          QC_WRONG,
          { text: ph('the correct answer'), feedback: ph('why this answer holds'), correct: true },
          QC_WRONG,
        ] },
    ],
    // Each Quick Check on a page needs its own ID.
    prepare: function (v) {
      if (!String(v.qcId || '').trim()) v.qcId = randomId();
    },
    render: function (v) {
      const answers = v.answers.map(function (a) {
        return '<dt class="dp-qc-answer' + (a.correct ? ' dp-qc-correct' : '') + '">\n<div class="dp-qc-content">\n' +
          '<p>' + lines(a.text) + '</p>\n</div>\n</dt>\n' +
          '<dd class="dp-qc-response d-none"><span class="dp-qc-answer-type"><i class="fas fa-fw ' +
          (a.correct ? 'fa-check' : 'fa-times') + '"><span class="dp-icon-content" style="display: none;">&nbsp;</span></i></span>\n' +
          '<div class="dp-qc-content">\n<p>' + lines(a.feedback) + '</p>\n</div>\n</dd>';
      });
      return (
        '<div' + mark('quick-check', 'dp-qc dp-qc-si') + ' style="margin: 26px 0;" data-interactive-id="' + esc(v.qcId) +
        '" data-interactive-type="Quick Check" data-interactive-title="' + esc(v.title) + '">\n' +
        '<h3 class="dp-has-icon">' + icon('fa-bolt', '', true) + ' Quick Check</h3>\n' +
        '<div class="dp-qc-question">\n' + split(v.question).map(function (p) { return '<p>' + lines(p.trim()) + '</p>'; }).join('\n') +
        '\n</div>\n<dl class="dp-qc-answers">\n' + answers.join('\n') + '\n</dl>\n</div>'
      );
    },
  });

  define({
    id: 'button',
    name: 'Button',
    group: 'Sets and media',
    description: 'A maroon button that opens a file or tool. For a Google Doc, Sheet or Slides file, end the address with /copy.',
    fields: [
      { key: 'label', label: 'Button text', type: 'text', default: '[Button label]' },
      { key: 'url', label: 'Address', type: 'url', default: '' },
    ],
    render: function (v, ctx) {
      return '<p' + mark('button') + ' style="margin: 0 0 16px;"><a class="btn dp-ext-ignore" style="background: #7a0019; ' +
        'color: #ffffff; font-size: 15px; padding: 9px 15px; border-radius: 10px; text-decoration: none; display: inline-block;" href="' +
        P.resolveUrl(v.url, ctx) + '">' + esc(v.label) + '</a></p>';
    },
  });

  define({
    id: 'table',
    name: 'Table',
    group: 'Sets and media',
    description: 'A table with a grey header row. Type the contents in the page after inserting.',
    fields: [
      { key: 'cols', label: 'Columns', type: 'choice', default: '2', options: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] },
      { key: 'rows', label: 'Rows (not counting the header)', type: 'choice', default: '2',
        options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['8', '8'], ['10', '10']] },
    ],
    render: function (v) {
      const cols = Number(v.cols) || 2;
      const rows = Number(v.rows) || 2;
      let head = '';
      for (let c = 0; c < cols; c++) {
        head += '<th scope="col" style="text-align: left; padding: 9px 12px; background: #f9f7f6; border: 1px solid #d5d6d2; font-size: 15px;">[Heading]</th>';
      }
      let body = '';
      for (let r = 0; r < rows; r++) {
        body += '<tr>';
        for (let c = 0; c < cols; c++) {
          body += '<td style="padding: 9px 12px; background: #ffffff; border: 1px solid #d5d6d2; font-size: 15px; vertical-align: top;">[Cell]</td>';
        }
        body += '</tr>';
      }
      return '<table' + mark('table') + ' style="width: 100%; border-collapse: collapse; margin: 0 0 24px;"><thead><tr>' + head +
        '</tr></thead><tbody>' + body + '</tbody></table>';
    },
  });

  /* ---------- Overview and reflection ---------- */

  define({
    id: 'objectives',
    name: 'Objectives',
    group: 'Overview and reflection',
    description: 'The module objectives on the N.0 overview, numbered in dark gold.',
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', default: 'By the End of This Module' },
      { key: 'items', label: 'Objectives', type: 'list', itemLabel: 'Objective', min: 1, max: 6,
        itemFields: [{ key: 'text', label: 'Objective', type: 'textarea' }],
        itemDefault: { text: ph('objective, written as You will ...') },
        default: [{ text: ph('objective 1, written as You will ...') }, { text: ph('objective 2') }, { text: ph('objective 3') }] },
    ],
    render: function (v) {
      const rows = v.items.map(function (o, i) {
        const n = i + 1;
        return '<div style="display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 14px; padding: 14px 18px;' +
          (i ? ' border-top: 1px solid #f0efee;' : '') + ' align-items: baseline;">' +
          '<span style="font-size: 15px; color: #946500;">' + (n < 10 ? '0' : '') + n + '</span> ' +
          '<span style="font-size: 16px; line-height: 1.55;">' + lines(o.text) + '</span></div>';
      });
      return '<div' + mark('objectives') + '>\n' +
        '<h3 id="ov-obj-heading" style="font-size: 18px; line-height: 1.4; color: #333333; margin: 22px 0 10px;">' +
        icon('fa-bullseye', 'color: #946500; margin-right: 7px;') + esc(v.heading) + '</h3>\n' +
        '<div style="border-radius: 12px; overflow: hidden; border: 1px solid #d5d6d2; margin: 0 0 24px;">\n' +
        rows.join('\n') + '\n</div>\n</div>';
    },
  });

  define({
    id: 'workbook-overview',
    name: 'Your Participant Workbook',
    group: 'Overview and reflection',
    description: 'The card on the N.0 overview that points to the workbook itself: white, with the gold bar and a button.',
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', default: 'Your Participant Workbook' },
      { key: 'pill', label: 'Gold label', type: 'text', default: 'Keep it open' },
      { key: 'text', label: 'Text', type: 'textarea', default: ph('how participants get and use their workbook in this course') },
      { key: 'buttonLabel', label: 'Button text', type: 'text', default: 'Open the workbook' },
      { key: 'url', label: 'Button address', type: 'url', default: '' },
    ],
    render: function (v, ctx) {
      return (
        '<div' + mark('workbook-overview', 'container-fluid px-0') + ' style="margin: 0 0 24px;">\n<div class="row">\n' +
        '<div class="col-12 col-md-6" style="margin-bottom: 16px;">\n' +
        '<section style="height: 100%; display: flex; flex-direction: column; background: #ffffff; border-width: 1px 1px 1px 4px; ' +
        'border-style: solid; border-color: #ffde7a #d5d6d2 #d5d6d2 #ffb71e; border-radius: 5px 14px 14px 5px; padding: 17px 18px;" ' +
        'aria-label="' + esc(v.heading) + '">\n' +
        '<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 10px; margin-bottom: 10px;">\n' +
        '<h4 style="flex: 1 1 160px; margin: 0; font-size: 17px; line-height: 1.4; color: #333333;">' +
        icon('fa-book', 'color: #7a0019; margin-right: 6px;') + esc(v.heading) + '</h4>\n' +
        '<span class="phpally-ignore" style="flex: 0 1 auto; align-self: center; font-size: 15px; color: #5b0013; background: #ffde7a; ' +
        'padding: 4px 9px; border-radius: 999px;">' + esc(v.pill) + '</span></div>\n' +
        '<p class="dp-heading-ignore" style="font-size: 16px; line-height: 1.6; margin: 0 0 14px;">' + lines(v.text) + '</p>\n' +
        '<p class="dp-heading-ignore" style="margin: auto 0 0;"><a class="btn dp-ext-ignore" style="background: #7a0019; color: #ffffff; ' +
        'font-size: 15px; padding: 9px 15px; border-radius: 10px; text-decoration: none; display: inline-block;" href="' +
        P.resolveUrl(v.url, ctx) + '">' + esc(v.buttonLabel) + '</a></p>\n' +
        '</section>\n</div>\n</div>\n</div>'
      );
    },
  });

  define({
    id: 'focus',
    name: 'Focus line',
    group: 'Overview and reflection',
    description: 'The large Focus sentence that can open an N.7 reflection page.',
    fields: [{ key: 'text', label: 'Focus', type: 'text', default: ph('what participants reflect on') }],
    render: function (v) {
      return '<p' + mark('focus') + ' style="font-size: 24px; line-height: 1.25; margin: 0 0 20px; color: #333333;">' +
        '<strong>Focus:</strong> ' + esc(v.text) + '</p>';
    },
  });

  define({
    id: 'module-preview',
    name: 'Module preview',
    group: 'Overview and reflection',
    description: 'On the N.7 page, a short preview of the next module in a neutral band.',
    fields: [
      { key: 'title', label: 'Heading', type: 'text', default: 'Module N+1 Preview' },
      { key: 'text', label: 'Text (blank line between paragraphs)', type: 'textarea',
        default: ph('what the next module takes up, and how it follows from this one') },
    ],
    render: function (v) {
      return '<div' + mark('module-preview') + ' style="border-radius: 12px; overflow: hidden; margin: 0px 0px 24px; border: 1px solid #d5d6d2;">\n' +
        '<h3 style="margin: 0px; padding: 13px 16px; background: #f9f7f6; color: #333333; font-size: 18px; line-height: 1.4; ' +
        'border: 0px none currentcolor;">' + esc(v.title) + '</h3>\n' +
        '<div style="padding: 18px 20px 20px; border-top: 1px solid #d5d6d2;">\n' + paras(v.text, 'card') + '\n</div>\n</div>';
    },
  });

  define({
    id: 'module-complete',
    name: 'Module complete',
    group: 'Overview and reflection',
    description: 'The olive band that ends the N.7 page. Olive means finished, here and in the step tracker.',
    fields: [{ key: 'text', label: 'Text', type: 'text', default: 'Module N Complete' }],
    render: function (v) {
      return '<div' + mark('module-complete') + ' style="background: #e4e7a8; color: #6b7300; border-radius: 14px; padding: 20px; ' +
        'text-align: center; margin: 0px 0px 24px; border: 1px solid #a1b505;">\n' +
        '<div style="width: 44px; height: 44px; border-radius: 50%; background: #a1b505; color: #ffffff; font-size: 18px; display: flex; ' +
        'align-items: center; justify-content: center; margin: 0 auto 10px;" aria-hidden="true">' +
        '<i class="fas fa-check"><span class="dp-icon-content" style="display: none;">&nbsp;</span></i></div>\n' +
        '<p style="margin: 0 0 6px; font-size: 18px; line-height: 1.4; color: #5c6803;"><strong>' + esc(v.text) + '</strong></p>\n</div>';
    },
  });

  /* ---------- Layout ---------- */

  const SPLITS = {
    '6-6': ['col-12 col-md-6', 'col-12 col-md-6'],
    '9-3': ['col-12 col-md-9', 'col-12 col-md-3'],
    '8-4': ['col-12 col-md-8', 'col-12 col-md-4'],
    '4-4-4': ['col-12 col-md-4', 'col-12 col-md-4', 'col-12 col-md-4'],
  };

  define({
    id: 'columns',
    name: 'Columns',
    group: 'Layout',
    description: 'A Bootstrap row of 2 or 3 columns that stack on a narrow screen. Participants see only what is placed inside.',
    fields: [
      { key: 'split', label: 'Columns', type: 'choice', default: '6-6',
        options: [['6-6', 'Two equal'], ['9-3', 'Wide left, narrow right (9 and 3)'],
          ['8-4', 'Wide left, narrow right (8 and 4)'], ['4-4-4', 'Three equal']] },
    ],
    render: function (v, ctx, children) {
      const cols = SPLITS[v.split] || SPLITS['6-6'];
      return '<div' + mark('columns', 'row') + ' data-bk-container="columns">' + cols.map(function (c, i) {
        return '<div class="' + c + '" data-bk-slot="' + (i + 1) + '">' +
          ((children && children[i]) || '<p style="margin: 0 0 16px;">[Column ' + (i + 1) + ' content]</p>') + '</div>';
      }).join('') + '</div>';
    },
  });

  /* ---------- Page templates ---------- */

  // The page frame every item in the course uses: the DesignPLUS wrapper,
  // its empty header, and one white card holding the header band, the step
  // tracker (step pages only) and the body.
  function shell(head, nav, body, discussion) {
    return (
      '<div id="dp-wrapper" class="dp-wrapper"><header class="dp-header"></header>\n' +
      '<div style="margin: 0px auto; background: #ffffff; border-radius: 18px; overflow: hidden; color: #333333; border: 1px solid #d5d6d2;">\n' +
      sec('Page Header') + '\n' + head + '\n' + sec('Page Header', true) + '\n' +
      (nav ? nav + '\n' : '') +
      sec('Main Body') + '\n' +
      '<div style="padding: ' + (discussion ? '28px 30px 30px' : '30px 20px 10px') +
      '; color: #333333; font-size: 16px; line-height: 1.65;">\n' + body + '\n</div>\n' +
      sec('Main Body', true) + '\n</div>\n</div>'
    );
  }
  function flow(text, last) {
    return '<p style="margin: ' + (last ? '0' : '0 0 16px') + ';">' + text + '</p>';
  }
  const ONE_COLUMN = ['<div class="container-fluid">\n<div class="row">\n<div class="col-12">\n', '\n</div>\n</div>\n</div>'];

  const templates = {};

  templates.overview = {
    id: 'overview',
    name: 'N.0 Overview',
    parts: [
      { key: 'overview-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.0 • OVERVIEW', title: '[Module Title]', pill: '~5 minutes' } },
      { key: 'overview-intro', component: 'intro-row', title: 'Hook and image',
        overrides: { section: '0', hidden: 'Module Overview',
          text: ph('a short hook: a situation an educator will recognize, which leaves the reader needing an answer') + '\n\n' +
            ph('what participants will look at in this module, and the artifact they will make at the end') + '\n\n' +
            ph('the module\'s guiding question, which Explore investigates. End on the question, not on a conclusion.') } },
      'objectives',
      'workbook-overview',
    ],
    compose: function (h) {
      return shell(h['overview-header'], '',
        '<div class="container-fluid">\n' + h['overview-intro'] + '\n<div class="row">\n<section aria-labelledby="ov-obj-heading">\n' +
        sec('Objectives') + '\n' + h.objectives + '\n' + sec('Objectives', true) + '\n' +
        sec('Before You Begin') + '\n' + h['workbook-overview'] + '\n' + sec('Before You Begin', true) +
        '\n</section>\n</div>\n</div>');
    },
  };

  templates.landing = {
    id: 'landing',
    name: 'N.1 / N.2 Section landing',
    parts: [
      { key: 'landing-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.1 • EXPLORE', title: '[Section Title]', pill: '~N minutes',
          goal: ph('the module objective this section works toward') } },
      { key: 'landing-intro', component: 'intro-row', title: 'Opening text and image',
        overrides: { section: '1', heading: '[Section Title]' } },
      { key: 'landing-path', component: 'section-heading', title: 'Path heading',
        overrides: { text: 'Your Path through Explore' } },
    ],
    compose: function (h) {
      const steps = [1, 2, 3].map(function (n) {
        return '<li style="padding-bottom: 10px;"><strong>[Step ' + n + ' Title].</strong> ' +
          ph('one sentence: what the participant does in this step') + '</li>';
      }).join('');
      return shell(h['landing-header'], '',
        '<div class="container-fluid">\n' + h['landing-intro'] + '\n<div class="row">\n<div class="col-12">\n' +
        h['landing-path'] + '\n<ol style="padding-left: 24px; margin: 0 0 16px;">' + steps + '</ol>\n' +
        flow(ph('anything participants should have open or ready, such as the workbook or an AI tool')) +
        '\n</div>\n</div>\n</div>');
    },
  };

  templates.step = {
    id: 'step',
    name: 'N.1.2 Step',
    parts: [
      { key: 'step-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.1 • EXPLORE', title: '[Step Title]', pillKind: 'step', pill: 'STEP 2 OF 3' } },
      { key: 'step-tracker', component: 'tracker', title: 'Step tracker', overrides: { current: '2' } },
      { key: 'step-heading-1', component: 'section-heading', title: 'First section heading', overrides: { first: true } },
      { key: 'step-notice', component: 'notice', title: 'Notice' },
      { key: 'step-workbook', component: 'workbook-card', title: 'Workbook card',
        overrides: { badge: 'Participant Workbook • Section N.1.2', compare: true } },
      { key: 'step-heading-2', component: 'section-heading', title: 'Second section heading' },
      { key: 'step-concept', component: 'concept', title: 'Concept card' },
      { key: 'step-key-idea', component: 'key-idea', title: 'Key idea' },
    ],
    compose: function (h) {
      return shell(h['step-header'], h['step-tracker'],
        ONE_COLUMN[0] + h['step-heading-1'] + '\n' +
        flow(ph('what participants do first: a task they can see and complete')) + '\n' +
        h['step-notice'] + '\n' + h['step-workbook'] + '\n' + h['step-heading-2'] + '\n' +
        flow(ph('a lead-in sentence for the concept')) + '\n' + h['step-concept'] + '\n' + h['step-key-idea'] + '\n' +
        flow(ph('one sentence that sets up the next step'), true) + ONE_COLUMN[1]);
    },
  };

  templates.discussion = {
    id: 'discussion',
    name: 'N.3 Discussion',
    parts: [
      { key: 'discussion-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.3 • DISCUSSION', title: '[Discussion Title]', pill: '~30 minutes' } },
      { key: 'discussion-opening', component: 'discussion-intro', title: 'Opening text and image', overrides: { section: '3' } },
      { key: 'discussion-post', component: 'discussion-heading', title: 'First heading',
        overrides: { text: 'What to Post', icon: 'fa-comment' } },
      { key: 'discussion-reply', component: 'discussion-heading', title: 'Second heading',
        overrides: { text: 'What to Reply', icon: 'fa-comments' } },
    ],
    compose: function (h) {
      return shell(h['discussion-header'], '',
        h['discussion-opening'] + '\n' + h['discussion-post'] + '\n' +
        '<ol style="margin: 0 0 16px; padding-left: 24px;"><li style="padding: 0 0 10px;"><strong>[Prompt 1].</strong> ' +
        ph('the first thing to post about') + '</li><li style="padding: 0;"><strong>[Prompt 2].</strong> ' +
        ph('the second, which moves from what they noticed toward their own practice') + '</li></ol>\n' +
        h['discussion-reply'] + '\n' +
        flow(ph('how to respond to a colleague: connect, complicate or extend their thinking, beyond agreeing'), true), true);
    },
  };

  templates.synthesis = {
    id: 'synthesis',
    name: 'N.4 Synthesis',
    parts: [
      { key: 'synthesis-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.4 • SYNTHESIS', title: '[Artifact Name]', pill: '~60 minutes',
          goal: ph('the module objective the artifact demonstrates') } },
      { key: 'synthesis-intro', component: 'intro-row', title: 'Opening text and image',
        overrides: { section: '4', heading: '[Your Artifact]',
          text: ph('what participants make, drawing on Explore and Connect') + '\n\n' +
            ph('who the artifact is for and what a reader should be able to do with it') } },
      { key: 'synthesis-steps', component: 'step-tabs', title: 'Step tabs',
        overrides: { steps: [
          { word: 'Choose', title: '[Step Title]', text: ph('what to choose or decide first') },
          { word: 'Investigate', title: '[Step Title]', text: ph('what to investigate or gather') },
          { word: 'Create', title: '[Step Title]', text: ph('what to make, and what it must include') },
          { word: 'Check', title: '[Step Title]', text: ph('how participants check and finish the artifact') },
        ] } },
      { key: 'synthesis-checklist', component: 'section-heading', title: 'Checklist heading',
        overrides: { text: 'Checklist for Completion:' } },
      { key: 'synthesis-share', component: 'section-heading', title: 'Share heading', overrides: { text: 'Share' } },
    ],
    compose: function (h) {
      return shell(h['synthesis-header'], '',
        '<div class="container-fluid">\n' + h['synthesis-intro'] + '\n<div class="row">\n<div class="col-12">\n' +
        h['synthesis-steps'] + '\n' + h['synthesis-checklist'] + '\n' +
        '<p style="margin: 0 0 8px;">Your [artifact] is ready when it:</p>\n' +
        '<ul style="margin: 0 0 16px;">\n<li>' + ph('criterion 1') + '</li>\n<li>' + ph('criterion 2') + '</li>\n<li>' +
        ph('criterion 3') + '</li>\n</ul>\n' + h['synthesis-share'] + '\n' +
        flow(ph('share the artifact in the N.5 Community Share-Out, as an attached document or a link others in the course can open')) +
        '\n</div>\n</div>\n</div>');
    },
  };

  templates.shareout = {
    id: 'shareout',
    name: 'N.5 Community Share-Out',
    parts: [
      { key: 'shareout-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.5 • COMMUNITY SHARE-OUT', title: '[Share-Out Title]', pill: '~15 minutes' } },
      { key: 'shareout-opening', component: 'discussion-intro', title: 'Opening text and image',
        overrides: { section: '5', text: ph('what participants made in N.4, and why colleagues\' versions are worth seeing') } },
      { key: 'shareout-share', component: 'discussion-heading', title: 'First heading',
        overrides: { text: 'Share with Your Colleagues', icon: 'fa-comment' } },
      { key: 'shareout-respond', component: 'discussion-heading', title: 'Second heading',
        overrides: { text: 'Respond to a Colleague', icon: 'fa-comments' } },
    ],
    compose: function (h) {
      return shell(h['shareout-header'], '',
        h['shareout-opening'] + '\n' + h['shareout-share'] + '\n' +
        '<ol style="margin: 0 0 16px; padding-left: 24px;"><li style="padding: 0 0 10px;">' + ph('what to say about the artifact') +
        '</li><li style="padding: 0;">' + ph('a question for colleagues') + '</li></ol>\n' +
        flow(ph('attach the artifact or post a link others in the course can open; remove identifying details')) + '\n' +
        h['shareout-respond'] + '\n' + flow(ph('how many posts to read, and what a useful reply does'), true), true);
    },
  };

  templates.reflection = {
    id: 'reflection',
    name: 'N.7 Reflection',
    parts: [
      { key: 'reflection-header', component: 'header', title: 'Header band',
        overrides: { chip: 'MODULE N.7 • REFLECTION', title: 'Reflection and Next Steps', pill: '~10 minutes' } },
      { key: 'reflection-intro', component: 'intro-row', title: 'Opening text and image',
        overrides: { section: '7', text: ph('a short look back at what the module asked participants to do') + '\n\n' +
          ph('what to look for before closing the workbook') } },
      { key: 'reflection-workbook', component: 'workbook-card', title: 'Workbook card',
        overrides: { title: '[Card Title]', badge: 'Participant Workbook • Section N.7',
          lead: ph('the guiding question from N.0, restated'),
          prompts: [{ text: ph('reflection prompt 1') }, { text: ph('reflection prompt 2') }] } },
      { key: 'reflection-feedback', component: 'sub-heading', title: 'Feedback heading', overrides: { text: 'Module N Feedback' } },
      'module-preview',
      'module-complete',
    ],
    compose: function (h) {
      return shell(h['reflection-header'], '',
        '<div class="container-fluid">\n' + h['reflection-intro'] + '\n</div>\n' +
        sec('Workbook Reflection') + '\n' + h['reflection-workbook'] + '\n' + sec('Workbook Reflection', true) + '\n' +
        h['reflection-feedback'] + '\n' +
        flow('<strong>Before continuing to Module N+1, please complete a brief <a href="#">anonymous survey</a> about this module.</strong>') + '\n' +
        sec('Module Preview') + '\n' + h['module-preview'] + '\n' + sec('Module Preview', true) + '\n' + h['module-complete']);
    },
  };

  /* ---------- Public functions ---------- */
  // The panel, form and edit code call these.

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  BK.components = components;
  BK.templates = templates;

  BK.defaults = function (id) {
    const out = {};
    components[id].fields.forEach(function (f) {
      out[f.key] = clone(f.default);
    });
    return out;
  };

  BK.templateParts = function (id) {
    return templates[id].parts.map(function (p) {
      return typeof p === 'string' ? { key: p, component: p, title: null, overrides: null } : p;
    });
  };

  BK.partDefaults = function (part) {
    return Object.assign(BK.defaults(part.component), clone(part.overrides || {}));
  };

  BK.allDefaults = function () {
    const out = {};
    Object.keys(components).forEach(function (id) { out[id] = BK.defaults(id); });
    Object.keys(templates).forEach(function (id) {
      BK.templateParts(id).forEach(function (part) {
        if (part.key !== part.component) out[part.key] = BK.partDefaults(part);
      });
    });
    return out;
  };

  // The form values are stored on the component's outer tag as data-bk-v, so
  // the panel can reopen the form for a component already in the page.
  // Participants do not see the attribute. The values are copied first, so a
  // value that `prepare` fills in (a new Quick Check ID) is stored with the
  // component and the form keeps its blank.
  BK.render = function (id, values, ctx, children) {
    const v = clone(values || BK.defaults(id));
    if (components[id].prepare) components[id].prepare(v);
    const html = components[id].render(v, ctx || BK.defaultContext, children);
    return html.replace(/^<([a-z0-9]+)((?:\s[^>]*)?)>/i, function (m, tag, rest) {
      return '<' + tag + rest + ' data-bk-v="' + esc(JSON.stringify(v)) + '">';
    });
  };

  BK.renderTemplate = function (id, valuesById, ctx) {
    const html = {};
    BK.templateParts(id).forEach(function (part) {
      html[part.key] = BK.render(part.component,
        (valuesById && valuesById[part.key]) || BK.partDefaults(part), ctx);
    });
    return templates[id].compose(html);
  };

  BK.defaultContext = { origin: 'https://canvas.umn.edu', courseId: '' };
})(typeof window !== 'undefined' ? window : globalThis);
/*
 * UMN Course Components: form builder.
 * Copied from the Blake Canvas Components project (version 0.14.1); see README.md.
 * Builds the form for one component from its field list. The side panel and
 * the preview page both use it.
 *
 * BK.form.build(id, values, opts)
 *   values            object holding that component's field values (edited in place)
 *   opts.onChange     called after a field value changes
 *   opts.onStructure  called after a list item is added or removed, or the
 *                     form is reset; the caller rebuilds the form
 *   opts.headingTag   tag for the component name, default 'h2'
 *   opts.title        heading to show in place of the component name
 *   opts.resetTo      function returning the values Reset restores
 *   opts.pickLink     when given, each address field gets a button that calls
 *                     it with { image, label, set } to choose a course item
 */
(function (root) {
  const BK = root.BK;
  if (!root.document) return;
  const doc = root.document;

  function el(tag, props, kids) {
    const n = doc.createElement(tag);
    Object.assign(n, props || {});
    (kids || []).forEach(function (k) { n.append(k); });
    return n;
  }

  function control(field, target, opts) {
    const set = function (v) { target[field.key] = v; opts.onChange(); };
    if (field.type === 'toggle') {
      const box = el('input', { type: 'checkbox', checked: !!target[field.key] });
      box.addEventListener('change', function () { set(box.checked); });
      return el('div', { className: 'field toggle' }, [el('label', {}, [box, field.label])]);
    }
    if (field.type === 'swatch' || field.type === 'icon') {
      // A row of buttons: color circles for 'swatch', symbols for 'icon'.
      // In an icon field, the empty option means "no icon".
      const swatch = field.type === 'swatch';
      const row = el('div', { className: swatch ? 'swatches' : 'icons' });
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', field.label);
      field.options.forEach(function (opt) {
        const b = el('button', { type: 'button', className: swatch ? 'swatch' : 'icon-opt' });
        const name = !swatch ? (opt || 'No icon')
          : opt === 'plain' ? 'No background or border' : opt.charAt(0).toUpperCase() + opt.slice(1);
        if (swatch && opt === 'plain') {
          // White circle with a red slash: no background and no border.
          b.style.background = 'linear-gradient(to top right, #fff 44%, #a12622 44%, #a12622 56%, #fff 56%)';
        } else if (swatch) {
          b.style.backgroundColor = BK.themes[opt].accent;
        }
        else b.textContent = opt || 'None';
        b.title = name;
        b.setAttribute('aria-label', name);
        b.setAttribute('aria-pressed', String(target[field.key] === opt));
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(row.children, function (c) {
            c.setAttribute('aria-pressed', String(c === b));
          });
          set(opt);
        });
        row.append(b);
      });
      return el('div', { className: 'field' }, [el('label', { textContent: field.label }), row]);
    }
    let input;
    if (field.type === 'choice') {
      input = el('select', {}, field.options.map(function (o) {
        return el('option', { value: o[0], textContent: o[1] });
      }));
    } else if (field.type === 'textarea') {
      input = el('textarea');
    } else {
      input = el('input', { type: 'text' });
      if (field.type === 'url') input.placeholder = 'https://';
    }
    input.value = target[field.key] == null ? '' : target[field.key];
    input.addEventListener('input', function () { set(input.value); });
    const box = el('div', { className: 'field' }, [el('label', { textContent: field.label }), input]);
    if (field.type === 'url' && opts.pickLink) {
      // Address fields for pictures are named imageUrl or photo.
      const image = /image|photo/i.test(field.key);
      const pick = el('button', { type: 'button', className: 'small pick',
        textContent: image ? 'Choose a course image' : 'Choose from this course' });
      pick.addEventListener('click', function () {
        opts.pickLink({ image: image, label: field.label, set: function (v) { input.value = v; set(v); } });
      });
      box.append(pick);
    }
    return box;
  }

  function listControl(field, target, opts) {
    const items = target[field.key];
    const wrap = el('div');
    const add = el('button', { type: 'button', className: 'small',
      textContent: 'Add ' + field.itemLabel.toLowerCase(), disabled: items.length >= field.max });
    add.addEventListener('click', function () {
      items.push(JSON.parse(JSON.stringify(field.itemDefault)));
      opts.onStructure();
    });
    wrap.append(el('div', { className: 'list-head' },
      [field.label + ' (' + field.min + ' to ' + field.max + ')', add]));
    items.forEach(function (item, i) {
      const remove = el('button', { type: 'button', className: 'small', textContent: 'Remove',
        disabled: items.length <= field.min });
      remove.addEventListener('click', function () { items.splice(i, 1); opts.onStructure(); });
      const set = el('fieldset', {}, [el('legend', { textContent: field.itemLabel + ' ' + (i + 1) })]);
      field.itemFields.forEach(function (f) { set.append(control(f, item, opts)); });
      set.append(el('div', { className: 'item-foot' }, [remove]));
      wrap.append(set);
    });
    return wrap;
  }

  function build(id, values, opts) {
    const comp = BK.components[id];
    const box = el('div', { className: 'component-form' },
      [el(opts.headingTag || 'h2', { textContent: opts.title || comp.name })]);
    if (comp.description) box.append(el('p', { className: 'desc', textContent: comp.description }));
    comp.fields.forEach(function (f) {
      box.append(f.type === 'list' ? listControl(f, values, opts) : control(f, values, opts));
    });
    const reset = el('button', { type: 'button', className: 'small', textContent: 'Reset ' + comp.name });
    reset.addEventListener('click', function () {
      Object.keys(values).forEach(function (k) { delete values[k]; });
      Object.assign(values, opts.resetTo ? opts.resetTo() : BK.defaults(id));
      opts.onStructure();
    });
    box.append(reset);
    return box;
  }

  BK.form = { build: build, el: el };
})(typeof window !== 'undefined' ? window : globalThis);
/*
 * UMN Course Components: editing a component that is already in the page.
 * Copied from the Blake Canvas Components project (version 0.14.1); see README.md.
 *
 * A component stores the form values it was built from. A teacher may then
 * type in the page, format text, add list items or drop other components
 * inside it. This file does two things with that:
 *
 *   BK.edit.readBack  reads the page's current text into the form values.
 *   BK.edit.rebuild   builds the component again from the form values and
 *                     carries over what the teacher did by hand: formatting
 *                     inside each text the form did not change, and elements
 *                     the teacher added.
 *
 * How it finds where each form field is shown: it renders the component once
 * more with every text replaced by a unique marker, and looks for the markers.
 * No component needs its own code for this.
 */
(function (root) {
  const BK = root.BK;
  if (!root.document) return;

  const TEXT_TYPES = { text: true, textarea: true, url: true };
  const BLOCKS = { P: 1, DIV: 1, LI: 1, UL: 1, OL: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, TR: 1, SECTION: 1 };

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  // Every text, long text and address field of a component, including the
  // ones inside its lists.
  function fieldList(id, values) {
    const out = [];
    BK.components[id].fields.forEach(function (f) {
      if (f.type === 'list') {
        (values[f.key] || []).forEach(function (item, i) {
          f.itemFields.forEach(function (g) {
            if (TEXT_TYPES[g.type]) out.push({ list: f.key, index: i, key: g.key, type: g.type, min: f.min });
          });
        });
      } else if (TEXT_TYPES[f.type]) {
        out.push({ key: f.key, type: f.type });
      }
    });
    return out;
  }
  function get(values, f) { return f.list ? values[f.list][f.index][f.key] : values[f.key]; }
  function set(values, f, v) { if (f.list) values[f.list][f.index][f.key] = v; else values[f.key] = v; }
  function sameField(a, b) { return a.key === b.key && a.list === b.list && a.index === b.index; }

  function parse(doc, html) {
    const holder = doc.createElement('div');
    holder.innerHTML = html;
    return holder.firstElementChild;
  }
  function pathOf(top, el) {
    const path = [];
    while (el && el !== top) {
      path.unshift(Array.prototype.indexOf.call(el.parentElement.children, el));
      el = el.parentElement;
    }
    return path;
  }
  function at(top, path) {
    let n = top;
    for (let i = 0; i < path.length && n; i++) n = n.children[path[i]];
    return n || null;
  }
  function sig(el) {
    // A numbered and a bulleted list count as the same thing, so list items
    // added in the page stay in the list when the form switches its style.
    const tag = el.tagName === 'OL' || el.tagName === 'UL' ? 'LIST' : el.tagName;
    return tag + '|' + (el.getAttribute('data-bk') || '') + '|' + (el.hasAttribute('data-bk-slot') ? 'slot' : '');
  }

  // Renders the component with markers in place of its texts and records the
  // element that shows each one. A long text is marked one paragraph at a
  // time, because some components show each paragraph in its own element.
  function mark(doc, id, values, ctx) {
    const fields = fieldList(id, values);
    const marked = clone(values);
    fields.forEach(function (f, i) {
      const v = String(get(values, f) == null ? '' : get(values, f));
      f.tokens = [];
      if (!v.trim()) return;
      if (f.type === 'url') {
        f.tokens = ['https://bk-field.invalid/' + i];
        set(marked, f, f.tokens[0]);
      } else {
        const paras = f.type === 'textarea' ? v.split(/\n\s*\n/).filter(function (p) { return p.trim(); }) : [v];
        f.tokens = paras.map(function (p, j) { return '\uE000' + i + '.' + j + '\uE001'; });
        set(marked, f, f.tokens.join('\n\n'));
      }
    });
    const mRoot = parse(doc, BK.render(id, marked, ctx));
    const pRoot = parse(doc, BK.render(id, values, ctx));
    const all = [mRoot].concat(Array.prototype.slice.call(mRoot.querySelectorAll('*')));
    fields.forEach(function (f) {
      f.parts = [];
      f.attr = null;
      f.tokens.forEach(function (token) {
        let found = null;
        if (f.type !== 'url') {
          const walker = doc.createTreeWalker(mRoot, 4);
          for (let t = walker.nextNode(); t && !found; t = walker.nextNode()) {
            if (t.data.indexOf(token) !== -1) found = t.parentElement;
          }
        }
        if (found) {
          if (f.parts.indexOf(found) === -1) f.parts.push(found);
          return;
        }
        // Shown only as an attribute: a link address, an image address or an
        // image description.
        for (let i = 0; i < all.length && !f.attr; i++) {
          const attrs = all[i].attributes;
          for (let a = 0; a < attrs.length; a++) {
            if (attrs[a].value === token && attrs[a].name !== 'data-bk-v') {
              f.attr = attrs[a].name;
              f.parts = [all[i]];
              break;
            }
          }
        }
      });
      f.paths = f.parts.map(function (el) { return pathOf(mRoot, el); });
    });
    // A field is "mixed" when its element also holds another field, or two
    // fields share one element. Its text can be read, but its formatting
    // cannot be carried over separately.
    fields.forEach(function (f) {
      f.mixed = false;
      f.shared = false;
      if (f.attr) return;
      fields.forEach(function (g) {
        if (g === f || g.attr) return;
        f.parts.forEach(function (el) {
          g.parts.forEach(function (other) {
            if (el === other) f.shared = true;
            else if (el.contains(other)) f.mixed = true;
          });
        });
      });
    });
    // With BK.config.fixedText on (the UMN build), a field whose element also
    // shows fixed words, such as the NOTICE label before a callout's text, is
    // read the way fields that share an element are: by the pattern of the
    // fixed words around it.
    if (BK.config && BK.config.fixedText) {
      fields.forEach(function (f) {
        if (f.attr || f.mixed || f.shared || f.parts.length !== 1 || f.tokens.length !== 1) return;
        const shown = f.parts[0].textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
        if (shown !== f.tokens[0]) f.shared = true;
      });
    }
    return { fields: fields, mRoot: mRoot, pRoot: pRoot };
  }

  // Matches the children of two elements in order, by tag and component id.
  function pairs(a, b) {
    const n = a.length;
    const m = b.length;
    const t = [];
    for (let i = 0; i <= n; i++) { t.push(new Array(m + 1).fill(0)); }
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        t[i][j] = sig(a[i]) === sig(b[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
      }
    }
    const out = [];
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (sig(a[i]) === sig(b[j])) { out.push([i, j]); i++; j++; }
      else if (t[i + 1][j] >= t[i][j + 1]) i++;
      else j++;
    }
    return out;
  }

  // Lines up the marked copy with the component in the page.
  //   map      the page element for each marked element
  //   extras   elements in the page that the component's own markup does not
  //            account for: the teacher added them
  //   statics  elements that show fixed text, not a form field (a table
  //            cell, a placeholder), whose content the teacher changed
  // The inside of a field's element is not compared, except where that
  // element also holds another field.
  function align(marks, node) {
    const map = new Map();
    const extras = [];
    const statics = [];
    const fieldEls = new Set();
    const mixedEls = new Set();
    marks.fields.forEach(function (f) {
      if (f.attr) return;
      f.parts.forEach(function (el) { (f.mixed ? mixedEls : fieldEls).add(el); });
    });
    (function walk(m, a, quiet) {
      map.set(m, a);
      if (fieldEls.has(m)) return;
      const inMixed = quiet || mixedEls.has(m);
      const mk = Array.prototype.slice.call(m.children);
      const ak = Array.prototype.slice.call(a.children);
      if (!mk.length) {
        const path = pathOf(marks.mRoot, m);
        const clean = at(marks.pRoot, path);
        if (!inMixed && clean && a !== node && a.innerHTML.trim() !== clean.innerHTML.trim()) {
          statics.push({ node: a, path: path, sig: sig(m) });
        }
        return;
      }
      const matched = pairs(mk, ak);
      const taken = new Set(matched.map(function (p) { return p[1]; }));
      matched.forEach(function (p) { walk(mk[p[0]], ak[p[1]], inMixed); });
      if (inMixed) return;
      ak.forEach(function (child, j) {
        if (taken.has(j) || child.hasAttribute('data-mce-bogus')) return;
        let after = -1;
        matched.forEach(function (p) { if (p[1] < j) after = p[0]; });
        extras.push({ node: child, parentPath: pathOf(marks.mRoot, m), after: after, parentSig: sig(m) });
      });
    })(marks.mRoot, node, false);
    return { map: map, extras: extras, statics: statics };
  }

  // The text a teacher would type to get this element's content: line breaks
  // become new lines and separate blocks become separate paragraphs.
  function textOf(el, type, skip) {
    let out = '';
    (function walk(n) {
      if (n.nodeType === 3) { out += n.data; return; }
      if (n.nodeType !== 1 || (skip && skip.indexOf(n) !== -1)) return;
      if (n.tagName === 'BR') { if (!n.hasAttribute('data-mce-bogus')) out += '\n'; return; }
      const block = n !== el && BLOCKS[n.tagName];
      if (block) out += '\n\n';
      Array.prototype.forEach.call(n.childNodes, walk);
      if (block) out += '\n\n';
    })(el);
    out = out.replace(/\u00a0/g, ' ');
    if (type !== 'textarea') return out.replace(/\s+/g, ' ').trim();
    return out.split('\n').map(function (l) { return l.replace(/[ \t]+/g, ' ').trim(); }).join('\n')
      .replace(/\n{3,}/g, '\n\n').trim();
  }

  function readField(f, els, allFieldEls) {
    if (f.attr) return els[0] ? els[0].getAttribute(f.attr) || '' : '';
    return els.map(function (el) {
      const skip = allFieldEls.filter(function (o) { return o !== el && el.contains(o); });
      return textOf(el, f.type, skip);
    }).filter(function (s) { return f.type !== 'textarea' || s; }).join('\n\n');
  }

  // The text of an element cut into pieces at each line break.
  function segments(el) {
    const out = [''];
    Array.prototype.forEach.call(el.childNodes, function (n) {
      if (n.nodeType === 1 && n.tagName === 'BR') { if (!n.hasAttribute('data-mce-bogus')) out.push(''); }
      else out[out.length - 1] += n.textContent;
    });
    return out.map(function (s) { return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); });
  }

  // Fields that share one element, such as "Week [#]: [Dates]" in one
  // heading, or office hours and location on two lines of one box. Each
  // line of the marked copy becomes a pattern, with the fixed words kept and
  // a gap where each field goes, and the same line of the page is read with it.
  function readShared(marks, map, values) {
    const done = new Set();
    marks.fields.forEach(function (f) {
      if (!f.shared || f.attr || !f.parts.length || done.has(f.parts[0])) return;
      const el = f.parts[0];
      done.add(el);
      const page = map.get(el);
      if (!page) return;
      const pattern = segments(el);
      const now = segments(page);
      if (pattern.length !== now.length) return;
      pattern.forEach(function (line, i) {
        const inLine = [];
        const source = line.split(/(\uE000[0-9.]+\uE001)/).map(function (piece) {
          const owner = marks.fields.filter(function (g) { return g.tokens.indexOf(piece) !== -1; })[0];
          if (owner) { inLine.push(owner); return '(.*?)'; }
          return piece.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
        }).join('');
        if (!inLine.length) return;
        const found = new RegExp('^\\s*' + source + '\\s*$').exec(now[i]);
        if (!found) return;
        inLine.forEach(function (g, k) {
          // A long text marked as several paragraphs is left as stored.
          if (g.tokens.length === 1) set(values, g, found[k + 1].trim());
        });
      });
    });
  }

  // An Agenda section's activities can be added, moved and removed in the
  // page, so its list is rebuilt from the rows that are there now.
  function syncAgenda(node, values) {
    const rows = node.querySelectorAll('.bk-agenda-row');
    if (!rows.length || !Array.isArray(values.rows)) return;
    values.rows = Array.prototype.map.call(rows, function (r) {
      return {
        label: r.children[0] ? textOf(r.children[0], 'text') : '',
        details: r.children[1] ? textOf(r.children[1], 'textarea') : '',
      };
    });
  }

  // Returns the form values for the component in the page: the stored values
  // with every text replaced by what the page shows now.
  function readBack(doc, id, stored, node, ctx) {
    let values = Object.assign(BK.defaults(id), clone(stored));
    if (id === 'columns') return values;
    if (id === 'agenda-section') syncAgenda(node, values);
    for (let pass = 0; pass < 2; pass++) {
      const marks = mark(doc, id, values, ctx);
      const map = align(marks, node).map;
      // A list item the teacher deleted in the page has no element left.
      const gone = {};
      marks.fields.forEach(function (f) {
        if (!f.list || !f.parts.length) return;
        const k = f.list + '#' + f.index;
        const here = f.parts.some(function (el) { return map.has(el); });
        gone[k] = gone[k] === undefined ? !here : gone[k] && !here;
      });
      const drops = Object.keys(gone).filter(function (k) { return gone[k]; }).map(function (k) {
        const p = k.split('#');
        return { list: p[0], index: Number(p[1]) };
      }).sort(function (a, b) { return b.index - a.index; });
      let dropped = false;
      if (pass === 0) {
        drops.forEach(function (d) {
          const def = BK.components[id].fields.filter(function (f) { return f.key === d.list; })[0];
          if (values[d.list].length > (def ? def.min : 1)) { values[d.list].splice(d.index, 1); dropped = true; }
        });
      }
      if (dropped) continue;
      const pageEls = [];
      const cleanEls = [];
      marks.fields.forEach(function (f) {
        if (f.attr) return;
        f.parts.forEach(function (el, i) {
          if (map.has(el)) pageEls.push(map.get(el));
          const c = at(marks.pRoot, f.paths[i]);
          if (c) cleanEls.push(c);
        });
      });
      marks.fields.forEach(function (f) {
        if (!f.parts.length || f.shared) return;
        const inPage = f.parts.map(function (el) { return map.get(el); }).filter(Boolean);
        if (!inPage.length) return;
        const clean = f.paths.map(function (p) { return at(marks.pRoot, p); }).filter(Boolean);
        const now = readField(f, inPage, pageEls);
        // Unchanged text keeps its stored form, such as {course} in an address.
        if (now !== readField(f, clean, cleanEls)) set(values, f, now);
      });
      readShared(marks, map, values);
      break;
    }
    return values;
  }

  // Builds the component from `values`. `baseline` is what readBack returned
  // when the form was opened: a field the form did not change keeps the
  // page's own HTML, including bold, links and anything typed since.
  function rebuild(doc, id, values, baseline, node, ctx, children) {
    if (id === 'columns' || !baseline) return parse(doc, BK.render(id, values, ctx, children));
    const old = mark(doc, id, baseline, ctx);
    const lined = align(old, node);
    const fresh = mark(doc, id, values, ctx);
    const out = fresh.pRoot;
    fresh.fields.forEach(function (g) {
      if (g.attr || g.mixed || g.shared || !g.parts.length) return;
      const o = old.fields.filter(function (f) { return sameField(f, g); })[0];
      if (!o || o.attr || o.mixed || o.shared || o.parts.length !== g.parts.length) return;
      if (get(values, g) !== get(baseline, o)) return;
      g.paths.forEach(function (path, i) {
        const from = lined.map.get(o.parts[i]);
        const to = at(out, path);
        if (from && to) to.innerHTML = from.innerHTML;
      });
    });
    // Fields that share one element are carried over together, and only
    // when the form changed none of them.
    const sharedDone = new Set();
    fresh.fields.forEach(function (g) {
      if (!g.shared || g.attr || !g.parts.length) return;
      const o = old.fields.filter(function (f) { return sameField(f, g); })[0];
      if (!o || !o.shared || !o.parts.length || sharedDone.has(o.parts[0])) return;
      sharedDone.add(o.parts[0]);
      const group = old.fields.filter(function (f) { return f.shared && f.parts[0] === o.parts[0]; });
      const untouched = group.every(function (f) {
        const n = fresh.fields.filter(function (h) { return sameField(h, f); })[0];
        return n && get(values, n) === get(baseline, f);
      });
      const from = lined.map.get(o.parts[0]);
      const to = at(out, g.paths[0]);
      if (untouched && from && to) to.innerHTML = from.innerHTML;
    });
    // Fixed text the teacher changed, such as the cells of a table.
    lined.statics.forEach(function (x) {
      const to = at(out, x.path);
      if (to && sig(to) === x.sig && !to.children.length) to.innerHTML = x.node.innerHTML;
    });
    // Put back what the teacher added, in the same place where that place
    // still exists, and at the end of the component where it does not.
    const last = new Map();
    lined.extras.forEach(function (x) {
      const copy = x.node.cloneNode(true);
      const parent = at(out, x.parentPath);
      if (!parent || sig(parent) !== x.parentSig) { out.appendChild(copy); return; }
      const key = x.parentPath.join('.') + '@' + x.after;
      const anchor = last.get(key) || (x.after >= 0 ? parent.children[x.after] : null);
      if (anchor && anchor.parentNode === parent) parent.insertBefore(copy, anchor.nextSibling);
      else if (x.after < 0) parent.insertBefore(copy, parent.firstChild);
      else parent.appendChild(copy);
      last.set(key, copy);
    });
    return out;
  }

  function summary(el) {
    return el.textContent.replace(/\s+/g, ' ').trim() + ' | links ' + el.querySelectorAll('a[href]').length +
      ' | images ' + el.querySelectorAll('img').length + ' | components ' + el.querySelectorAll('[data-bk]').length;
  }

  // True when rebuilding with unchanged values would lose or add something:
  // the page holds content this file cannot place.
  function losesContent(doc, id, values, node, ctx, children) {
    const again = rebuild(doc, id, values, clone(values), node, ctx, children);
    return summary(again) !== summary(node);
  }

  BK.edit = { readBack: readBack, rebuild: rebuild, losesContent: losesContent };
})(typeof window !== 'undefined' ? window : globalThis);
/*
 * UMN Course Components: side panel.
 * Copied from the Blake Canvas Components project (version 0.14.1); see README.md.
 *
 * Runs on a Canvas page. When the page has a rich content editor, this code
 * shows a round icon near the top right. The icon shows or hides a panel
 * where a teacher picks a component, fills in its form and inserts the HTML
 * at the cursor. Undo and Redo call the editor's own undo history, so they
 * also undo and redo the teacher's typing.
 */
(function (root) {
  const BK = root.BK;
  if (!root.document || !BK || !BK.form) return;
  if (root.__bkPanelLoaded) return;
  root.__bkPanelLoaded = true;

  const doc = root.document;
  const el = BK.form.el;
  // Tampermonkey can run this script in a separate JavaScript environment
  // from the page. In that case `unsafeWindow` is the page's own window,
  // which is where Canvas keeps its editor object (tinymce).
  const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : root;
  // A build for another school sets BK.config; the Blake build sets none, so
  // every value below falls back to the Blake one.
  const CFG = BK.config || {};
  const TITLE = CFG.title || 'Blake Components';
  const KEY = CFG.storagePrefix || 'bk-';
  // Replaces the panel's blue with the build's own color.
  function tint(css) { return CFG.color ? css.replace(/#175788/g, CFG.color) : css; }
  if (root.console) root.console.info((CFG.logName || 'Blake Canvas Components') + ' ' + BK.version + ' loaded');
  const WIDTH = 340;
  const EASE = '.24s cubic-bezier(.2, .8, .2, 1)';
  const OUTLINE_STYLE_ID = 'bk-outline-style';
  // Added to the editor's document only. Canvas does not save it.
  // It outlines each component and shows its name in a small tag at the top
  // right, so a teacher can tell which component a part of the page belongs to.
  const OUTLINE_CSS = (function () {
    // Agenda activities are left out: a tag on every row would crowd the section.
    const ids = Object.keys(BK.components).filter(function (id) { return id !== 'agenda-row'; });
    const all = ids.map(function (id) { return '.bk-' + id; });
    let css =
      '.bk-columns, .bk-weeks, [data-bk-container] { outline: 1px dashed #8a6d00; outline-offset: 3px; }' +
      '.bk-col, [data-bk-slot] { outline: 1px dotted #9aa0a6; outline-offset: 1px; min-height: 24px; }' +
      all.join(', ') + ' { position: relative; outline: 1px dashed rgba(23, 87, 136, .5); outline-offset: 2px; }' +
      all.map(function (c) { return c + '::before'; }).join(', ') +
      ' { position: absolute; top: -17px; right: 0; z-index: 2; padding: 0 6px; background: #175788; color: #fff; ' +
      'font: 10px/15px -apple-system, BlinkMacSystemFont, sans-serif; letter-spacing: 0; border-radius: 3px; ' +
      'white-space: nowrap; pointer-events: none; }';
    ids.forEach(function (id) {
      css += '.bk-' + id + '::before { content: "' + BK.components[id].name.replace(/"/g, '') + '"; }';
    });
    return tint(css);
  })();

  const PANEL_CSS = tint([
    ':host { all: initial; }',
    '* { box-sizing: border-box; }',
    '.launch { position: fixed; top: 66px; right: 12px; z-index: 9998; width: 40px; height: 40px; display: flex; ' +
      'align-items: center; justify-content: center; background: #175788; color: #fff; border: 2px solid #fff; ' +
      'border-radius: 50%; box-shadow: 0 1px 5px rgba(0,0,0,.35); cursor: pointer; padding: 0; ' +
      'transition: right ' + EASE + ', background-color .15s, color .15s; }',
    '.launch:hover { transform: scale(1.06); }',
    '.launch.open { right: ' + (WIDTH + 12) + 'px; background: #fff; color: #175788; border-color: #175788; }',
    // The panel slides in from the right edge. While closed it is moved off
    // screen and made invisible, so keyboard focus cannot reach it.
    '.panel { position: fixed; top: 0; right: 0; bottom: 0; width: ' + WIDTH + 'px; z-index: 9999; display: flex; ' +
      'flex-direction: column; overflow: hidden; background: #fafbfc; border-left: 1px solid #b8bec6; color: #222; ' +
      "font: 14px/1.4 -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; box-shadow: -2px 0 8px rgba(0,0,0,.12); " +
      'transform: translateX(105%); visibility: hidden; transition: transform ' + EASE + ', visibility 0s linear .24s; }',
    '.panel.open { transform: none; visibility: visible; transition: transform ' + EASE + '; }',
    // A new view slides in from the right; going back slides in from the left.
    '@keyframes bk-fwd { from { opacity: 0; transform: translateX(28px); } }',
    '@keyframes bk-back { from { opacity: 0; transform: translateX(-28px); } }',
    '.body.slide-fwd { animation: bk-fwd .2s ease-out; }',
    '.body.slide-back { animation: bk-back .2s ease-out; }',
    '@media (prefers-reduced-motion: reduce) { .panel, .panel.open, .launch { transition: none; } ' +
      '.body.slide-fwd, .body.slide-back { animation: none; } }',
    '[hidden] { display: none !important; }',
    '.head { display: flex; align-items: center; padding: 10px 12px; background: #175788; color: #fff; }',
    '.head strong { margin-right: auto; font-size: 15px; }',
    '.head button { background: none; border: 1px solid rgba(255,255,255,.6); border-radius: 4px; color: #fff; ' +
      'font: inherit; font-size: 12px; cursor: pointer; padding: 3px 8px; margin-left: 6px; }',
    '.choice { display: flex; gap: 8px; align-items: flex-start; margin-bottom: 8px; font-size: 13px; }',
    '.choice input { margin-top: 3px; }',
    '.tools { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: #fff; border-bottom: 1px solid #d5d8dc; }',
    '.tools label { margin-left: auto; display: flex; align-items: center; gap: 5px; font-size: 12px; }',
    '.acts { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: #fff; border-bottom: 1px solid #d5d8dc; font-size: 12px; color: #444; }',
    '.acts .who { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.acts .who strong { color: #222; }',
    '.acts button { width: 28px; height: 26px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; }',
    '.acts button.danger { color: #a12622; }',
    '.note { margin: 0 0 8px; padding: 8px 10px; background: #eef4fa; border-left: 3px solid #175788; font-size: 12px; line-height: 1.4; color: #222; }',
    '.note.warn { background: #fbf1ef; border-left-color: #a12622; }',
    '.pick { margin-top: 4px; }',
    '.tabs { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }',
    '.tabs button[aria-pressed=true] { background: #175788; border-color: #175788; color: #fff; }',
    '.pick-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 7px 8px; margin-bottom: 4px; text-align: left; font: inherit; font-size: 13px; background: #fff; border: 1px solid #d5d8dc; border-radius: 5px; color: #222; cursor: pointer; overflow-wrap: anywhere; }',
    '.pick-item:hover, .pick-item:focus-visible { border-color: #175788; background: #f6f9fc; }',
    '.pick-item img { width: 44px; height: 44px; object-fit: cover; flex-shrink: 0; border-radius: 3px; background: #eceef1; }',
    '.pick-item small { display: block; font-size: 11px; color: #7a5b2f; }',
    '.mine { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }',
    '.mine.copy { margin: 0 0 12px; }',
    '.status { min-height: 18px; padding: 6px 12px 0; font-size: 12px; color: #2c5c2b; }',
    '.status.warn { color: #a12622; }',
    '.body { flex: 1; overflow-y: auto; padding: 10px 12px 16px; }',
    '.foot { padding: 10px 12px; background: #fff; border-top: 1px solid #d5d8dc; }',
    '.insert { width: 100%; padding: 10px; background: #175788; color: #fff; border: 0; border-radius: 6px; font: inherit; font-weight: 600; cursor: pointer; }',
    '.search { width: 100%; padding: 7px 10px; margin-bottom: 4px; font: inherit; border: 1px solid #b8bec6; ' +
      'border-radius: 6px; background: #fff; color: #222; }',
    '.group { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; margin: 14px 0 6px; }',
    '.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
    // A tile has two buttons: the wide one opens the form, the narrow "+"
    // inserts the component straight away with its starting content.
    '.tile { display: flex; min-width: 0; background: #fff; border: 1px solid #cfd4da; border-radius: 6px; overflow: hidden; ' +
      'transition: border-color .12s, box-shadow .12s, transform .12s; }',
    '.tile.wide { grid-column: 1 / -1; }',
    '.tile:hover, .tile:focus-within { border-color: #175788; box-shadow: 0 1px 4px rgba(23,87,136,.25); transform: translateY(-1px); }',
    '.tile-main { flex: 1 1 0%; min-width: 0; display: flex; align-items: center; gap: 8px; min-height: 46px; ' +
      'padding: 6px 4px 6px 8px; text-align: left; background: none; border: 0; font: inherit; font-size: 13px; ' +
      'line-height: 1.2; color: #222; cursor: pointer; }',
    '.tile-quick { flex: 0 0 26px; padding: 0; border: 0; border-left: 1px solid #e3e6ea; background: #f4f6f8; ' +
      'color: #175788; font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }',
    '.tile-quick:hover, .tile-quick:focus-visible { background: #175788; color: #fff; }',
    '.tile .ico { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; ' +
      'flex-shrink: 0; border-radius: 4px; color: #fff; font-size: 14px; }',
    '.tile small { display: block; color: #555; font-size: 11.5px; margin-top: 1px; }',
    '.empty { color: #555; font-size: 13px; margin: 14px 0; }',
    '.nav { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 12px; ' +
      'background: #eef3f8; border-bottom: 1px solid #d5d8dc; }',
    '.nav .quick { padding: 5px 12px; background: #175788; color: #fff; border: 0; border-radius: 5px; font: inherit; ' +
      'font-size: 13px; font-weight: 600; cursor: pointer; }',
    '.back { background: none; border: 0; padding: 0; color: #175788; font: inherit; font-weight: 600; cursor: pointer; }',
    'h2 { font-size: 15px; margin: 0 0 4px; }',
    'h3 { font-size: 13px; margin: 18px 0 8px; padding-top: 12px; border-top: 1px solid #d5d8dc; }',
    '.desc { margin: 0 0 12px; color: #555; font-size: 13px; }',
    '.field { margin-bottom: 10px; }',
    '.field > label { display: block; font-size: 12px; color: #444; margin-bottom: 3px; }',
    '.field input[type=text], .field textarea, .field select { width: 100%; padding: 6px 8px; font: inherit; ' +
      'border: 1px solid #b8bec6; border-radius: 4px; background: #fff; color: #222; }',
    '.field textarea { min-height: 70px; resize: vertical; }',
    '.field.toggle label { display: flex; gap: 6px; align-items: center; font-size: 13px; }',
    'fieldset { border: 1px solid #cfd4da; border-radius: 4px; margin: 0 0 8px; padding: 8px 10px 2px; background: #fff; }',
    'legend { font-size: 12px; font-weight: 600; padding: 0 4px; }',
    '.small { font: inherit; font-size: 12px; padding: 4px 10px; border: 1px solid #b8bec6; border-radius: 4px; background: #fff; color: #222; cursor: pointer; }',
    '.small:disabled { opacity: .45; cursor: default; }',
    '.list-head { display: flex; justify-content: space-between; align-items: center; margin: 12px 0 6px; font-size: 12px; font-weight: 600; }',
    '.item-foot { text-align: right; margin-bottom: 8px; }',
    '.swatches, .icons { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.swatch { width: 28px; height: 28px; padding: 0; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px #b8bec6; cursor: pointer; }',
    '.swatch[aria-pressed=true] { box-shadow: 0 0 0 2px #222; }',
    '.icon-opt { min-width: 30px; height: 30px; padding: 0 6px; border: 1px solid #b8bec6; border-radius: 4px; background: #fff; color: #222; font: inherit; font-size: 14px; cursor: pointer; }',
    '.icon-opt[aria-pressed=true] { background: #175788; border-color: #175788; color: #fff; }',
  ].join('\n'));

  const values = BK.allDefaults();

  // Saved in this browser, per teacher. `onEditor` decides what the panel
  // does when a page with an editor loads: 'open', 'closed' or 'last'.
  const SETTINGS_KEY = KEY + 'settings';
  const OPEN_KEY = KEY + 'panel-open';
  const settings = { onEditor: 'last', outlines: true };
  try {
    Object.assign(settings, JSON.parse(root.localStorage.getItem(SETTINGS_KEY) || '{}'));
  } catch (e) { /* storage blocked or unreadable: keep the defaults */ }
  function saveSettings() {
    try { root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* storage blocked */ }
  }

  // Symbol and color shown on each tile in the component list. The color
  // matches the color of the component on the page.
  const GREY = '#6b7280';
  const TILES = CFG.tiles || {
    homepage: ['⌂', BK.themes.blue.accent],
    assignment: ['✎', BK.themes.blue.accent],
    banner: ['▭', GREY],
    'resources-card': ['★', BK.themes.green.accent],
    'contact-card': ['?', BK.themes.tan.accent],
    week: ['▦', BK.themes.blue.accent],
    'current-unit': ['▶', BK.themes.blue.accent],
    'assignment-header': ['✎', BK.themes.blue.accent],
    overview: ['¶', BK.themes.blue.accent],
    'action-cards': ['▥', BK.themes.blue.accent],
    button: ['⬭', BK.themes.blue.accent],
    callout: ['!', BK.themes.tan.accent],
    'section-heading': ['H', BK.themes.blue.accent],
    'learning-targets': ['★', BK.themes.green.accent],
    'agenda-section': ['☰', BK.themes.blue.accent],
    'agenda-row': ['+', BK.themes.blue.accent],
    daily: ['▤', BK.themes.blue.accent],
    table: ['▦', BK.themes.blue.accent],
    collapsible: ['▾', BK.themes.blue.accent],
    image: ['▨', GREY],
    'image-text': ['▣', GREY],
    credits: ['©', GREY],
    card: ['▢', BK.themes.blue.accent],
    steps: ['1', BK.themes.blue.accent],
    todo: ['☐', BK.themes.tan.accent],
    columns: ['▯▯', GREY],
  };
  let filter = '';

  let view = { kind: 'home' };
  let open = false;
  let outlines = settings.outlines !== false;
  let ui = null;

  /* ---------- The Canvas editor ---------- */

  // Canvas's rich content editor is TinyMCE. Returns the editor the teacher
  // last used, or null when the page has no editor.
  function editor() {
    const t = page.tinymce;
    if (!t) return null;
    let ed = t.activeEditor;
    if (!ed && typeof t.get === 'function') {
      const all = t.get();
      ed = Array.isArray(all) ? all[0] : null;
    }
    if (!ed && t.editors) ed = t.editors[0];
    return ed && ed.getBody && ed.getBody() ? ed : null;
  }

  function context() {
    const m = root.location.pathname.match(/\/courses\/(\d+)/);
    return { origin: root.location.origin, courseId: m ? m[1] : '',
      // The test page sets BK_FAKE_PATH to stand in for a Canvas page address.
      path: page.BK_FAKE_PATH || root.location.pathname };
  }

  function applyOutlines() {
    const ed = editor();
    if (!ed) return;
    const d = ed.getDoc();
    if (!d || !d.head) return;
    let s = d.getElementById(OUTLINE_STYLE_ID);
    if (outlines && !s) {
      s = d.createElement('style');
      s.id = OUTLINE_STYLE_ID;
      s.textContent = OUTLINE_CSS;
      d.head.appendChild(s);
    } else if (!outlines && s) {
      s.remove();
    }
  }

  function emptyParagraph(ed) {
    const p = ed.getDoc().createElement('p');
    p.innerHTML = '<br data-mce-bogus="1">';
    return p;
  }

  // After rows are added, moved or removed: the first row of an Agenda
  // section has no line above it and every other row has one.
  function tidyAgendaRows(list) {
    if (!list || !list.classList || !list.classList.contains('bk-agenda-rows')) return;
    const rows = list.querySelectorAll('.bk-agenda-row');
    const plain = rows.length && rows[0].children[0] && rows[0].children[0].style.backgroundColor === 'transparent';
    Array.prototype.forEach.call(rows, function (r, i) {
      r.style.borderTop = i === 0 ? '' : plain ? '1px solid #333333' : '3px solid #ffffff';
    });
  }

  // Adds one activity to the Agenda section the cursor is in. The new row
  // goes below the row the cursor is in, or at the end of the section, and
  // takes the section's colors.
  function insertAgendaRow(ed, html, canMove) {
    const body = ed.getBody();
    let section = null;
    let row = null;
    if (canMove) {
      for (let n = ed.selection.getNode(); n && n !== body; n = n.parentElement) {
        if (!n.classList) continue;
        if (!row && n.classList.contains('bk-agenda-row')) row = n;
        if (n.classList.contains('bk-agenda-section')) section = n;
      }
    }
    const list = section && section.querySelector('.bk-agenda-rows');
    if (!list) return say('Click inside an Agenda section first, then insert the activity.', true);
    let added = null;
    ed.undoManager.transact(function () {
      const holder = ed.getDoc().createElement('div');
      holder.innerHTML = html;
      added = holder.firstElementChild;
      const model = list.querySelector('.bk-agenda-row');
      if (model && model.children.length === 2 && added.children.length === 2) {
        added.children[0].setAttribute('style', model.children[0].getAttribute('style') || '');
        added.children[1].setAttribute('style', model.children[1].getAttribute('style') || '');
      }
      list.insertBefore(added, row && row.parentNode === list ? row.nextSibling : null);
      tidyAgendaRows(list);
    });
    const target = added && added.querySelector('p');
    if (target && canMove) {
      ed.selection.setCursorLocation(target, 0);
      if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest' });
    }
    if (ed.nodeChanged) ed.nodeChanged();
    say('Added an activity to this section. Use Undo to take it out.');
    syncButtons();
  }

  function insert(html, name, id) {
    const ed = editor();
    if (!ed) return say('This page has no rich content editor.', true);
    if (ed.isHidden && ed.isHidden()) {
      return say('Switch the editor from HTML view back to rich content view, then insert.', true);
    }
    ed.focus();
    const body = ed.getBody();
    const canMove = ed.selection && ed.selection.getNode && ed.selection.setCursorLocation;

    if (id === 'agenda-row') return insertAgendaRow(ed, html, canMove);

    // A component goes in wherever the cursor is, including inside another
    // component. The one exception is a week: when the cursor is inside
    // Current Unit, find that unit so the week can join its list of weeks.
    let unit = null;
    if (canMove && id === 'week') {
      for (let n = ed.selection.getNode(); n && n !== body; n = n.parentElement) {
        if (n.classList && n.classList.contains('bk-current-unit')) unit = n;
      }
    }
    const weeks = id === 'week' && unit ? unit.querySelector('.bk-weeks') : null;

    // Tag the component's outer element so it can be found after insertion.
    const tagged = html.replace(/^<([a-z0-9]+)/i, '<$1 data-bk-new="1"');
    let added = null;
    let after = null;
    // One transaction, so one click on Undo removes the whole component.
    ed.undoManager.transact(function () {
      if (weeks) {
        // A week inserted from inside Current Unit goes to the top of that
        // unit's list of weeks.
        const spot = emptyParagraph(ed);
        weeks.insertBefore(spot, weeks.firstChild);
        ed.selection.setCursorLocation(spot, 0);
      }
      ed.insertContent(tagged);
      added = body.querySelector('[data-bk-new]');
      if (!added) return;
      added.removeAttribute('data-bk-new');
      if (weeks) return;
      // Make sure an empty paragraph sits directly below the component. An
      // existing empty paragraph is reused so repeated inserts do not stack
      // blank lines.
      const next = added.nextElementSibling;
      if (next && next.nodeName === 'P' && !next.textContent.trim() && !next.querySelector('img')) {
        after = next;
      } else {
        after = emptyParagraph(ed);
        added.parentNode.insertBefore(after, added.nextSibling);
      }
    });
    // Put the cursor in the paragraph below, so typing continues below the
    // component and not inside it. For a week added to Current Unit, put the
    // cursor in the new week's heading.
    const target = after || (weeks && added && added.querySelector('h4'));
    if (target && canMove) {
      ed.selection.setCursorLocation(target, 0);
      if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest' });
    }
    if (ed.nodeChanged) ed.nodeChanged();
    applyOutlines();
    say(weeks
      ? 'Added the week at the top of Current Unit. Use Undo to take it out.'
      : 'Inserted ' + name + '. Use Undo to take it out.');
    syncButtons();
  }

  // Puts an empty line directly above or below the component the cursor is
  // in and moves the cursor there, so a teacher can type or insert between two
  // components that touch. An agenda activity counts as part of its section.
  function addLine(where) {
    const ed = editor();
    if (!ed) return say('Open a page or assignment for editing first.', true);
    if (!ed.selection || !ed.selection.getNode) return say('Click in the page first.', true);
    const body = ed.getBody();
    let comp = null;
    for (let n = ed.selection.getNode(); n && n !== body; n = n.parentElement) {
      if (n.getAttribute && n.getAttribute('data-bk') && n.getAttribute('data-bk') !== 'agenda-row') { comp = n; break; }
    }
    if (!comp) return say('Click inside a component first. The line is added above or below that component.', true);
    const def = BK.components[comp.getAttribute('data-bk')];
    const name = def ? def.name : 'the component';
    let p = null;
    ed.undoManager.transact(function () {
      p = emptyParagraph(ed);
      comp.parentNode.insertBefore(p, where === 'above' ? comp : comp.nextSibling);
    });
    ed.selection.setCursorLocation(p, 0);
    if (p.scrollIntoView) p.scrollIntoView({ block: 'nearest' });
    if (ed.focus) ed.focus();
    if (ed.nodeChanged) ed.nodeChanged();
    say('Added an empty line ' + where + ' ' + name + '. Type there, or insert a component.');
    syncButtons();
  }

  /* ---------- Actions on the component the cursor is in ---------- */

  // The component the cursor is in: the closest one, so inside an Agenda
  // section this is the single activity, and inside a card it is the button.
  function currentComponent() {
    const ed = editor();
    if (!ed || !ed.selection || !ed.selection.getNode) return null;
    const body = ed.getBody();
    for (let n = ed.selection.getNode(); n && n !== body; n = n.parentElement) {
      if (n.getAttribute && n.getAttribute('data-bk')) return n;
    }
    return null;
  }

  function componentName(node) {
    const def = node && BK.components[node.getAttribute('data-bk')];
    return def ? def.name : 'component';
  }

  function isBlank(node) {
    return node.tagName === 'P' && node.textContent.trim() === '' && !node.querySelector('img, iframe');
  }

  function cursorInto(ed, node) {
    if (!node || !node.isConnected) return;
    const spot = node.querySelector('h2, h3, h4, summary, p, li, th, td, a') || node;
    ed.selection.setCursorLocation(spot, 0);
    if (node.scrollIntoView) node.scrollIntoView({ block: 'nearest' });
  }

  function act(what) {
    const ed = editor();
    if (!ed) return say('Open a page or assignment for editing first.', true);
    let node = currentComponent();
    if (!node) return say('Click inside a component first.', true);
    const parent = node.parentNode;
    const isRow = node.getAttribute('data-bk') === 'agenda-row';
    // Removing the only activity removes its whole section.
    if (what === 'delete' && isRow && parent.querySelectorAll('.bk-agenda-row').length === 1) {
      const section = parent.closest('.bk-agenda-section');
      if (section) return actOn(ed, section, section.parentNode, 'delete');
    }
    actOn(ed, node, parent, what);
  }

  function actOn(ed, node, parent, what) {
    const name = componentName(node);
    let message = '';
    let warn = false;
    let focus = node;
    ed.undoManager.transact(function () {
      if (what === 'up' || what === 'down') {
        // Empty lines are skipped, so one click always passes a visible neighbor.
        let other = what === 'up' ? node.previousElementSibling : node.nextElementSibling;
        while (other && isBlank(other)) other = what === 'up' ? other.previousElementSibling : other.nextElementSibling;
        if (!other) {
          message = name + ' is already ' + (what === 'up' ? 'first' : 'last') + ' here.';
          warn = true;
          return;
        }
        parent.insertBefore(node, what === 'up' ? other : other.nextSibling);
        message = 'Moved ' + name + ' ' + what + '.';
      } else if (what === 'duplicate') {
        const copy = node.cloneNode(true);
        parent.insertBefore(copy, node.nextSibling);
        focus = copy;
        message = 'Made a copy of ' + name + ' below it.';
      } else if (what === 'delete') {
        focus = node.nextElementSibling || node.previousElementSibling;
        parent.removeChild(node);
        if (!parent.firstElementChild) {
          focus = emptyParagraph(ed);
          parent.appendChild(focus);
        }
        message = 'Deleted ' + name + '. Use Undo to bring it back.';
      }
      tidyAgendaRows(parent);
    });
    if (!warn && focus) {
      if (focus.tagName === 'P') ed.selection.setCursorLocation(focus, 0);
      else cursorInto(ed, focus);
    }
    if (ed.focus) ed.focus();
    if (ed.nodeChanged) ed.nodeChanged();
    say(message, warn);
    syncButtons();
  }

  /* ---------- A teacher's own starting content ---------- */

  // Saved in this browser only. A component with saved content starts from
  // it in the form, in the + button and inside whole-page templates.
  const MINE_KEY = KEY + 'my-defaults';
  let mine = {};
  try { mine = JSON.parse(root.localStorage.getItem(MINE_KEY) || '{}') || {}; } catch (e) { mine = {}; }
  function saveMine() {
    try { root.localStorage.setItem(MINE_KEY, JSON.stringify(mine)); } catch (e) { /* storage blocked */ }
  }
  function startValues(id) {
    return mine[id] ? Object.assign(BK.defaults(id), JSON.parse(JSON.stringify(mine[id]))) : BK.defaults(id);
  }
  function templateStart(id) {
    const out = {};
    BK.templateParts(id).forEach(function (part) {
      if (part.key === part.component && mine[part.component]) out[part.key] = startValues(part.component);
    });
    return out;
  }
  Object.keys(mine).forEach(function (id) {
    if (BK.components[id]) values[id] = startValues(id);
  });

  // Panel tiles that change the page without inserting a component.
  const ACTIONS = [
    { name: 'Empty line above', group: 'Layout', icon: '↑',
      description: 'Adds an empty line above the component the cursor is in, so you can type or insert there.',
      run: function () { addLine('above'); } },
    { name: 'Empty line below', group: 'Layout', icon: '↓',
      description: 'Adds an empty line below the component the cursor is in, so you can type or insert there.',
      run: function () { addLine('below'); } },
  ];

  function undoRedo(which) {
    const ed = editor();
    if (!ed) return;
    ed.undoManager[which]();
    if (ed.nodeChanged) ed.nodeChanged();
    say(which === 'undo' ? 'Undid the last change.' : 'Redid the change.');
    syncButtons();
  }

  /* ---------- The panel ---------- */

  function say(text, warn) {
    ui.status.textContent = text || '';
    ui.status.className = 'status' + (warn ? ' warn' : '');
  }

  function syncButtons() {
    const ed = editor();
    const node = currentComponent();
    ui.who.textContent = '';
    if (node) ui.who.append('Selected: ', el('strong', { textContent: componentName(node) }));
    else ui.who.textContent = 'Click in a component to edit, move, copy or delete it';
    ui.actButtons.forEach(function (b) { b.disabled = !node; });
    ui.undo.disabled = !(ed && ed.undoManager.hasUndo());
    ui.redo.disabled = !(ed && ed.undoManager.hasRedo());
  }

  function go(next) {
    const direction = next.kind === 'home' || view.kind === 'picker' ? 'slide-back' : 'slide-fwd';
    view = next;
    say('');
    renderBody();
    ui.body.scrollTop = 0;
    // Restart the slide animation for the new view.
    ui.body.classList.remove('slide-fwd', 'slide-back');
    void ui.body.offsetWidth;
    ui.body.classList.add(direction);
  }

  // Inserts the component or page whose form is open, using the form's values.
  /* ---------- Editing a component already in the page ---------- */

  function plainText(node) {
    return node.textContent.replace(/\s+/g, ' ').trim();
  }

  // What is inside each column now, so an edited Columns row keeps it.
  function slotContents(node) {
    if (node.getAttribute('data-bk') !== 'columns') return undefined;
    return Array.prototype.filter.call(node.children, function (c) { return c.hasAttribute('data-bk-slot'); })
      .map(function (c) { return c.innerHTML; });
  }

  // Opens the form for the component the cursor is in, filled with the values
  // it was inserted with.
  function startEdit() {
    const ed = editor();
    if (!ed) return say('Open a page or assignment for editing first.', true);
    const inside = currentComponent();
    if (!inside) return say('Click inside a component first.', true);
    const body = ed.getBody();
    let node = inside;
    while (node && node !== body && !(node.getAttribute && node.getAttribute('data-bk-v'))) node = node.parentElement;
    if (!node || node === body) {
      return say('This ' + componentName(inside) + ' was inserted before editing was available, so its form cannot ' +
        'be reopened. Change its text in the page, or insert a new one.', true);
    }
    const id = node.getAttribute('data-bk');
    let stored = null;
    try { stored = JSON.parse(node.getAttribute('data-bk-v')); } catch (e) { stored = null; }
    if (!BK.components[id] || !stored || typeof stored !== 'object') {
      return say('The saved settings for this component could not be read. Change it in the page instead.', true);
    }
    // The form opens with the page's current text, not the text the
    // component was inserted with.
    const vals = BK.edit.readBack(ed.getDoc(), id, stored, node, context());
    const changed = BK.edit.losesContent(ed.getDoc(), id, vals, node, context(), slotContents(node));
    go({ kind: 'component', id: id, editing: node, values: vals, baseline: JSON.parse(JSON.stringify(vals)), changed: changed });
  }

  function updateCurrent() {
    const ed = editor();
    const node = view.editing;
    const name = BK.components[view.id].name;
    if (!ed || !node || !node.isConnected) {
      return say('That ' + name + ' is no longer in the page as it was. Click in it and choose Edit again.', true);
    }
    let fresh = null;
    ed.undoManager.transact(function () {
      fresh = BK.edit.rebuild(ed.getDoc(), view.id, view.values, view.baseline, node, context(), slotContents(node));
      node.parentNode.replaceChild(fresh, node);
      tidyAgendaRows(fresh.querySelector('.bk-agenda-rows'));
    });
    view.editing = fresh;
    view.baseline = JSON.parse(JSON.stringify(view.values));
    if (view.changed) { view.changed = false; renderBody(); }
    cursorInto(ed, fresh);
    if (ed.nodeChanged) ed.nodeChanged();
    say('Updated ' + name + '. Use Undo to go back.');
    syncButtons();
  }

  function insertCurrent() {
    if (view.editing) return updateCurrent();
    if (view.kind === 'template') {
      insert(BK.renderTemplate(view.id, values, context()), 'the ' + BK.templates[view.id].name + ' page');
    } else if (view.kind === 'component') {
      insert(BK.render(view.id, values[view.id], context()), BK.components[view.id].name, view.id);
    }
  }

  function renderHome() {
    const body = ui.body;
    const search = el('input', { type: 'text', className: 'search', placeholder: 'Search components', value: filter });
    search.setAttribute('aria-label', 'Search components');
    const list = el('div');
    body.append(search, list);

    function tile(kind, id, name, description, wide) {
      const look = TILES[id] || ['■', GREY];
      const ico = el('span', { className: 'ico', textContent: look[0] });
      ico.style.backgroundColor = look[1];
      ico.setAttribute('aria-hidden', 'true');
      const label = el('span', { textContent: name });
      if (wide && description) label.append(el('small', { textContent: description }));
      const main = el('button', { type: 'button', className: 'tile-main' }, [ico, label]);
      main.title = (description ? description + ' ' : '') + 'Click to set it up.';
      main.addEventListener('click', function () { go({ kind: kind, id: id }); });
      const quick = el('button', { type: 'button', className: 'tile-quick', textContent: '+' });
      quick.title = 'Insert ' + name + ' now, with its starting content';
      quick.setAttribute('aria-label', quick.title);
      quick.addEventListener('click', function () {
        if (kind === 'template') insert(BK.renderTemplate(id, templateStart(id), context()), 'the ' + name);
        else insert(BK.render(id, startValues(id), context()), name, id);
      });
      return el('div', { className: 'tile' + (wide ? ' wide' : '') }, [main, quick]);
    }

    // A tile that acts on the page at once. It has no form and no + button.
    function actionTile(a) {
      const ico = el('span', { className: 'ico', textContent: a.icon });
      ico.style.backgroundColor = GREY;
      ico.setAttribute('aria-hidden', 'true');
      const main = el('button', { type: 'button', className: 'tile-main' }, [ico, el('span', { textContent: a.name })]);
      main.title = a.description;
      main.addEventListener('click', a.run);
      return el('div', { className: 'tile' }, [main]);
    }

    function drawList() {
      list.textContent = '';
      const q = filter.trim().toLowerCase();
      const match = function (x) {
        return !q || (x.name + ' ' + (x.description || '') + ' ' + (x.group || '')).toLowerCase().indexOf(q) !== -1;
      };
      let shown = 0;
      const pages = Object.values(BK.templates).filter(match);
      if (pages.length) {
        const grid = el('div', { className: 'tiles' });
        pages.forEach(function (t) {
          grid.append(tile('template', t.id, t.name + ' page', 'Every component for this page, in order', true));
        });
        list.append(el('div', { className: 'group', textContent: 'Start a whole page' }), grid);
        shown += pages.length;
      }
      const groups = {};
      Object.values(BK.components).filter(match).concat(ACTIONS.filter(match)).forEach(function (c) {
        (groups[c.group] = groups[c.group] || []).push(c);
      });
      const order = CFG.groupOrder || ['Homepage', 'Assignment', 'Daily', 'Basic', 'Layout'];
      Object.keys(groups).sort(function (a, b) {
        return (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99);
      }).forEach(function (g) {
        const grid = el('div', { className: 'tiles' });
        groups[g].forEach(function (c) {
          grid.append(c.run ? actionTile(c) : tile('component', c.id, c.name, c.description, false));
        });
        list.append(el('div', { className: 'group', textContent: g + ' components' }), grid);
        shown += groups[g].length;
      });
      if (!shown) list.append(el('p', { className: 'empty', textContent: 'No components match "' + filter + '".' }));
    }

    search.addEventListener('input', function () { filter = search.value; drawList(); });
    drawList();
  }

  function renderForm() {
    const body = ui.body;
    const opts = { onChange: function () {}, onStructure: function () {
      const top = body.scrollTop;
      renderBody();
      body.scrollTop = top;
    }, pickLink: function (request) {
      go({ kind: 'picker', from: view, scroll: body.scrollTop, image: request.image, label: request.label, set: request.set });
    } };
    if (view.kind === 'template') {
      const tpl = BK.templates[view.id];
      body.append(el('h2', { textContent: tpl.name + ' page' }));
      BK.templateParts(view.id).forEach(function (part) {
        body.append(withCopy(part.component, values[part.key], BK.form.build(part.component, values[part.key], Object.assign({
          headingTag: 'h3', title: part.title, resetTo: function () { return BK.partDefaults(part); },
        }, opts))));
      });
    } else {
      if (view.editing) {
        const what = BK.components[view.id].name;
        body.append(el('p', { className: 'note', textContent:
          'You are editing the ' + what + ' that is already in the page. The form shows its current text. ' +
          'Update keeps formatting and links in any text you do not change here.' }));
        if (view.changed) {
          body.append(el('p', { className: 'note warn', textContent:
            'Something was added or changed inside this component that the form cannot keep exactly. ' +
            'After Update, check the component in the page. Undo reverses the update.' }));
        }
        body.append(withCopy(view.id, view.values, BK.form.build(view.id, view.values, opts)));
        return;
      }
      body.append(withCopy(view.id, values[view.id], BK.form.build(view.id, values[view.id], opts)));
      const id = view.id;
      const name = BK.components[id].name;
      const keep = el('button', { type: 'button', className: 'small', textContent: 'Save as my starting content' });
      keep.title = 'Saved in this browser. ' + name + ' will start with this content every time.';
      keep.addEventListener('click', function () {
        mine[id] = JSON.parse(JSON.stringify(values[id]));
        saveMine();
        renderBody();
        say('Saved. ' + name + ' now starts with this content in this browser.');
      });
      const row = el('div', { className: 'mine' }, [keep]);
      if (mine[id]) {
        const drop = el('button', { type: 'button', className: 'small', textContent: 'Forget my starting content' });
        drop.addEventListener('click', function () {
          delete mine[id];
          saveMine();
          values[id] = BK.defaults(id);
          renderBody();
          say(name + ' is back to its original starting content.');
        });
        row.append(drop);
      }
      body.append(row);
    }
  }

  /* ---------- Choosing a page, assignment, file or image from the course ---------- */

  // Reads a list from the Canvas API as the signed-in teacher. These are
  // read-only requests to the Canvas site the teacher is already on.
  const courseLists = {};
  function courseList(path) {
    if (courseLists[path]) return courseLists[path];
    const ctx = context();
    let request;
    if (typeof page.BK_FAKE_API === 'function') {
      request = Promise.resolve(page.BK_FAKE_API(path));
    } else if (!ctx.courseId) {
      request = Promise.reject(new Error('This page is not inside a course.'));
    } else {
      const all = [];
      const load = function (url, left) {
        return root.fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
          .then(function (res) {
            if (!res.ok) throw new Error('Canvas answered with error ' + res.status + '.');
            const next = /<([^>]+)>;\s*rel="next"/.exec(res.headers.get('Link') || '');
            return res.text().then(function (text) {
              Array.prototype.push.apply(all, JSON.parse(text.replace(/^while\(1\);/, '')));
              return next && left > 1 ? load(next[1], left - 1) : all;
            });
          });
      };
      request = load(ctx.origin + '/api/v1/courses/' + ctx.courseId + path, 5);
    }
    courseLists[path] = request;
    request.catch(function () { delete courseLists[path]; });
    return request;
  }

  // The saved content of one course page, read as the signed-in teacher.
  function pageBody(slug) {
    const ctx = context();
    if (typeof page.BK_FAKE_API === 'function') {
      return Promise.resolve(page.BK_FAKE_API('/pages/' + slug)).then(function (p) { return (p && p.body) || ''; });
    }
    return root.fetch(ctx.origin + '/api/v1/courses/' + ctx.courseId + '/pages/' + encodeURIComponent(slug),
      { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (res) {
      if (!res.ok) throw new Error('Canvas answered with error ' + res.status + '.');
      return res.text().then(function (text) { return JSON.parse(text.replace(/^while\(1\);/, '')).body || ''; });
    });
  }

  // A component whose definition has `copyFrom` (the step tracker) gets a
  // button in its form. The teacher picks a course page, the component reads
  // its own settings from that page's content, and the form shows them.
  function copyRow(id, target) {
    const spec = BK.components[id].copyFrom;
    if (!spec) return null;
    const b = el('button', { type: 'button', className: 'small', textContent: spec.label });
    b.addEventListener('click', function () {
      const from = view;
      go({ kind: 'picker', from: from, scroll: ui.body.scrollTop, image: false, only: 'Pages', copy: true,
        heading: spec.label, label: BK.components[id].name,
        set: function (value, item) {
          pageBody(item.slug).then(function (html) {
            // Parsed in a separate document, so the page's images do not load.
            const other = new root.DOMParser().parseFromString(html, 'text/html').body;
            const got = spec.read(other, context());
            if (!got) return say('"' + item.title + '" has nothing to copy for ' + BK.components[id].name + '.', true);
            Object.assign(target, got.values);
            if (view === from) {
              const top = ui.body.scrollTop;
              renderBody();
              ui.body.scrollTop = top;
            }
            say(got.message + (from.editing ? ' Choose Update to change the page.' : ''));
          }, function (err) {
            say('That page could not be read. ' + (err && err.message ? err.message : ''), true);
          });
        } });
    });
    return el('div', { className: 'mine copy' }, [b]);
  }
  // Puts the copy button above the first field of a built form.
  function withCopy(id, target, box) {
    const row = copyRow(id, target);
    if (row) box.insertBefore(row, box.querySelector('.field'));
    return box;
  }

  function pickerTabs(image) {
    const ctx = context();
    const base = ctx.origin + '/courses/' + ctx.courseId;
    const images = { name: 'Images', path: '/files?content_types[]=image&per_page=100&sort=updated_at&order=desc',
      item: function (f) { return { title: f.display_name, thumb: f.thumbnail_url, value: base + '/files/' + f.id + '/preview' }; } };
    if (image) return [images];
    return [
      { name: 'Pages', path: '/pages?per_page=100&sort=title',
        item: function (p) { return { title: p.title, value: p.html_url, slug: p.url, note: p.published === false ? 'Not published' : '' }; } },
      { name: 'Assignments', path: '/assignments?per_page=100&order_by=name',
        item: function (a) { return { title: a.name, value: a.html_url, note: a.published === false ? 'Not published' : '' }; } },
      { name: 'Files', path: '/files?per_page=100&sort=updated_at&order=desc',
        item: function (f) { return { title: f.display_name, value: base + '/files/' + f.id + '?wrap=1' }; } },
      { name: 'Course', fixed: [
        { title: 'Course home', value: '{course}' },
        { title: 'Modules', value: '{course}/modules' },
        { title: 'Assignments list', value: '{course}/assignments' },
        { title: 'Grades', value: '{course}/grades' },
        { title: 'Syllabus', value: '{course}/assignments/syllabus' },
        { title: 'Announcements', value: '{course}/announcements' },
      ] },
    ];
  }

  function renderPicker() {
    const body = ui.body;
    const tabs = pickerTabs(view.image).filter(function (t) { return !view.only || t.name === view.only; });
    let current = tabs[0];
    let query = '';
    body.append(el('h2', { textContent: view.heading || (view.image ? 'Choose a course image' : 'Choose from this course') }),
      el('p', { className: 'desc', textContent: 'For: ' + view.label }));
    const tabRow = el('div', { className: 'tabs' });
    const search = el('input', { type: 'text', className: 'search', placeholder: 'Search by name' });
    search.setAttribute('aria-label', 'Search by name');
    const list = el('div', { className: 'picks' });
    body.append(tabRow, search, list);

    function choose(item) {
      const request = view;
      go(request.from);
      ui.body.scrollTop = request.scroll || 0;
      say(request.copy ? 'Reading "' + item.title + '"…' : 'Filled in the address for "' + item.title + '".');
      request.set(item.value, item);
    }
    function draw(items) {
      list.textContent = '';
      const q = query.trim().toLowerCase();
      const shown = items.filter(function (i) { return !q || String(i.title || '').toLowerCase().indexOf(q) !== -1; });
      if (!shown.length) {
        list.append(el('p', { className: 'empty', textContent: items.length ? 'Nothing matches "' + query + '".' : 'This course has none.' }));
        return;
      }
      shown.forEach(function (i) {
        const kids = [];
        if (i.thumb) {
          const img = el('img', { src: i.thumb, alt: '' });
          img.loading = 'lazy';
          kids.push(img);
        }
        const text = el('span', { textContent: i.title || '(no name)' });
        if (i.note) text.append(el('small', { textContent: i.note }));
        kids.push(text);
        const b = el('button', { type: 'button', className: 'pick-item' }, kids);
        b.addEventListener('click', function () { choose(i); });
        list.append(b);
      });
    }
    function load() {
      Array.prototype.forEach.call(tabRow.children, function (b) {
        b.setAttribute('aria-pressed', String(b.textContent === current.name));
      });
      if (current.fixed) { draw(current.fixed); return; }
      const tab = current;
      list.textContent = '';
      list.append(el('p', { className: 'empty', textContent: 'Loading ' + tab.name.toLowerCase() + '…' }));
      courseList(tab.path).then(function (rows) {
        if (current !== tab || view.kind !== 'picker') return;
        tab.items = rows.map(tab.item);
        draw(tab.items);
      }, function (err) {
        if (current !== tab || view.kind !== 'picker') return;
        list.textContent = '';
        list.append(el('p', { className: 'empty', textContent:
          'The list could not be loaded. ' + (err && err.message ? err.message : '') +
          ' You can still paste an address into the form.' }));
      });
    }
    tabs.forEach(function (t) {
      const b = el('button', { type: 'button', className: 'small', textContent: t.name });
      b.addEventListener('click', function () { current = t; load(); });
      tabRow.append(b);
    });
    tabRow.hidden = tabs.length < 2;
    search.addEventListener('input', function () {
      query = search.value;
      draw(current.fixed || current.items || []);
    });
    load();
  }

  function renderSettings() {
    const body = ui.body;
    body.append(el('h2', { textContent: 'Settings' }),
      el('p', { className: 'desc', textContent: 'When I open a page that has an editor:' }));
    [
      ['open', 'Open this panel automatically'],
      ['closed', 'Keep this panel hidden until I click the icon'],
      ['last', 'Open it only if it was open the last time I used it'],
    ].forEach(function (o) {
      const radio = el('input', { type: 'radio', name: 'onEditor', value: o[0],
        checked: settings.onEditor === o[0] });
      radio.addEventListener('change', function () {
        settings.onEditor = o[0];
        saveSettings();
        say('Setting saved.');
      });
      body.append(el('label', { className: 'choice' }, [radio, o[1]]));
    });
    const box = el('input', { type: 'checkbox', checked: settings.outlines !== false });
    box.addEventListener('change', function () {
      settings.outlines = box.checked;
      saveSettings();
      outlines = box.checked;
      ui.outlineBox.checked = box.checked;
      applyOutlines();
      say('Setting saved.');
    });
    body.append(el('h3', { textContent: 'Layout outlines' }),
      el('label', { className: 'choice' }, [box, 'Show layout outlines when the panel opens']),
      el('p', { className: 'desc',
        textContent: 'These settings are saved in this browser only. The icon at the top right always shows or hides the panel.' }));
  }

  function renderBody() {
    ui.body.textContent = '';
    ui.foot.hidden = view.kind === 'home' || view.kind === 'settings' || view.kind === 'picker';
    ui.back.textContent = view.kind === 'picker' ? '← Back to the form' : '← All components';
    ui.nav.hidden = view.kind === 'home';
    ui.quick.hidden = view.kind === 'settings' || view.kind === 'picker';
    ui.quick.textContent = view.editing ? 'Update' : 'Insert';
    ui.insertBtn.textContent = view.editing ? 'Update in page' : 'Insert into page';
    if (view.kind === 'home') renderHome();
    else if (view.kind === 'settings') renderSettings();
    else if (view.kind === 'picker') renderPicker();
    else renderForm();
  }

  function setOpen(next) {
    open = next;
    ui.panel.classList.toggle('open', open);
    ui.panel.setAttribute('aria-hidden', String(!open));
    const label = (open ? 'Hide ' : 'Show ') + TITLE;
    ui.launch.classList.toggle('open', open);
    ui.launch.title = label;
    ui.launch.setAttribute('aria-label', label);
    ui.launch.setAttribute('aria-expanded', String(open));
    // Make room so the panel does not cover the page being edited.
    doc.documentElement.style.marginRight = open ? WIDTH + 'px' : '';
    try { root.localStorage.setItem(OPEN_KEY, open ? '1' : ''); } catch (e) { /* storage blocked */ }
    if (open) { applyOutlines(); syncButtons(); }
  }

  function build() {
    const host = el('div', { id: 'bk-panel-host' });
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.append(el('style', { textContent: PANEL_CSS }));

    const launch = el('button', { type: 'button', className: 'launch', hidden: true });
    launch.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">' +
      '<rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="11" y="2" width="7" height="7" rx="1.5"/>' +
      '<rect x="2" y="11" width="7" height="7" rx="1.5"/>' +
      '<path d="M14.5 11v7M11 14.5h7" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
    launch.addEventListener('click', function () { setOpen(!open); });

    const gear = el('button', { type: 'button', textContent: 'Settings' });
    gear.addEventListener('click', function () { go({ kind: 'settings' }); });
    const close = el('button', { type: 'button', textContent: 'Hide' });
    close.addEventListener('click', function () { setOpen(false); });

    const undo = el('button', { type: 'button', className: 'small', textContent: '↶ Undo' });
    const redo = el('button', { type: 'button', className: 'small', textContent: '↷ Redo' });
    undo.addEventListener('click', function () { undoRedo('undo'); });
    redo.addEventListener('click', function () { undoRedo('redo'); });

    const outlineBox = el('input', { type: 'checkbox', checked: outlines });
    outlineBox.addEventListener('change', function () { outlines = outlineBox.checked; applyOutlines(); });

    // Sits above the scrolling area, so it stays visible in a long form.
    const back = el('button', { type: 'button', className: 'back', textContent: '← All components' });
    back.addEventListener('click', function () { go(view.kind === 'picker' ? view.from : { kind: 'home' }); });
    // A second Insert button at the top of a form, so a teacher who wants the
    // component as it is does not have to reach the bottom of the panel.
    const quick = el('button', { type: 'button', className: 'quick', textContent: 'Insert' });
    quick.addEventListener('click', insertCurrent);
    const nav = el('div', { className: 'nav', hidden: true }, [back, quick]);

    const status = el('div', { className: 'status' });
    status.setAttribute('aria-live', 'polite');
    const body = el('div', { className: 'body' });

    const insertBtn = el('button', { type: 'button', className: 'insert', textContent: 'Insert into page' });
    insertBtn.addEventListener('click', insertCurrent);
    const foot = el('div', { className: 'foot', hidden: true }, [insertBtn]);

    // Actions on the component the cursor is in. `who` names that component.
    const who = el('span', { className: 'who', textContent: 'Click in a component' });
    function actButton(what, label, inner) {
      const b = el('button', { type: 'button', className: 'small' + (what === 'delete' ? ' danger' : '') });
      b.innerHTML = inner;
      b.title = label;
      b.setAttribute('aria-label', label);
      b.addEventListener('click', function () { if (what === 'edit') startEdit(); else act(what); });
      return b;
    }
    const TRASH = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" aria-hidden="true"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 8.5h6.6l.7-8.5M6.7 7v4M9.3 7v4"/></svg>';
    const COPY = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 3.5v-1h-8v8h1"/></svg>';
    const PENCIL = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linejoin="round" aria-hidden="true"><path d="M2.5 13.5l.6-3L10.6 3l2.4 2.4-7.5 7.5-3 .6zM9.2 4.4l2.4 2.4"/></svg>';
    const actButtons = [
      actButton('edit', 'Edit this component in its form', PENCIL),
      actButton('up', 'Move this component up', '↑'),
      actButton('down', 'Move this component down', '↓'),
      actButton('duplicate', 'Make a copy of this component', COPY),
      actButton('delete', 'Delete this component', TRASH),
    ];
    const acts = el('div', { className: 'acts' }, [who].concat(actButtons));

    const panel = el('div', { className: 'panel' }, [
      el('div', { className: 'head' }, [el('strong', { textContent: TITLE }), gear, close]),
      el('div', { className: 'tools' }, [undo, redo, el('label', {}, [outlineBox, 'Layout outlines'])]),
      acts,
      nav, status, body, foot,
    ]);
    panel.setAttribute('role', 'complementary');
    panel.setAttribute('aria-label', TITLE);

    shadow.append(launch, panel);
    doc.body.appendChild(host);
    // The page narrows in step with the panel sliding in.
    const still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still) doc.documentElement.style.transition = 'margin-right ' + EASE;
    ui = { quick: quick, nav: nav, launch: launch, outlineBox: outlineBox, panel: panel, undo: undo, redo: redo, status: status, body: body, foot: foot, back: back, insertBtn: insertBtn, who: who, actButtons: actButtons };
    renderBody();
  }

  // The editor loads after the page does, and Canvas can replace it without
  // a page reload, so check for it repeatedly.
  function tick() {
    const ed = editor();
    if (!ui) {
      if (!ed) return;
      build();
      let wasOpen = false;
      try { wasOpen = root.localStorage.getItem(OPEN_KEY) === '1'; } catch (e) { /* storage blocked */ }
      const startOpen = settings.onEditor === 'open' || (settings.onEditor === 'last' && wasOpen);
      // Set the remembered state back afterwards so a 'closed' setting does
      // not erase it.
      setOpen(startOpen);
      try { root.localStorage.setItem(OPEN_KEY, wasOpen || startOpen ? '1' : ''); } catch (e) { /* storage blocked */ }
    }
    // The icon and panel exist only while the page has an editor.
    if (!ed && open) setOpen(false);
    ui.launch.hidden = !ed;
    if (open) { applyOutlines(); syncButtons(); }
  }

  root.setInterval(tick, 700);
  tick();
})(typeof window !== 'undefined' ? window : globalThis);
