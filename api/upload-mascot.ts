import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { angle = 'depan', dataUrl, isVector = false } = req.body;

    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'dataUrl is required' });
    }

    const validAngles = ['depan', 'samping', 'belakang'];
    const safeAngle = validAngles.includes(angle) ? angle : 'depan';

    let filename: string;
    let altFilename: string | null = null;

    if (isVector) {
      filename = 'mascot_vector.svg';
      altFilename = 'Depan.svg';
    } else {
      filename = `mascot_${safeAngle}.png`;
      if (safeAngle === 'depan') altFilename = 'Depan.png';
      else if (safeAngle === 'samping') altFilename = 'Samping.png';
      else if (safeAngle === 'belakang') altFilename = 'Belakang.png';
    }

    return res.json({
      success: true,
      filename,
      altFilename,
      dataUrl,
      message: 'Mascot uploaded successfully. Store this dataUrl in Firebase Storage or your preferred storage service.',
    });
  } catch (err: any) {
    console.error('[Upload Mascot API] Error:', err);
    return res.status(500).json({ error: err.message || 'Upload failed' });
  }
}