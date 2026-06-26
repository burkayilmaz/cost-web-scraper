// ========================================================
// Alkol Fiyat Scraper — CarrefourSA Türkiye
// Puppeteer tabanlı (JavaScript gerektiren sayfalar için)
// ========================================================
const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'tr-TR,tr;q=0.9',
  'Origin': 'https://www.carrefoursa.com',
  'Referer': 'https://www.carrefoursa.com/',
};

// CarrefourSA API endpoint (category-based)
const API_BASE = 'https://www.carrefoursa.com';

const CATEGORY_PATHS = [
  { path: '/alkol/viski', category: 'viski' },
  { path: '/alkol/votka', category: 'votka' },
  { path: '/alkol/cin', category: 'cin' },
  { path: '/alkol/tekila', category: 'tekila' },
  { path: '/alkol/rom', category: 'rom' },
  { path: '/alkol/sarap', category: 'sarap' },
  { path: '/alkol/bira', category: 'bira' },
  { path: '/alkol/raki', category: 'raki' },
];

async function scrapeCarrefour() {
  const results = [];

  for (const cat of CATEGORY_PATHS) {
    try {
      await delay(2000 + Math.random() * 1000);

      const url = `${API_BASE}${cat.path}`;
      const response = await axios.get(url, {
        headers: HEADERS,
        timeout: 15000,
      });

      const $ = cheerio.load(response.data);

      $('[class*="product"], [class*="item"], [data-product-id]').each((i, el) => {
        if (i >= 8) return false;

        const name = $(el).find('[class*="name"], [class*="title"]').first().text().trim();
        const priceText = $(el).find('[class*="price"]').first().text().trim();
        const price = parsePrice(priceText);

        if (name && price > 0) {
          results.push({ name, price, category: cat.category, source: 'carrefoursa' });
        }
      });

      // JSON-LD
      $('script[type="application/ld+json"]').each((i, script) => {
        try {
          const data = JSON.parse($(script).html());
          if (data['@type'] === 'ItemList' && data.itemListElement) {
            data.itemListElement.forEach(item => {
              if (item.item && item.item.offers) {
                const price = parseFloat(item.item.offers.price) || 0;
                if (price > 0) {
                  results.push({
                    name: item.item.name,
                    price,
                    category: cat.category,
                    source: 'carrefoursa',
                  });
                }
              }
            });
          }
        } catch (e) {}
      });

    } catch (err) {
      console.warn(`[CarrefourSA] ${cat.category} hata:`, err.message);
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

module.exports = { scrapeCarrefour };
