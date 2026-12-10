import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_URL,
  breadcrumbSchema,
  faqSchema,
  googleProductsXml,
  llmsText,
  organizationSchema,
  productSchema,
  robotsText,
  seoFor,
  sitemapXml,
  websiteSchema
} from '../backend/seo.js';

const product = {
  id: 'lotus-holder',
  name: 'Crochet Lotus Tealight Holders',
  description: 'A handmade pair of crochet lotus tealight holders.',
  image: '/static/assets/products/lotus.webp',
  images: ['/static/assets/products/lotus.webp'],
  price_paise: 89900,
  stock: 1,
  tags: ['Home Decor']
};

test('robots policy allows discovery bots while protecting private routes', () => {
  const robots = robotsText();
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Disallow: \/owner/);
  assert.match(robots, new RegExp(`Sitemap: ${SITE_URL}/sitemap\\.xml`));
});

test('page metadata uses canonical product URLs and noindexes account pages', () => {
  assert.match(seoFor('/').meta_title, /^The Happy Knots/);
  const productSeo = seoFor(`/products/${product.id}`, { product });
  assert.equal(productSeo.canonical_url, `${SITE_URL}/products/${product.id}`);
  assert.equal(productSeo.og_type, 'product');
  assert.match(productSeo.meta_title, /Crochet Lotus Tealight Holders/);

  const accountSeo = seoFor('/account/login');
  assert.equal(accountSeo.noindex, true);
  assert.equal(seoFor('/shop').noindex, false);
});

test('sitemap contains public pages and product detail URLs', () => {
  const sitemap = sitemapXml([product]);
  assert.match(sitemap, /<urlset/);
  assert.match(sitemap, new RegExp(`${SITE_URL}/shop`));
  assert.match(sitemap, new RegExp(`${SITE_URL}/products/${product.id}`));
  assert.doesNotMatch(sitemap, /\/owner/);
});

test('structured data identifies the business, website, FAQs and product', () => {
  assert.equal(organizationSchema()['@type'], 'Organization');
  assert.equal(websiteSchema()['@type'], 'WebSite');
  assert.equal(faqSchema()['@type'], 'FAQPage');
  assert.equal(productSchema(product)['@type'], 'Product');
  assert.equal(productSchema(product).offers.price, '899.00');
  const withReviews = productSchema(product, {
    summary: { count: 1, average: 5 },
    reviews: [{ display_name: 'Asha K.', rating: 5, comment: 'Beautifully finished and carefully packed.', created_at: '2026-11-19T10:00:00.000Z' }]
  });
  assert.equal(withReviews.aggregateRating.ratingValue, 5);
  assert.equal(withReviews.aggregateRating.reviewCount, 1);
  assert.equal(withReviews.review[0].reviewBody, 'Beautifully finished and carefully packed.');
  assert.equal(productSchema(product).aggregateRating, undefined);
  assert.equal(breadcrumbSchema(product)['@type'], 'BreadcrumbList');
});

test('llms file contains identity, policies and catalogue facts', () => {
  const content = llmsText([product], true);
  assert.match(content, /# The Happy Knots/);
  assert.match(content, /10–15 days/);
  assert.match(content, /Crochet Lotus Tealight Holders/);
  assert.match(content, /Frequently asked questions/);
});

test('Google product feed exposes merchant-ready product data', () => {
  const feed = googleProductsXml([product]);
  assert.match(feed, /xmlns:g="http:\/\/base\.google\.com\/ns\/1\.0"/);
  assert.match(feed, /<g:id>HK-lotus-holder-default<\/g:id>/);
  assert.match(feed, /<g:price>899\.00 INR<\/g:price>/);
  assert.match(feed, /<g:availability>in_stock<\/g:availability>/);
  assert.match(feed, /lotus\.webp/);
});

test('categories have unique metadata and self-canonical URLs while search stays noindex', () => {
  const home = seoFor('/shop', { selected_tag: 'Home Decor' });
  const doors = seoFor('/shop', { selected_tag: 'Door Hangings' });
  assert.notEqual(home.meta_title, doors.meta_title);
  assert.notEqual(home.meta_description, doors.meta_description);
  assert.equal(home.canonical_url, `${SITE_URL}/shop?category=Home%20Decor`);
  assert.equal(home.noindex, false);
  assert.equal(seoFor('/shop', { search_query: 'flowers' }).noindex, true);
  assert.equal(seoFor('/shop', { selected_tag: 'Not a category' }).canonical_url, `${SITE_URL}/shop`);
});

test('product metadata is concise and shipping markup matches checkout prices', () => {
  const metadata = seoFor('/products/1', { product: { ...product, name: 'Handmade Crochet '.repeat(9), description: 'A handmade crochet gift '.repeat(20) } });
  assert.ok(metadata.meta_title.length <= 70);
  assert.ok(metadata.meta_description.length <= 160);
  assert.equal(productSchema(product).offers.shippingDetails.shippingRate.value, '80.00');
  assert.equal(productSchema({ ...product, price_paise: 100000 }).offers.shippingDetails.shippingRate.value, '0.00');
  assert.equal(productSchema(product).offers.priceValidUntil, undefined);
  assert.match(googleProductsXml([{ ...product, price_paise: 100000 }]), /<g:price>0\.00 INR<\/g:price><\/g:shipping>/);
});

test('sitemap includes categories and uses each product’s actual modification date', () => {
  const sitemap = sitemapXml([{ ...product, updated_at: '2026-12-05T12:00:00Z' }]);
  assert.match(sitemap, /shop\?category=Home%20Decor/);
  assert.match(sitemap, /products\/lotus-holder<\/loc><lastmod>2026-12-05<\/lastmod>/);
});

test('feed links pick the exact Lotus set without changing offer IDs or defaults', () => {
  const lotus = { ...product, id: 7, variants: [
    { code: 'set-2', label: 'Set of 2', price_paise: 49900 },
    { code: 'set-4', label: 'Set of 4', price_paise: 79900 }
  ] };
  const feed = googleProductsXml([lotus, { ...product, id: 5, variants: [{ code: 'olive green', label: 'Olive Green', price_paise: 149900 }] }, product]);
  assert.match(feed, /<g:id>HK-7-set-4<\/g:id>[^]*?<link>https:\/\/www\.happyknots\.shop\/products\/7\?variant=set-4<\/link>[^]*?<g:price>799\.00 INR/);
  assert.match(feed, /\/products\/5\?variant=olive%20green<\/link>/);
  assert.match(feed, /\/products\/lotus-holder<\/link>/);
});
