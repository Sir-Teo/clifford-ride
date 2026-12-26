// Bound both the initial request and body download. Optional assets can then
// fall back to the built-in geometry even if a host stops responding.
export async function fetchAsset(path, read, timeout = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(path, {signal: controller.signal});
    if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
    return await read(response);
  } finally {
    clearTimeout(timer);
  }
}

export function loadImage(path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => {
      image.removeAttribute('src');
      reject(new Error('Timed out loading ' + path));
    }, 10000);
    image.onload = () => {
      clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Missing image ' + path));
    };
    image.src = path;
  });
}
