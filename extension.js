const vscode = require('vscode');

// A pane's gradient spans ROWS lines. Each line shows its own slice of it, so
// the light and the diagonal sheen run unbroken down the whole function.
const ROWS = 24;
const MAX_LINES = 20000;

// VS Code clips anything left of the text, so the glass fades in from that side.
const FADE = 'linear-gradient(90deg, rgba(0, 0, 0, 0.12), #000 44px)';

const LOOK = {
  day: {
    slab: 'linear-gradient(#FFFFFF, #D3E1E5 70%, #A9C3C9)',
    glass: 'linear-gradient(rgba(150, 205, 203, 0.34), rgba(178, 214, 216, 0.2) 30%, rgba(190, 220, 222, 0.16))',
    sheen:
      'linear-gradient(112deg, transparent 22%, rgba(255, 255, 255, 0.6) 22.1%, rgba(255, 255, 255, 0.05) 40%, transparent 40.1%, transparent 46%, rgba(255, 255, 255, 0.42) 46.1%, rgba(255, 255, 255, 0.05) 51%, transparent 51.1%)',
    light: 'linear-gradient(rgba(255, 172, 48, 0.42), rgba(255, 186, 84, 0.22) 24%, rgba(255, 205, 130, 0.13))',
    tube: '#FFA62B',
    line: 'linear-gradient(90deg, rgba(226, 132, 10, 0.22), rgba(245, 154, 35, 0.07) 45%, transparent 85%)',
    wash: 'linear-gradient(rgba(255, 172, 48, 0.03), transparent 20%)',
    foot: 'rgba(10, 125, 102, 0.3)'
  },
  dusk: {
    slab: 'linear-gradient(#86A9AE, #40646B 60%, #1A343B)',
    glass: 'linear-gradient(rgba(95, 196, 180, 0.15), rgba(95, 196, 180, 0.07) 30%, rgba(95, 196, 180, 0.05))',
    sheen:
      'linear-gradient(112deg, transparent 22%, rgba(190, 240, 236, 0.1) 22.1%, rgba(190, 240, 236, 0.015) 40%, transparent 40.1%, transparent 46%, rgba(190, 240, 236, 0.07) 46.1%, rgba(190, 240, 236, 0.01) 51%, transparent 51.1%)',
    light: 'linear-gradient(rgba(255, 146, 28, 0.27), rgba(255, 146, 28, 0.12) 26%, rgba(255, 146, 28, 0.06))',
    tube: '#FFB54D',
    line: 'linear-gradient(90deg, rgba(255, 181, 77, 0.2), rgba(255, 174, 66, 0.06) 45%, transparent 85%)',
    wash: 'linear-gradient(rgba(255, 158, 44, 0.02), transparent 20%)',
    foot: 'rgba(95, 196, 180, 0.32)'
  }
};

let pool = null; // { kind, get(key) }
let timer = null;
const cache = new WeakMap(); // document -> { version, panes }

function themeName() {
  const wb = vscode.workspace.getConfiguration('workbench');
  const kind = vscode.window.activeColorTheme.kind;
  if (vscode.workspace.getConfiguration('window').get('autoDetectColorScheme')) {
    const light = kind === vscode.ColorThemeKind.Light;
    return wb.get(light ? 'preferredLightColorTheme' : 'preferredDarkColorTheme') || '';
  }
  return wb.get('colorTheme') || '';
}

