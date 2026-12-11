import katex from 'katex';

export function renderMathToHtml(text: string): string {
  if (!text) return '';

  // We parse block math $$...$$ first, then inline math $...$
  try {
    // 1. Block math: $$ ... $$
    let processed = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, equation) => {
      try {
        return `<div class="katex-block my-2 overflow-x-auto text-center py-1.5 px-3 bg-slate-900/60 rounded-md border border-slate-800/80 shadow-inner">${katex.renderToString(
          equation.trim(),
          {
            displayMode: true,
            throwOnError: false,
          }
        )}</div>`;
      } catch {
        return `<pre class="text-rose-400 text-xs">${equation}</pre>`;
      }
    });

    // 2. Inline math: $ ... $
    // Ensure we don't match accidental currency like $10 or empty $$
    processed = processed.replace(/(?<!\\)\$([^\$\n]+?)\$/g, (_, equation) => {
      try {
        return `<span class="katex-inline inline-block px-1 align-baseline font-serif">${katex.renderToString(
          equation.trim(),
          {
            displayMode: false,
            throwOnError: false,
          }
        )}</span>`;
      } catch {
        return `<code class="text-rose-400 text-xs">${equation}</code>`;
      }
    });

    // 3. Process newlines into <br />
    processed = processed.replace(/\n/g, '<br />');

    return processed;
  } catch {
    return text;
  }
}
