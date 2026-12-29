import { basename } from 'node:path';

// Return the filename so component tests can distinguish the rendered icons.
export async function load(url, context, nextLoad) {
  if (!url.endsWith('.svg')) {
    return nextLoad(url, context);
  }

  return {
    format: 'module',
    source: 'export default ' + JSON.stringify(basename(url)),
    shortCircuit: true,
  };
}
