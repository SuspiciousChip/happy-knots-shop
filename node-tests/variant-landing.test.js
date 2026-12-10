import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Collection } from 'mongodb';

test('feed variants open the correct server-rendered price and photograph', async t => {
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017';
  process.env.FLASK_SECRET_KEY = 'fixture-only-secret';
  const { app } = await import('../backend/server.js');
  const lotus = { id: 7, active: 1, name: 'Pink Crochet Lotus Flower Set', description: 'Crochet flowers', price_paise: 49900, stock: 1,
    image: '/static/lotus-small.webp', variants: [{ code: 'set-4', label: 'Set of 4', price_paise: 79900 }] };
  const bag = { id: 5, active: 1, name: 'Rose Crochet Bag', description: 'Handmade bag', price_paise: 149900, stock: 1,
    image: '/static/pink.webp', variants: [{ code: 'olive green', label: 'Olive Green', image: '/static/olive.webp', price_paise: 149900 }] };
  const catalogue = [lotus, bag];
  t.mock.method(Collection.prototype, 'findOne', async function (query) {
    assert.equal(this.collectionName, 'products');
    return catalogue.find(item => item.id === query.id && item.active === query.active) || null;
  });
  t.mock.method(Collection.prototype, 'find', function () {
    assert.ok(['products', 'product_reviews'].includes(this.collectionName));
    const rows = this.collectionName === 'products' ? catalogue : [];
    return { project() { return this; }, sort() { return this; }, limit() { return this; }, async toArray() { return rows; } };
  });
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  async function read(path) {
    const res = await fetch(origin + path);
    assert.equal(res.status, 200, path);
    return res.text();
  }
  const feed = await read('/google-products.xml');
  assert.match(feed, /products\/7\?variant=set-4<\/link>/);
  assert.match(feed, /products\/5\?variant=olive%20green<\/link>/);
  const selected = await read('/products/7?variant=set-4');
  const selectedPrice = selected.match(/id="detailPrice"[^>]*>(.*?)<\/p>/s)?.[1];
  assert.match(selectedPrice, /₹799\.00/);
  assert.match(selected, /<option value="set-4" selected>/);
  assert.match(selected, /<link rel="canonical" href="https:\/\/www\.happyknots\.shop\/products\/7">/);
  const schema = JSON.parse(selected.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(schema['@graph'].find(entry => entry['@type'] === 'Product').offers.price, '799.00');
  const selectedBag = await read('/products/5?variant=olive%20green');
  assert.match(selectedBag, /id="productImage" src="\/static\/olive\.webp"/);
  assert.match(selectedBag, /<option value="olive green" selected>/);
  for (const path of ['/products/7', '/products/7?variant=invalid', '/products/7?variant=set-4&variant=invalid']) {
    const fallback = await read(path);
    assert.match(fallback, /id="detailPrice"><strong>₹499\.00/);
    assert.doesNotMatch(fallback, /<option value="set-4" selected>/);
  }
  const guide = await read('/journal/handmade-crochet-gift-guide');
  assert.match(guide, /href="\/products\/7">Pink crochet lotus sets/);
  assert.match(guide, /href="\/products\/5">rose crochet bag/);
});
