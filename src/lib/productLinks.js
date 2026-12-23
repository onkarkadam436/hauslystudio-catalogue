export function getProductDetailPath(productId) {
  const id = String(productId ?? '').trim();
  if (!id) throw new Error('This frame does not have a valid product ID.');
  return '/product/' + encodeURIComponent(id);
}

export function getProductShareUrl(productId) {
  return new URL(getProductDetailPath(productId), window.location.origin).toString();
}

export async function shareProductLink(product, onCopied) {
  const url = getProductShareUrl(product?.id);
  const name = product?.name || 'this frame';
  const code = product?.product_code ? ' (' + product.product_code + ')' : '';
  const title = name + ' | Hausly Studio';
  const text = 'View ' + name + code + ' on Hausly Studio: ' + url;
  const shareData = { title, text, url };

  if (typeof navigator.share === 'function') {
    try {
      if (!navigator.canShare || navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return 'shared';
      }
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
      // If the native share sheet is unavailable, fall back to copying the URL.
    }
  }

  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    onCopied?.();
    return 'copied';
  } catch {
    window.prompt('Copy this Hausly Studio product link:', url);
    return 'prompt';
  }
}
