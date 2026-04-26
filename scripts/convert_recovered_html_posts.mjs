import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import TurndownService from 'turndown';

const files = process.argv.slice(2);

if (files.length === 0) {
  console.error('Usage: node scripts/convert_recovered_html_posts.mjs <file...>');
  process.exit(1);
}

const turndown = new TurndownService({
  codeBlockStyle: 'fenced',
  headingStyle: 'atx',
  bulletListMarker: '-',
});

function escapeTableCell(text) {
  return text.replace(/\|/g, '\\|').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
}

function getNodeText(node) {
  if (!node) return '';
  if (node.nodeType === 3) return node.nodeValue ?? '';
  if (!node.childNodes) return '';
  return Array.from(node.childNodes)
    .map((child) => getNodeText(child))
    .join('');
}

turndown.addRule('table', {
  filter(node) {
    return node.nodeName === 'TABLE';
  },
  replacement(_content, node) {
    const rows = Array.from(node.querySelectorAll('tr')).map((row) =>
      Array.from(row.children).map((cell) => escapeTableCell(getNodeText(cell)))
    );
    if (rows.length === 0) return '\n';

    const header =
      node.querySelector('thead tr') !== null
        ? rows[0]
        : rows[0].map((_, index) => `列${index + 1}`);
    const bodyRows = node.querySelector('thead tr') !== null ? rows.slice(1) : rows;
    const separator = header.map(() => '---');

    const lines = [
      `| ${header.join(' | ')} |`,
      `| ${separator.join(' | ')} |`,
      ...bodyRows.map((row) => {
        const padded = header.map((_, index) => row[index] ?? '');
        return `| ${padded.join(' | ')} |`;
      }),
    ];

    return `\n\n${lines.join('\n')}\n\n`;
  },
});

turndown.addRule('video', {
  filter(node) {
    return node.nodeName === 'VIDEO';
  },
  replacement(_content, node) {
    const src = node.getAttribute('src');
    if (!src) return '';
    return `\n\n<video src="${src}" width="100%" height="auto" controls></video>\n\n`;
  },
});

turndown.addRule('emptyParagraph', {
  filter(node) {
    return node.nodeName === 'P' && getNodeText(node).trim() === '' && !node.querySelector('img, video');
  },
  replacement() {
    return '\n';
  },
});

for (const file of files) {
  const abs = resolve(file);
  const raw = readFileSync(abs, 'utf8');
  const frontmatterEnd = raw.indexOf('\n---\n', 4);
  if (frontmatterEnd === -1) {
    throw new Error(`Missing frontmatter delimiter: ${file}`);
  }

  const frontmatter = raw.slice(0, frontmatterEnd + 5);
  const body = raw.slice(frontmatterEnd + 5).trim();

  if (!body.startsWith('<')) {
    console.log(`Skip ${file}: body is already markdown`);
    continue;
  }

  let markdown = turndown.turndown(body);
  markdown = markdown
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

  writeFileSync(abs, `${frontmatter}\n${markdown}\n`);
  console.log(`Converted ${file}`);
}
