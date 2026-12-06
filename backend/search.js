const normalize = value => String(value || '').toLocaleLowerCase('en').normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const related = {
  bag: ['bag', 'bags', 'handbag', 'purse', 'pouch', 'tote'],
  flower: ['flower', 'flowers', 'floral', 'bouquet', 'lotus', 'lily', 'lilies'],
  hanging: ['hanging', 'hangings', 'wall', 'door'],
  accessory: ['accessory', 'accessories', 'clothing', 'wearable'],
  scrunchie: ['scrunchie', 'scrunchies'],
  rose: ['rose', 'roses'],
  dress: ['dress', 'dresses'],
  gift: ['gift', 'gifts'],
  product: ['product', 'products', 'item', 'items']
};

function searchTerms(query) {
  const words = normalize(query).replace(/\bhair ties?\b/g, 'scrunchie').split(' ').filter(Boolean);
  return words.map(word => Object.values(related).find(group => group.includes(word)) || [word]);
}

export function searchProducts(items, query) {
  const terms = searchTerms(query);
  if (!terms.length) return items;
  return items.filter(product => {
    const text = normalize(['handmade crochet products gifts', product.name, product.description, ...(product.tags || []), ...(product.keywords || [])].join(' '));
    return terms.every(group => group.some(term => text.includes(term)));
  });
}
