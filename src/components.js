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
