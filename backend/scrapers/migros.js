// ========================================================
// Alkol Fiyat Scraper — Migros Türkiye
// ========================================================
const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Connection': 'keep-alive',
};

const SEARCH_TERMS = {
  votka: ['votka', 'vodka'],
  cin: ['cin', 'gin'],
  viski: ['viski', 'whisky', 'whiskey'],
  rom: ['rom', 'rum'],
  tekila: ['tekila', 'tequila'],
  sarap: ['şarap', 'şarap kırmızı', 'şarap beyaz', 'wine'],
  bira: ['bira', 'beer'],
  raki: ['rakı'],
  likör: ['likör', 'likeur'],
};

async function scrapeMigros() {
  const results = [];

  for (const [category, terms] of Object.entries(SEARCH_TERMS)) {
    for (const term of terms.slice(0, 1)) { // İlk terimi kullan
      try {
        await delay(1500 + Math.random() * 1000);

        const searchUrl = `https://www.migros.com.tr/arama?q=${encodeURIComponent(term)}`;
        const response = await axios.get(searchUrl, {
          headers: HEADERS,
          timeout: 15000,
        });

        const $ = cheerio.load(response.data);
        const products = [];

        // Migros ürün kartları için selektörler (dinamik olarak güncellenebilir)
        $('[class*="product-card"], [class*="product-item"], .su-product-basket').each((i, el) => {
          if (i >= 5) return false; // İlk 5 ürün

          const name = $(el).find('[class*="name"], [class*="title"], .product-name').first().text().trim();
          const priceText = $(el).find('[class*="price"], .price').first().text().trim();
          const price = parsePrice(priceText);

          if (name && price > 0) {
            products.push({ name, price, category });
          }
        });

        // JSON veri varsa çıkar
        const scriptData = extractJsonData($);
        if (scriptData) {
          products.push(...scriptData.filter(p => p.price > 0));
        }

        results.push(...products);
      } catch (err) {
        console.warn(`[Migros] ${term} aramasında hata:`, err.message);
      }
    }
  }

  return results;
}

function extractJsonData($) {
  const products = [];
  try {
    $('script[type="application/ld+json"]').each((i, el) => {
      try {
        const data = JSON.parse($(el).html());
        if (data['@type'] === 'Product' && data.offers) {
          const offers = Array.isArray(data.offers) ? data.offers : [data.offers];
          offers.forEach(offer => {
            if (offer.price) {
              products.push({
                name: data.name || 'Bilinmeyen Ürün',
                price: parseFloat(offer.price),
                currency: offer.priceCurrency || 'TRY',
                source: 'migros',
              });
            }
          });
        }
      } catch (e) {}
    });
  } catch (e) {}
  return products;
}

function parsePrice(text) {
  if (!text) return 0;
  // "1.234,56 TL" formatını dönüştür
  const cleaned = text.replace(/[^\d,\.]/g, '').replace('.', '').replace(',', '.');
  const price = parseFloat(cleaned);
  return isNaN(price) ? 0 : price;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { scrapeMigros };
