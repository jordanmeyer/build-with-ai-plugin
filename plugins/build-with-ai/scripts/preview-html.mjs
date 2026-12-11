export const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.csv': 'text/csv', '.txt': 'text/plain',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

export function phonePreview(src) {
  return `<!doctype html><title>Phone-width preview</title><style>body{margin:0;background:#eee}iframe{display:block;width:min(390px,100%);height:min(844px,100vh);margin:auto;border:0;background:white}</style><iframe title="Interactive phone-width preview" src="${src}"></iframe>`;
}
