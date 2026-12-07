# Product image delivery and rollback

The browser and Pages SEO handlers share catalog/product-images.js. It translates only verified legacy public product paths. Original rows and files remain in place. Public filenames are used in the resolver. Keep the private migration inventory outside this repository.

## Release prerequisites

Use a nonproduction Supabase project and separate R2 bucket for integration testing. Bind PRODUCT_IMAGES to that bucket and set AUTH_ORIGIN and AUTH_PUBLISHABLE_KEY for that same Supabase project in the Pages environment. The production configuration will need the Saver Market project and saver-market-product-images bucket. No service role, S3 keys or R2 tokens are used. The caller's bearer token is validated by Supabase Auth and checked against admin_users under the caller's RLS. Verify that ordinary authenticated users cannot insert or update admin_users in the target environment. Set the public upload origin to the staging bucket domain when testing there.

After explicit production approval, apply database/save_product_gallery.sql and verify existing admin RLS grants using a test account before enabling either uploader. Deploy the tested release commit only. The separate preview-only commit points exclusively to synthetic data and must stay out of production.

## Backout

Before rollout, record the deployed Pages commit, export product_images privately (including product_id, image_url, storage_path, sort_order and id), and retain the R2 inventory and originals. Save a fresh product-only snapshot before any later database recovery. Avoid restoring a whole database snapshot over intervening orders or gallery changes.

To revert delivery of migrated photos, change saverProductImageUrl in catalog/product-images.js to return its input, then deploy the reviewed rollback. Both storefront and admin will use the original Supabase links. Rows created after cutover contain absolute R2 URLs, so they continue to work. Keep the R2 bucket, domain, upload function and gallery RPC available. If uploads themselves are faulty, pause admin image writes before rolling back server code. Keep the retention-safe admin: the historical admin physically deletes Supabase originals. Never roll it back over this safeguard. Keep originals and unattached R2 objects. An interrupted upload can leave unreferenced objects, but gallery replacement occurs in a single transaction after every upload succeeds.

Verify a legacy photo and a post-cutover upload through a product page, cart, admin and product sitemap after rollback. To recover a listing removed by a later business edit, restore only its intended image associations from the private snapshot and compare all newer edits first. Monitor Supabase cached egress and R2 storage/requests after release.
