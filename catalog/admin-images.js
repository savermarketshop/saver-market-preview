// Store a gallery only after every upload succeeds. Existing galleries stay readable during upload.
async function saverSaveProductImages(client, productId, files, replace) {
  const urls = [];
  for (const item of files) {
    const file = typeof item === 'function' ? await item() : item;
    const { data, error } = await client.auth.getSession();
    if (error || !data.session) throw new Error('Please sign in again.');
    const response = await fetch('/api/product-image', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + data.session.access_token, 'Content-Type': 'application/octet-stream' },
      body: file
    });
    if (!response.ok) throw new Error('Product image upload failed (' + response.status + ').');
    urls.push((await response.json()).url);
  }
  // An import with no images historically replaces the gallery with an empty one.
  const { error } = await client.rpc('save_product_gallery', {
    target_product: productId, image_urls: urls, replace_gallery: replace
  });
  if (error) throw error;
}