function makePool(kind, style) {
  const look = LOOK[kind];
  const types = new Map();
  return {
    kind,
    style,
    types,
    get(row, lit, first, last) {
      const key = [row, lit, first, last].join();
      if (!types.has(key)) {
        const at = `0 ${((row / (ROWS - 1)) * 100).toFixed(3)}% / 100% ${ROWS * 100}% no-repeat`;
        const layers = [];
        if (style === 'light') {
          if (first) layers.push(`${look.line} 0 0 / 100% 1px no-repeat`);
          layers.push(`${look.wash} ${at}`);
        } else {
          if (first) {
            layers.push(`${look.slab} 0 0 / 100% 3px no-repeat`);
            if (lit)
              layers.push(
                `linear-gradient(90deg, transparent 24px, ${look.tube} 24px, ${look.tube} 38%, transparent 38%, transparent 41%, ${look.tube} 41%, ${look.tube} 76%, transparent 76%) 0 3px / 100% 2px no-repeat`
              );
          }
          if (last) layers.push(`linear-gradient(${look.foot}, ${look.foot}) 0 100% / 100% 1px no-repeat`);
          layers.push(`${look.sheen} ${at}`);
          layers.push(`${lit ? look.light : look.glass} ${at}`);
        }
        types.set(
          key,
          vscode.window.createTextEditorDecorationType({
            isWholeLine: true,
            // Decorations have no gradient option, so the layers ride in on this value.
            backgroundColor: `transparent; background: ${layers.join(', ')}${style === 'panes' ? `; -webkit-mask-image: ${FADE}; mask-image: ${FADE}` : ''}`,
            rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed
          })
        );
      }
      return key;
    },
    dispose() {
      types.forEach((t) => t.dispose());
      types.clear();
    }
  };
}

// Python is read directly, so panes work with or without the Python extension
// and always include decorators.
function pythonPanes(doc) {
  const lines = [];
  let quote = null; // inside a triple-quoted string
  let depth = 0; // inside brackets
  for (let i = 0; i < doc.lineCount; i++) {
    const text = doc.lineAt(i).text;
    const continued = quote !== null || depth > 0;
    let j = 0;
    while (j < text.length) {
      const three = text.substr(j, 3);
      if (quote) {
        if (text[j] === '\\') {
          j += 2;
          continue;
        }
        if (three === quote) {
          quote = null;
          j += 3;
          continue;
        }
        j++;
        continue;
      }
      if (three === '"""' || three === "'''") {
        quote = three;
        j += 3;
        continue;
      }
      const ch = text[j];
      if (ch === '#') break;
      if (ch === '"' || ch === "'") {
        j++;
        while (j < text.length && text[j] !== ch) j += text[j] === '\\' ? 2 : 1;
        j++;
        continue;
      }
      if ('([{'.includes(ch)) depth++;
      else if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
      j++;
    }
    const trimmed = text.trim();
    lines.push({ text: trimmed, blank: !trimmed, continued, indent: text.length - text.trimStart().length });
  }
  const panes = [];
  const scan = (from, to, indent) => {
    const found = [];
    let i = from;
    while (i <= to) {
      const l = lines[i];
      if (l.blank || l.continued || l.indent !== indent || !/^(@|def\s|async\s+def\s|class\s)/.test(l.text)) {
        i++;
        continue;
      }
      const start = i;
      while (i <= to && (lines[i].blank || lines[i].continued || lines[i].text[0] === '@' || lines[i].text[0] === '#')) i++;
      if (i > to || !/^(def\s|async\s+def\s|class\s)/.test(lines[i].text)) {
        continue;
      }
      const isClass = lines[i].text.startsWith('class');
      let end = i;
      let k = i + 1;
      while (k <= to && (lines[k].blank || lines[k].continued || lines[k].indent > indent)) {
        if (!lines[k].blank) end = k;
        k++;
      }
      if (isClass) {
        const body = lines.slice(i + 1, end + 1).find((x) => !x.blank && !x.continued);
        const inner = body ? scan(i + 1, end, body.indent) : [];
        let headEnd = inner.length ? inner[0][0] - 1 : end;
        while (headEnd > start && lines[headEnd].blank) headEnd--;
        panes.push([start, headEnd], ...inner);
        i = k;
        continue;
      }
      if (indent === 0) panes.push([start, end]);
      else found.push([start, end]);
      i = k;
    }
    return found;
  };
  scan(0, lines.length - 1, 0);
  return panes;
}

