// ========================================================
// Alkol Fiyat Scraper — A101 Türkiye
// ========================================================
const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'tr-TR,tr;q=0.9',
  'Referer': 'https://www.a101.com.tr/',
};

const CATEGORIES = [
  { slug: 'icecekler/alkolu-icecekler/viski', name: 'viski' },
  { slug: 'icecekler/alkolu-icecekler/votka', name: 'votka' },
  { slug: 'icecekler/alkolu-icecekler/cin', name: 'cin' },
  { slug: 'icecekler/alkolu-icecekler/tekila', name: 'tekila' },
  { slug: 'icecekler/alkolu-icecekler/rom', name: 'rom' },
  { slug: 'icecekler/alkolu-icecekler/sarap', name: 'sarap' },
  { slug: 'icecekler/alkolu-icecekler/bira', name: 'bira' },
  { slug: 'icecekler/alkolu-icecekler/raki', name: 'raki' },
];

async function scrapeA101() {
  const results = [];

  for (const category of CATEGORIES) {
    try {
      await delay(2000 + Math.random() * 1500);

      const url = `https://www.a101.com.tr/${category.slug}/`;
      const response = await axios.get(url, {
        headers: HEADERS,
        timeout: 15000,
      });

      const $ = cheerio.load(response.data);

      // A101 ürün kartları
      $('[class*="product"], .product-card, .rnb-item').each((i, el) => {
        if (i >= 8) return false;

        const nameEl = $(el).find('[class*="title"], [class*="name"], h2, h3').first();
        const priceEl = $(el).find('[class*="price"], .price, [class*="fiyat"]').first();

        const name = nameEl.text().trim();
        const price = parsePrice(priceEl.text());

        if (name && price > 0) {
          results.push({
            name,
            price,
            category: category.name,
            source: 'a101',
          });
        }
      });

      // JSON-LD veri
      $('script[type="application/ld+json"]').each((i, el) => {
        try {
          const data = JSON.parse($(el).html());
          const items = Array.isArray(data) ? data : [data];
          items.forEach(item => {
            if (item['@type'] === 'Product' && item.offers) {
              const price = Array.isArray(item.offers)
                ? Math.max(...item.offers.map(o => parseFloat(o.price) || 0))
                : parseFloat(item.offers.price) || 0;

              if (price > 0) {
                results.push({
                  name: item.name || 'A101 Ürün',
                  price,
                  category: category.name,
                  source: 'a101',
                });
              }
            }
          });
        } catch (e) {}
      });

    } catch (err) {
      console.warn(`[A101] ${category.name} kategorisinde hata:`, err.message);
    }
  }

  return results;
}

function parsePrice(text) {
  if (!text) return 0;
  const cleaned = text.replace(/[^\d,\.]/g, '').replace(/\./g, '').replace(',', '.');
  const price = parseFloat(cleaned);
  return isNaN(price) || price > 100000 ? 0 : price;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { scrapeA101 };
