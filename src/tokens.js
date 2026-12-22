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
