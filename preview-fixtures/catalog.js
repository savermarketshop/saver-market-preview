// Synthetic product. The photos are already-public catalog images.
const legacy = 'https://zjfdedemugnfplrkojax.supabase.co/storage/v1/object/public/product-images/STK008/';
const product = {
  id: 8001, sku: 'STK008', name_en: 'Preview necklace', name_ar: 'قلادة تجريبية',
  description_en: 'Isolated catalog example', description_ar: 'منتج تجريبي للمعاينة',
  price_syp: 1250, stock_qty: 4, availability: 'In Stock', category: 'Accessories',
  is_active: true, featured: true, created_at: '2026-01-01T00:00:00Z',
  product_images: [2,1].map(i => ({id: i, sort_order: i, image_url: legacy + '0' + i + '.jpeg'}))
};
export function previewRead(input) {
  const url = new URL(input), sku = url.searchParams.get('sku');
  const products = !sku || sku.replace(/^(eq|ilike)\./,'').toUpperCase() === product.sku ? [product] : [];
  if (url.pathname.endsWith('/products')) return Response.json(products);
  if (url.pathname.includes('/rest/v1/')) return Response.json([]);
  return Response.json({error:'Preview has no connected account'}, {status:401});
}
