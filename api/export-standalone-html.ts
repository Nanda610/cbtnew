import type { VercelRequest, VercelResponse } from '@vercel/node';
import fs from 'fs';
import path from 'path';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const snapshot = req.body?.snapshot || {};

    const distDir = path.resolve(process.cwd(), 'dist');
    const assetsDir = path.join(distDir, 'assets');

    if (!fs.existsSync(distDir)) {
      return res.status(500).json({ error: 'Build output not found. Run npm run build first.' });
    }

    const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

    let cssBlocks = '';
    let jsBlocks = '';

    if (fs.existsSync(assetsDir)) {
      const files = fs.readdirSync(assetsDir);
      for (const file of files) {
        const fullPath = path.join(assetsDir, file);
        if (file.endsWith('.css')) {
          const cssContent = fs.readFileSync(fullPath, 'utf-8');
          cssBlocks += `<style data-bundle="${file}">\n${cssContent}\n</style>\n`;
        } else if (file.endsWith('.js')) {
          const jsContent = fs.readFileSync(fullPath, 'utf-8');
          const safeJs = jsContent.replace(/<\/script>/gi, '<\\/script>');
          jsBlocks += `<script type="module" data-bundle="${file}">\n${safeJs}\n</script>\n`;
        }
      }
    }

    const snapshotScript = `
<script>
  window.__CBT_STANDALONE_SNAPSHOT__ = ${JSON.stringify(snapshot)};
  window.__CBT_STANDALONE_MODE__ = true;
  window.__CBT_EXPORT_TIMESTAMP__ = '${new Date().toISOString()}';
  console.log('[Standalone CBT] Snapshot loaded:', Object.keys(window.__CBT_STANDALONE_SNAPSHOT__));
</script>
`;

    const standaloneHtml = indexHtml
      .replace('</head>', `${cssBlocks}</head>`)
      .replace('</body>', `${snapshotScript}${jsBlocks}</body>`)
      .replace(/<script type="module" src="\/assets\/index-[^"]+\.js"><\/script>/, '')
      .replace(/<link rel="stylesheet" crossorigin href="\/assets\/index-[^"]+\.css">/, '');

    const filename = `CBT_Standalone_${new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-')}.html`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(standaloneHtml);
  } catch (err: any) {
    console.error('[Export Standalone HTML] Error:', err);
    return res.status(500).json({ error: err.message || 'Export failed' });
  }
}