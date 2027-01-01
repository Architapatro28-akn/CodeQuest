import { useRef } from 'react';

/**
 * Lightweight, accessible monospace code editor with line numbers,
 * Tab 2-space indentation, and Ctrl/Cmd + Enter shortcut to run code.
 */
export function CodeEditor({
  id = 'code-editor',
  value,
  onChange,
  onRun,
  label = 'Code editor',
  minHeight = '300px',
}) {
  const gutterRef = useRef(null);
  const lines = (value || '').split('\n');

  const handleScroll = (event) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = event.target.scrollTop;
    }
  };

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && onRun) {
      event.preventDefault();
      onRun();
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      const target = event.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="editor-shell" style={{ minHeight }}>
      <div className="editor-gutter" ref={gutterRef} aria-hidden="true">
        {lines.map((_, idx) => (
          <span key={idx}>{idx + 1}</span>
        ))}
      </div>
      <textarea
        id={id}
        className="editor-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        aria-label={label}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
      />
    </div>
  );
}
