import fs from 'node:fs/promises';

export let savedComments = null;
try {
  savedComments = JSON.parse(await fs.readFile(new URL('./comments-config.json', import.meta.url), 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

export const reference = await fs.readFile(new URL('./projectDashboard.html', import.meta.url), 'utf8');
export const design = await fs.readFile(new URL('./newsletter-design.css', import.meta.url), 'utf8');
