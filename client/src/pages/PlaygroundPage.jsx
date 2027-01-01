import { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import { CodeEditor } from '../components/challenges/CodeEditor.jsx';

const PRESETS = {
  greeting: {
    label: 'Welcome Card',
    html: `<main class="card">\n  <span class="badge">Live Sandbox</span>\n  <h1>Hello, CodeQuest!</h1>\n  <p>Edit the HTML, CSS, or JS tabs and click Run.</p>\n  <button id="greetBtn">Say Hi</button>\n  <p id="status"></p>\n</main>`,
    css: `body {\n  font-family: system-ui, sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: #f5f4f0;\n  color: #1c2633;\n}\n.card {\n  background: #fff;\n  padding: 2rem;\n  border-radius: 16px;\n  box-shadow: 0 12px 30px rgba(0,0,0,0.08);\n  max-width: 340px;\n  text-align: center;\n}\n.badge {\n  display: inline-block;\n  background: #e1f5f1;\n  color: #0e6f63;\n  font-size: 0.75rem;\n  font-weight: 700;\n  padding: 4px 10px;\n  border-radius: 99px;\n}\nbutton {\n  margin-top: 0.5rem;\n  background: #147a6e;\n  color: #fff;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  font-weight: 600;\n  cursor: pointer;\n}`,
    js: `const btn = document.getElementById('greetBtn');\nconst status = document.getElementById('status');\n\nbtn.addEventListener('click', () => {\n  status.textContent = 'Awesome! Your JavaScript ran safely.';\n  console.log('Button clicked at', new Date().toLocaleTimeString());\n});`,
  },
  counter: {
    label: 'Counter App',
    html: `<div class="box">\n  <h2>XP Counter</h2>\n  <p id="count">0</p>\n  <div class="row">\n    <button id="minus">-10</button>\n    <button id="plus">+10</button>\n  </div>\n</div>`,
    css: `body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; background: #141b24; color: #eef2f6; }\n.box { text-align: center; background: #1e2835; padding: 2rem 2.5rem; border-radius: 16px; }\n#count { font-size: 3rem; font-weight: 800; margin: 0.5rem 0 1.25rem; color: #f5b041; }\n.row { display: flex; gap: 0.75rem; justify-content: center; }\nbutton { background: #1aa392; color: #0c1619; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; }`,
    js: `let xp = 0;\nconst el = document.getElementById('count');\ndocument.getElementById('plus').onclick = () => { xp += 10; el.textContent = xp; console.log('XP:', xp); };\ndocument.getElementById('minus').onclick = () => { xp = Math.max(0, xp - 10); el.textContent = xp; console.log('XP:', xp); };`,
  },
  grid: {
    label: 'CSS Grid',
    html: `<section class="grid">\n  <div>Card 1</div>\n  <div>Card 2</div>\n  <div>Card 3</div>\n  <div>Card 4</div>\n</section>`,
    css: `body { font-family: system-ui, sans-serif; padding: 1.5rem; margin: 0; background: #f8f7f3; }\n.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; }\n.grid div { background: #147a6e; color: white; padding: 2rem 1rem; border-radius: 12px; font-weight: 700; text-align: center; }`,
    js: `console.log('Resize the preview or tweak minmax(120px, 1fr)!');`,
  },
};

function buildSrcDoc(html, css, js) {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>${css}</style>
  </head>
  <body>
    ${html}
    <script>
      (function () {
        const send = (type, args) => {
          parent.postMessage({ source: 'codequest-playground', type, text: args.map((a) => {
            try { return typeof a === 'object' ? JSON.stringify(a) : String(a); } catch { return String(a); }
          }).join(' ') }, '*');
        };
        console.log = (...args) => send('log', args);
        console.warn = (...args) => send('warn', args);
        console.error = (...args) => send('error', args);
        window.onerror = (msg) => send('error', [msg]);
      })();
      try {
        ${js}
      } catch (err) {
        console.error(err.message);
      }
    </script>
  </body>
</html>`;
}

export function PlaygroundPage() {
  const [presetKey, setPresetKey] = useState('greeting');
  const [activeTab, setActiveTab] = useState('html');
  const [html, setHtml] = useState(PRESETS.greeting.html);
  const [css, setCss] = useState(PRESETS.greeting.css);
  const [js, setJs] = useState(PRESETS.greeting.js);
  const [runVersion, setRunVersion] = useState(1);
  const [logs, setLogs] = useState([]);

  const srcDoc = useMemo(() => buildSrcDoc(html, css, js), [runVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onMessage = (event) => {
      if (event.data?.source !== 'codequest-playground') return;
      setLogs((prev) => [...prev.slice(-39), { type: event.data.type, text: event.data.text }]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleRun = () => {
    setLogs([]);
    setRunVersion((v) => v + 1);
  };

  const handleSelectPreset = (key) => {
    setPresetKey(key);
    setHtml(PRESETS[key].html);
    setCss(PRESETS[key].css);
    setJs(PRESETS[key].js);
    setLogs([]);
    setRunVersion((v) => v + 1);
  };

  const currentValue = activeTab === 'html' ? html : activeTab === 'css' ? css : js;
  const setCurrentValue = activeTab === 'html' ? setHtml : activeTab === 'css' ? setCss : setJs;

  return (
    <section className="page-section" style={{ paddingTop: 'var(--space-6)' }}>
      <div className="container workspace-container">
        <div className="page-header" style={{ marginBottom: 'var(--space-5)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>Coding Playground</h1>
            <p className="text-secondary" style={{ marginTop: '0.35rem', fontSize: 'var(--text-sm)' }}>
              Experiment freely with HTML, CSS, and JavaScript inside a sandboxed preview frame.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {Object.entries(PRESETS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                className={presetKey === key ? 'btn btn-primary' : 'btn btn-secondary'}
                onClick={() => handleSelectPreset(key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="playground-grid">
          <div className="editor-card">
            <div className="editor-toolbar">
              <div className="playground-tabs" role="tablist" aria-label="Code files">
                {['html', 'css', 'js'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    id={`playground-tab-${tab}`}
                    aria-selected={activeTab === tab}
                    className={`playground-tab${activeTab === tab ? ' active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === 'html' ? 'index.html' : tab === 'css' ? 'styles.css' : 'script.js'}
                  </button>
                ))}
              </div>

              <div className="editor-toolbar-actions">
                <button type="button" id="playground-reset-btn" className="copy-btn" onClick={() => handleSelectPreset(presetKey)}>
                  <RotateCcw size={13} /> Reset
                </button>
                <button type="button" id="playground-run-btn" className="btn-editor-run" onClick={handleRun}>
                  <Play size={13} /> Run
                </button>
              </div>
            </div>

            <CodeEditor
              id="playground-code-editor"
              value={currentValue}
              onChange={setCurrentValue}
              onRun={handleRun}
              label={`${activeTab.toUpperCase()} editor`}
              minHeight="400px"
            />
          </div>

          <div className="playground-preview-col">
            <div className="card preview-card">
              <div className="preview-header">
                <span className="mono" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>Live preview</span>
                <span className="tag tag-neutral">Sandboxed iframe</span>
              </div>
              <iframe
                key={runVersion}
                title="CodeQuest playground preview"
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="preview-iframe"
              />
            </div>

            <div className="card playground-console">
              <div className="preview-header">
                <span className="mono" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Terminal size={13} /> Console
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ minHeight: '28px', padding: '0 8px', fontSize: '0.75rem' }}
                  onClick={() => setLogs([])}
                >
                  Clear
                </button>
              </div>
              <div className="playground-console-body mono">
                {logs.length === 0 ? (
                  <span className="text-muted">Console logs from your script appear here.</span>
                ) : (
                  logs.map((entry, idx) => (
                    <div key={idx} className={`console-line console-${entry.type}`}>
                      {entry.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
