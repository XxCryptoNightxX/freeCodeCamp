'use strict';
module.exports = function webBridge(inspectWebSource) {
  let active = null;
  const surface = document.getElementById('surface');
  const learnerStyle = document.getElementById('learner-style');
  const allowedTags = new Set('H1 H2 H3 H4 H5 H6 P SPAN DIV SECTION ARTICLE MAIN NAV HEADER FOOTER ASIDE FIGURE FIGCAPTION IMG UL OL LI DL DT DD STRONG EM SMALL CODE PRE BLOCKQUOTE HR BR A FORM LABEL INPUT BUTTON TEXTAREA SELECT OPTION DATALIST DETAILS SUMMARY TABLE CAPTION THEAD TBODY TFOOT TR TH TD TIME PROGRESS METER FIELDSET LEGEND'.split(' '));
  const allowedAttributes = new Set('id class title alt role for type name value placeholder required disabled min max step checked selected open scope colspan rowspan datetime tabindex href src rows cols maxlength minlength list'.split(' '));
  const tell = message => parent.postMessage(message, '*');
  document.addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault(); });
  document.addEventListener('submit', event => event.preventDefault());
  function parseMarkup(markup) {
    const warning = inspectWebSource(markup, 'html');
    if (warning) throw new Error(warning);
    const parsed = new DOMParser().parseFromString(markup, 'text/html');
    for (const element of parsed.querySelectorAll('*')) {
      if (['HTML', 'HEAD', 'BODY'].includes(element.tagName)) continue;
      if (!allowedTags.has(element.tagName)) throw new Error('That element is not supported in this protected preview. Scripts and embedded pages are never rendered.');
      for (const attribute of [...element.attributes]) {
        const name = attribute.name.toLowerCase(), value = attribute.value.trim();
        if ((!allowedAttributes.has(name) && !/^aria-[a-z-]+$/.test(name) && !/^data-[a-z-]+$/.test(name)) || /^on/i.test(name)) throw new Error('That attribute is not allowed in this preview. Event handlers and inline styles were not applied.');
        if (name === 'href' && !/^#[A-Za-z][\w-]*$/.test(value)) throw new Error('Use an in-page #link here. External links and active URLs are blocked.');
        if (name === 'src' && (element.tagName !== 'IMG' || !/^data:image\/(png|gif|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value))) throw new Error('Images must use bundled PNG, GIF, JPEG, or WebP data. External images were not requested.');
      }
    }
    return [...parsed.body.childNodes].map(node => document.importNode(node, true));
  }
  const printable = value => {
    try { return (typeof value === 'string' ? value : JSON.stringify(value)).slice(0, 300); }
    catch { return String(value).slice(0, 300); }
  };
  function checkOne(check, code) {
    try {
      const element = check.selector ? surface.querySelector(check.selector) : null;
      let actual;
      switch (check.op) {
        case 'count': actual = surface.querySelectorAll(check.selector).length; break;
        case 'text': actual = element?.textContent.trim().replace(/\s+/g, ' ') ?? null; break;
        case 'attribute': actual = element?.getAttribute(check.name) ?? null; break;
        case 'booleanAttribute': actual = Boolean(element?.hasAttribute(check.name)); break;
        case 'style': case 'notStyle': actual = element ? getComputedStyle(element).getPropertyValue(check.name).trim() : null; break;
        case 'columns': actual = element ? getComputedStyle(element).gridTemplateColumns.split(/\s+/).length : 0; break;
        case 'fits': actual = Boolean(element && element.getBoundingClientRect().right <= surface.getBoundingClientRect().right + 1); break;
        case 'responsiveDirection': actual = element ? getComputedStyle(element).flexDirection : null; break;
        case 'sourceIncludes': actual = code.includes(check.expected); break;
        default: throw new Error('Unsupported preview check.');
      }
      const expected = check.op === 'responsiveDirection' ? (innerWidth <= check.expected.max ? check.expected.small : check.expected.large) : check.op === 'sourceIncludes' ? true : check.expected;
      // Browser zoom can quantize a thin outline to device pixels (for example 3px to 2.4px).
      const roundedOutline = check.op === 'style' && check.name === 'outline-width' && /^\d+(\.\d+)?px$/.test(actual) && Math.abs(parseFloat(actual) - parseFloat(expected)) < 0.8;
      const passed = check.op === 'notStyle' ? actual !== null && actual !== expected : roundedOutline || JSON.stringify(actual) === JSON.stringify(expected);
      const label = check.label || (check.op === 'sourceIncludes' ? 'Use ' + check.expected : (check.selector || 'Page') + ' · ' + (check.name || check.op));
      return {label, passed, actual: printable(actual), expected: printable(expected)};
    } catch (error) { return {label: check.label || 'Browser check', passed: false, actual: String(error.message).slice(0, 200), expected: printable(check.expected)}; }
  }
  function report() {
    if (!active) return;
    const results = active.checks.map(check => checkOne(check, active.code));
    tell({type: 'result', engine: 'web', id: active.id, results, logs: results.map(result => result.label + ': ' + result.actual), warning: null});
  }
  addEventListener('resize', () => { if (active) requestAnimationFrame(report); });
  surface.addEventListener('focusin', () => { if (active) requestAnimationFrame(report); });
  addEventListener('message', event => {
    if (event.source !== parent || !event.data || typeof event.data !== 'object') return;
    const data = event.data;
    if (data.type === 'ping') { tell({type:'web-ready'}); return; }
    if (data.type === 'stop') { active = null; return; }
    if (data.type !== 'render' || typeof data.id !== 'string' || !['html','css'].includes(data.language) || typeof data.code !== 'string' || data.code.length > 20000 || !Array.isArray(data.checks) || data.checks.length > 10) return;
    try {
      const warning = inspectWebSource(data.code, data.language);
      if (warning) throw new Error(warning);
      const nodes = parseMarkup(data.language === 'html' ? data.code : String(data.context || ''));
      active = null;
      surface.replaceChildren(...nodes);
      learnerStyle.textContent = data.language === 'css' ? data.code : '';
      active = {id:data.id, checks:data.checks, code:data.code};
      if (typeof data.focusSelector === 'string') surface.querySelector(data.focusSelector)?.focus();
      requestAnimationFrame(report);
    } catch (error) {
      active = null;
      tell({type:'result', engine:'web', id:data.id, error:'Preview blocked: ' + String(error.message).slice(0, 350), logs:[], results:[]});
    }
  });
  tell({type:'web-ready'});
};
