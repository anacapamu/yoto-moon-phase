// Prints the mediaUrl to use as MEDIA_URL when creating the card.
// Usage A (remote URL):
//   YOTO_ACCESS_TOKEN=... COVER_IMAGE_URL=https://.../cover.png npm run yoto:cover
// Usage B (local file):
//   YOTO_ACCESS_TOKEN=... COVER_IMAGE_PATH=./art/cover.png npm run yoto:cover

import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fail, optionalEnv, requireAccessToken, yotoApi } from './lib/yoto.js';

const CONTENT_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const token = requireAccessToken();
const imageUrl = optionalEnv('COVER_IMAGE_URL');
const imagePath = optionalEnv('COVER_IMAGE_PATH');
if (!imageUrl && !imagePath) fail('Provide COVER_IMAGE_URL or COVER_IMAGE_PATH');

const query = new URLSearchParams({
  coverType: optionalEnv('COVER_TYPE') ?? 'myo',
  autoconvert: optionalEnv('AUTOCONVERT') ?? 'true',
});
const request = { token, action: 'Upload', method: 'POST' };

if (imageUrl) {
  query.set('imageUrl', imageUrl);
} else {
  const type = CONTENT_TYPES[extname(imagePath).toLowerCase()] ?? 'application/octet-stream';
  request.headers = { 'Content-Type': type };
  request.body = await readFile(imagePath);
}

const result = await yotoApi(`/media/coverImage/user/me/upload?${query}`, request);
const { mediaUrl, mediaId } = result?.coverImage ?? {};

if (mediaUrl) {
  console.log('mediaUrl:', mediaUrl);
  if (mediaId) console.log('mediaId:', mediaId);
} else {
  console.log(result);
}
