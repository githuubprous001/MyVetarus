// ============================================================
// markdown.js — Minimal Markdown renderer for chat
// پشتیبانی: # headers, **bold**, *italic*, `code`, ```blocks```,
//           - lists, 1. lists, [links](url), line breaks
// ============================================================

export function renderMarkdown(text) {
  if (!text) return '';

  // 1) Escape HTML
  let html = String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2) Code blocks (بالاترین اولویت)
  const codeBlocks = [];
  html = html.replace(/```([a-z0-9]*)\n?([\s\S]*?)```/gi, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(
      `<pre class="md-pre"${lang ? ` data-lang="${lang}"` : ''}><code>${code.replace(/\n$/, '')}</code></pre>`
    );
    return `\u0001CODE${idx}\u0001`;
  });

  // 3) Inline code
  html = html.replace(/`([^`\n]+?)`/g, '<code class="md-code">$1</code>');

  // 4) Headers
  html = html.replace(/^###### (.+)$/gm, '<h6 class="md-h6">$1</h6>');
  html = html.replace(/^##### (.+)$/gm, '<h5 class="md-h5">$1</h5>');
  html = html.replace(/^#### (.+)$/gm, '<h4 class="md-h4">$1</h4>');
  html = html.replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>');

  // 5) Bold + italic
  html = html.replace(/\*\*\*([^*]+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');

  // 6) Links
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)"'<>]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // 7) Block-level: lists + paragraphs
  html = renderBlockStructure(html);

  // 8) بازگرداندن code blockها
  for (let i = 0; i < codeBlocks.length; i++) {
    html = html.replace(`\u0001CODE${i}\u0001`, () => codeBlocks[i]);
  }

  return html;
}

function renderBlockStructure(html) {
  const lines = html.split('\n');
  const out = [];
  let listType = null;

  const closeList = () => {
    if (listType) {
      out.push(listType === 'ul' ? '</ul>' : '</ol>');
      listType = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine;

    // خطوط خالی
    if (!line.trim()) {
      closeList();
      continue;
    }

    // headers — بسته کن لیست رو
    if (/^<h[1-6]/.test(line.trim())) {
      closeList();
      out.push(line);
      continue;
    }

    // code block (یا جایگزین آن: نباید داخل <p> بیفتد)
    if (/^<pre/.test(line.trim()) || /^\u0001CODE\d+\u0001$/.test(line.trim())) {
      closeList();
      out.push(line);
      continue;
    }

    // لیست نامرتب
    const ulMatch = line.match(/^\s*[-*] (.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        closeList();
        out.push('<ul class="md-ul">');
        listType = 'ul';
      }
      out.push(`<li>${ulMatch[1]}</li>`);
      continue;
    }

    // لیست مرتب
    const olMatch = line.match(/^\s*\d+\. (.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        closeList();
        out.push('<ol class="md-ol">');
        listType = 'ol';
      }
      out.push(`<li>${olMatch[1]}</li>`);
      continue;
    }

    // پاراگراف
    closeList();
    out.push(`<p>${line}</p>`);
  }

  closeList();
  return out.join('\n');
}