async function symbolPanes(doc) {
  const K = vscode.SymbolKind;
  const symbols = await vscode.commands.executeCommand('vscode.executeDocumentSymbolProvider', doc.uri);
  const panes = [];
  const isFn = (s) => [K.Function, K.Method, K.Constructor].includes(s.kind);
  const walk = (list) => {
    for (const s of list) {
      if (!s.range) continue; // flat symbols carry no reliable extent
      const from = s.range.start.line;
      const to = s.range.end.line;
      if (isFn(s)) panes.push([from, to]);
      else if ([K.Class, K.Interface, K.Struct, K.Enum, K.Module, K.Namespace, K.Object].includes(s.kind)) {
        const kids = (s.children || []).filter(isFn).sort((a, b) => a.range.start.line - b.range.start.line);
        if (!kids.length) {
          if (to > from) panes.push([from, to]);
        } else {
          let head = kids[0].range.start.line - 1;
          while (head > from && !doc.lineAt(head).text.trim()) head--;
          if (head >= from) panes.push([from, head]);
          walk(kids);
        }
      }
    }
  };
  walk(symbols || []);
  panes.sort((a, b) => a[0] - b[0]);
  let reached = -1; // never draw two panes on one line
  return panes.filter(([a, b]) => (a > reached ? ((reached = b), true) : false));
}

async function panesFor(doc) {
  const hit = cache.get(doc);
  if (hit && hit.version === doc.version) return hit.panes;
  const version = doc.version;
  const panes = doc.languageId === 'python' ? pythonPanes(doc) : await symbolPanes(doc);
  if (panes.length) cache.set(doc, { version, panes }); // empty may just mean the language server is still starting
  return panes;
}

async function paint(editor) {
  const style = vscode.workspace.getConfiguration('glasshouse').get('style');
  const name = themeName();
  const on = style !== 'off' && name.startsWith('Glasshouse') && editor.document.lineCount <= MAX_LINES;
  if (!on) {
    if (pool) pool.types.forEach((t) => editor.setDecorations(t, []));
    return;
  }
  const doc = editor.document;
  const version = doc.version;
  const panes = await panesFor(doc);
  if (doc.version !== version) return; // a newer edit has its own repaint coming
  const kind = name.includes('Day') ? 'day' : 'dusk';
  if (!pool || pool.kind !== kind || pool.style !== style) {
    if (pool) pool.dispose();
    pool = makePool(kind, style);
  }
  const cursor = editor.selection.active.line;
  const byType = new Map();
  for (const [a, b] of panes) {
    const lit = cursor >= a && cursor <= b;
    if (style === 'light' && !lit) continue;
    for (let i = a; i <= b && i < doc.lineCount; i++) {
      const key = pool.get(Math.min(i - a, ROWS - 1), lit, i === a, i === b);
      if (!byType.has(key)) byType.set(key, []);
      byType.get(key).push(new vscode.Range(i, 0, i, 0));
    }
  }
  pool.types.forEach((type, key) => editor.setDecorations(type, byType.get(key) || []));
}

const paintAll = () => vscode.window.visibleTextEditors.forEach((e) => paint(e).catch(() => {}));
const later = (ms) => {
  clearTimeout(timer);
  timer = setTimeout(paintAll, ms);
};

exports.activate = (context) => {
  context.subscriptions.push(
    vscode.commands.registerCommand('glasshouse.toggleLight', () => {
      const s = vscode.workspace.getConfiguration('glasshouse');
      return s.update('style', s.get('style') === 'off' ? 'light' : 'off', vscode.ConfigurationTarget.Global);
    }),
    vscode.window.onDidChangeTextEditorSelection((e) => paint(e.textEditor).catch(() => {})),
    vscode.window.onDidChangeVisibleTextEditors(() => later(20)),
    vscode.workspace.onDidChangeTextDocument(() => later(120)),
    vscode.window.onDidChangeActiveColorTheme(() => later(20)),
    vscode.languages.onDidChangeDiagnostics(() => later(400)), // language server has caught up
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('glasshouse') || e.affectsConfiguration('workbench') || e.affectsConfiguration('window')) later(20);
    }),
    {
      dispose: () => {
        clearTimeout(timer);
        if (pool) pool.dispose();
        pool = null;
      }
    }
  );
  paintAll();
};
exports.deactivate = () => {};
