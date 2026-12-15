// Stores the whole workout log as one private JSON file in Vercel Blob.
// Every request must carry the sync code (SYNC_KEY) in the x-sync-key header.
// Writes send the etag they read; a mismatch returns 409 so the client merges and retries.
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { timingSafeEqual } from 'node:crypto';

const PATH = 'swole/data.json';

function authorized(key) {
  const want = Buffer.from(process.env.SYNC_KEY || '');
  const got = Buffer.from(String(key || ''));
  return want.length > 0 && got.length === want.length && timingSafeEqual(got, want);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: 'No Blob store is connected to this project yet.' });
    return;
  }
  if (!authorized(req.headers['x-sync-key'])) {
    res.status(401).json({ error: 'Wrong sync code.' });
    return;
  }
  try {
    if (req.method === 'GET') {
      const r = await get(PATH, { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) {
        res.status(200).json({ etag: null, data: null });
        return;
      }
      const text = await new Response(r.stream).text();
      res.status(200).json({ etag: r.blob.etag, data: JSON.parse(text) });
      return;
    }
    if (req.method === 'PUT') {
      const { etag, data } = req.body || {};
      if (!data || typeof data !== 'object') {
        res.status(400).json({ error: 'Missing data.' });
        return;
      }
      try {
        const r = await put(PATH, JSON.stringify(data), {
          access: 'private',
          contentType: 'application/json',
          addRandomSuffix: false,
          allowOverwrite: true,
          ...(etag ? { ifMatch: etag } : {}),
        });
        res.status(200).json({ etag: r.etag });
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError) {
          res.status(409).json({ error: 'Changed on another device.' });
          return;
        }
        throw e;
      }
      return;
    }
    res.setHeader('Allow', 'GET, PUT');
    res.status(405).json({ error: 'Method not allowed.' });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message ? e.message : e) });
  }
}
