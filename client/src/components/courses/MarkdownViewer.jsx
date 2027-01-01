/**
 * Safe, lightweight Markdown renderer built with pure React elements
 * (never uses dangerouslySetInnerHTML, so content cannot introduce XSS).
 *
 * Supports: headings (#, ##, ###), fenced code blocks (```), bullet lists (- ),
 * bold (**text**), inline code (`code`), and paragraphs.
 */
function renderInline(text, keyPrefix) {
  const parts = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`')) {
      parts.push(
        <code key={`${keyPrefix}-code-${idx++}`} className="md-inline-code">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**')) {
      parts.push(<strong key={`${keyPrefix}-strong-${idx++}`}>{token.slice(2, -2)}</strong>);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function MarkdownViewer({ content = '' }) {
  const normalized = content.replace(/\\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim() || 'code';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing ```
      blocks.push(
        <div key={`block-${blocks.length}`} className="md-code-block">
          <div className="md-code-lang">{lang}</div>
          <pre>
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Headings (render # as h2 inside LessonPage so there is always a single page h1)
    if (line.startsWith('### ')) {
      blocks.push(<h4 key={`block-${blocks.length}`}>{renderInline(line.slice(4), `h4-${i}`)}</h4>);
      i += 1;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push(<h3 key={`block-${blocks.length}`}>{renderInline(line.slice(3), `h3-${i}`)}</h3>);
      i += 1;
      continue;
    }
    if (line.startsWith('# ')) {
      blocks.push(<h2 key={`block-${blocks.length}`}>{renderInline(line.slice(2), `h2-${i}`)}</h2>);
      i += 1;
      continue;
    }

    // Unordered list
    if (line.trim().startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`block-${blocks.length}`} className="md-list">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `li-${i}-${idx}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].startsWith('#') &&
      !lines[i].trim().startsWith('- ')
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`block-${blocks.length}`}>{renderInline(paraLines.join(' '), `p-${i}`)}</p>,
    );
  }

  return <div className="md-body">{blocks}</div>;
}
