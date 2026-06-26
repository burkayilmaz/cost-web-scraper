// ========================================================
// Fiyat Yönetim Servisi
// Tüm scraper'ları koordine eder, en yüksek fiyatı seçer
// ve 24 saatlik cache yönetir
// ========================================================
const fs = require('fs');
const path = require('path');
const { scrapeMigros } = require('./scrapers/migros');
const { scrapeA101 } = require('./scrapers/a101');
const { scrapeCarrefour } = require('./scrapers/carrefour');

const DATA_FILE = path.join(__dirname, 'data', 'prices.json');

// Varsayılan fiyatlar (scraping başarısız olursa fallback)
// Türkiye 2024-2025 piyasa fiyatları baz alınmıştır
const DEFAULT_PRICES = {
  votka: [
    { name: 'Absolut Vodka 1L', price: 1850, category: 'votka', source: 'default', ml: 1000 },
    { name: 'Smirnoff 1L', price: 1200, category: 'votka', source: 'default', ml: 1000 },
    { name: 'Belvedere 700ml', price: 2800, category: 'votka', source: 'default', ml: 700 },
    { name: 'Grey Goose 700ml', price: 3200, category: 'votka', source: 'default', ml: 700 },
    { name: 'Finlandia 1L', price: 1450, category: 'votka', source: 'default', ml: 1000 },
  ],
  cin: [
    { name: 'Hendricks 700ml', price: 2950, category: 'cin', source: 'default', ml: 700 },
    { name: 'Bombay Sapphire 1L', price: 2200, category: 'cin', source: 'default', ml: 1000 },
    { name: 'Tanqueray 1L', price: 2100, category: 'cin', source: 'default', ml: 1000 },
    { name: 'Gordon\'s 1L', price: 1400, category: 'cin', source: 'default', ml: 1000 },
    { name: 'Beefeater 1L', price: 1600, category: 'cin', source: 'default', ml: 1000 },
  ],
  viski: [
    { name: 'Johnnie Walker Black 1L', price: 2800, category: 'viski', source: 'default', ml: 1000 },
    { name: 'Jack Daniel\'s 1L', price: 2600, category: 'viski', source: 'default', ml: 1000 },
    { name: 'Ballantine\'s 1L', price: 2200, category: 'viski', source: 'default', ml: 1000 },
    { name: 'Chivas Regal 12Y 700ml', price: 3400, category: 'viski', source: 'default', ml: 700 },
    { name: 'Glenfiddich 12Y 700ml', price: 4500, category: 'viski', source: 'default', ml: 700 },
    { name: 'Jameson 700ml', price: 2100, category: 'viski', source: 'default', ml: 700 },
  ],
  rom: [
    { name: 'Bacardi 1L', price: 1650, category: 'rom', source: 'default', ml: 1000 },
    { name: 'Captain Morgan 1L', price: 1800, category: 'rom', source: 'default', ml: 1000 },
    { name: 'Havana Club 7Y 700ml', price: 2400, category: 'rom', source: 'default', ml: 700 },
    { name: 'Diplomatico 700ml', price: 3200, category: 'rom', source: 'default', ml: 700 },
  ],
  tekila: [
    { name: 'Jose Cuervo Gold 1L', price: 2200, category: 'tekila', source: 'default', ml: 1000 },
    { name: 'Sierra Silver 700ml', price: 1700, category: 'tekila', source: 'default', ml: 700 },
    { name: 'Patron Silver 700ml', price: 5500, category: 'tekila', source: 'default', ml: 700 },
    { name: 'Don Julio Blanco 700ml', price: 6200, category: 'tekila', source: 'default', ml: 700 },
  ],
  sarap: [
    { name: 'Kavaklidere Yakut 750ml', price: 650, category: 'sarap', source: 'default', ml: 750 },
    { name: 'Doruk Kalecik Karası 750ml', price: 750, category: 'sarap', source: 'default', ml: 750 },
    { name: 'Kavaklıdere Çankaya 750ml', price: 580, category: 'sarap', source: 'default', ml: 750 },
    { name: 'Pamukkale Anfora Narince 750ml', price: 450, category: 'sarap', source: 'default', ml: 750 },
  ],
  bira: [
    { name: 'Efes Pilsen 50cl', price: 95, category: 'bira', source: 'default', ml: 500 },
    { name: 'Tuborg 50cl', price: 90, category: 'bira', source: 'default', ml: 500 },
    { name: 'Carlsberg 50cl', price: 100, category: 'bira', source: 'default', ml: 500 },
    { name: 'Heineken 33cl', price: 85, category: 'bira', source: 'default', ml: 330 },
    { name: 'Corona Extra 35.5cl', price: 110, category: 'bira', source: 'default', ml: 355 },
  ],
  raki: [
    { name: 'Yeni Rakı 70cl', price: 750, category: 'raki', source: 'default', ml: 700 },
    { name: 'Tekirdağ Altın 70cl', price: 850, category: 'raki', source: 'default', ml: 700 },
    { name: 'Efe Rakı 70cl', price: 900, category: 'raki', source: 'default', ml: 700 },
    { name: 'Burgaz Rakı 70cl', price: 700, category: 'raki', source: 'default', ml: 700 },
  ],
  likör: [
    { name: 'Baileys 1L', price: 2100, category: 'likör', source: 'default', ml: 1000 },
    { name: 'Cointreau 700ml', price: 1900, category: 'likör', source: 'default', ml: 700 },
    { name: 'Amaretto Disaronno 700ml', price: 2400, category: 'likör', source: 'default', ml: 700 },
    { name: 'Kahlua 700ml', price: 1800, category: 'likör', source: 'default', ml: 700 },
  ],
};

// Yarı mamül verim tablosu (meyve başına ortalama cl)
const YIELD_TABLE = {
  limon: {
    name: 'Limon',
    emoji: '🍋',
    minCl: 2.5,
    maxCl: 4.5,
    avgCl: 3.5,
    notes: 'Oda sıcaklığında, hafifçe yuvarlanıp sıkıldığında',
    unit: 'adet',
  },
  lime: {
    name: 'Misket Limonu (Lime)',
    emoji: '🟢',
    minCl: 2.0,
    maxCl: 3.5,
    avgCl: 2.5,
    notes: 'Küçük boy lime için',
    unit: 'adet',
  },
  portakal: {
    name: 'Portakal',
    emoji: '🍊',
    minCl: 8.0,
    maxCl: 12.0,
    avgCl: 10.0,
    notes: 'Orta boy portakal, turunçgil sıkacağı ile',
    unit: 'adet',
  },
  greyfurt: {
    name: 'Greyfurt',
    emoji: '🍊',
    minCl: 10.0,
    maxCl: 14.0,
    avgCl: 12.0,
    notes: 'Büyük boy greyfurt',
    unit: 'adet',
  },
  nar: {
    name: 'Nar',
    emoji: '🔴',
    minCl: 5.0,
    maxCl: 8.0,
    avgCl: 6.5,
    notes: 'Orta boy nar, sıkacak ile',
    unit: 'adet',
  },
  ananas_dilim: {
    name: 'Ananas (dilim)',
    emoji: '🍍',
    minCl: 3.0,
    maxCl: 5.0,
    avgCl: 4.0,
    notes: 'Bir dilim ananas (1/8 meyve)',
    unit: 'dilim',
  },
  elma: {
    name: 'Elma',
    emoji: '🍎',
    minCl: 6.0,
    maxCl: 9.0,
    avgCl: 7.5,
    notes: 'Orta boy elma, juicer ile',
    unit: 'adet',
  },
  armut: {
    name: 'Armut',
    emoji: '🍐',
    minCl: 7.0,
    maxCl: 10.0,
    avgCl: 8.5,
    notes: 'Orta boy armut',
    unit: 'adet',
  },
  cilek: {
    name: 'Çilek',
    emoji: '🍓',
    minCl: 0.5,
    maxCl: 1.0,
    avgCl: 0.7,
    notes: 'Tek çilek, muddling ile',
    unit: 'adet',
  },
  ahududu: {
    name: 'Ahududu',
    emoji: '🫐',
    minCl: 0.3,
    maxCl: 0.6,
    avgCl: 0.4,
    notes: 'Tek ahududu, muddling ile',
    unit: 'adet',
  },
  karpuz: {
    name: 'Karpuz (dilim)',
    emoji: '🍉',
    minCl: 8.0,
    maxCl: 12.0,
    avgCl: 10.0,
    notes: 'İnce bir dilim karpuz',
    unit: 'dilim',
  },
  zencefil: {
    name: 'Zencefil (parça)',
    emoji: '🌱',
    minCl: 0.5,
    maxCl: 1.5,
    avgCl: 1.0,
    notes: '2-3 cm\'lik parça, rendelenip sıkılırsa',
    unit: 'parça',
  },
};

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Cache dosyası okunamadı, varsayılan fiyatlar kullanılıyor.');
  }
  return null;
}

function saveData(data) {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log(`✅ Fiyatlar kaydedildi: ${DATA_FILE}`);
  } catch (e) {
    console.error('Cache kaydedilemedi:', e.message);
  }
}

// Scraper'lardan toplanan fiyatları birleştir ve en yüksek fiyatı seç
function mergeAndSelectHighest(scrapedItems, category) {
  // Varsayılan fiyatları da dahil et
  const defaults = (DEFAULT_PRICES[category] || []).map(p => ({ ...p, isDefault: true }));
  const scraped = scrapedItems.map(p => ({ ...p, isDefault: false }));
  const all = [...defaults, ...scraped];

  if (all.length === 0) return [];

  // İsme göre grupla, en yüksek fiyatı seç
  const grouped = {};
  all.forEach(item => {
    const key = normalizeProductName(item.name);
    if (!grouped[key] || item.price > grouped[key].price) {
      grouped[key] = item;
    }
  });

  return Object.values(grouped).sort((a, b) => b.price - a.price);
}

function normalizeProductName(name) {
  return name.toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9ğüşıöçİĞÜŞÖÇ ]/g, '')
    .trim()
    .substring(0, 50);
}

// Ana güncelleme fonksiyonu
async function refreshPrices() {
  console.log('🔄 Fiyat güncelleme başladı...');
  const startTime = Date.now();

  let allScraped = [];

  try {
    console.log('  📡 Migros scraping...');
    const migrosData = await scrapeMigros();
    allScraped.push(...migrosData.map(p => ({ ...p, source: 'migros' })));
    console.log(`  ✅ Migros: ${migrosData.length} ürün`);
  } catch (e) {
    console.warn('  ⚠️ Migros başarısız:', e.message);
  }

  try {
    console.log('  📡 A101 scraping...');
    const a101Data = await scrapeA101();
    allScraped.push(...a101Data.map(p => ({ ...p, source: 'a101' })));
    console.log(`  ✅ A101: ${a101Data.length} ürün`);
  } catch (e) {
    console.warn('  ⚠️ A101 başarısız:', e.message);
  }

  try {
    console.log('  📡 CarrefourSA scraping...');
    const carrefourData = await scrapeCarrefour();
    allScraped.push(...carrefourData.map(p => ({ ...p, source: 'carrefoursa' })));
    console.log(`  ✅ CarrefourSA: ${carrefourData.length} ürün`);
  } catch (e) {
    console.warn('  ⚠️ CarrefourSA başarısız:', e.message);
  }

  // Kategori bazında grupla ve en yükseği seç
  const categories = ['votka', 'cin', 'viski', 'rom', 'tekila', 'sarap', 'bira', 'raki', 'likör'];
  const priceData = {};

  for (const cat of categories) {
    const catItems = allScraped.filter(p => p.category === cat);
    priceData[cat] = mergeAndSelectHighest(catItems, cat);
  }

  const result = {
    prices: priceData,
    yields: YIELD_TABLE,
    metadata: {
      lastUpdated: new Date().toISOString(),
      scrapedCount: allScraped.length,
      duration: Date.now() - startTime,
      sources: [...new Set(allScraped.map(p => p.source))],
      status: allScraped.length > 0 ? 'live' : 'default',
    },
  };

  saveData(result);
  console.log(`✅ Güncelleme tamamlandı. ${allScraped.length} ürün, ${Date.now() - startTime}ms`);

  return result;
}

function getCachedData() {
  const cached = loadData();
  if (cached) return cached;

  // Cache yoksa varsayılan verilerle başlat
  const categories = ['votka', 'cin', 'viski', 'rom', 'tekila', 'sarap', 'bira', 'raki', 'likör'];
  const priceData = {};

  for (const cat of categories) {
    priceData[cat] = DEFAULT_PRICES[cat] || [];
  }

  return {
    prices: priceData,
    yields: YIELD_TABLE,
    metadata: {
      lastUpdated: new Date().toISOString(),
      scrapedCount: 0,
      duration: 0,
      sources: ['default'],
      status: 'default',
    },
  };
}

function updateManualPrice(category, product) {
  const cached = getCachedData();
  if (!cached.prices[category]) cached.prices[category] = [];

  const idx = cached.prices[category].findIndex(
    p => normalizeProductName(p.name) === normalizeProductName(product.name)
  );

  const entry = {
    name: product.name,
    price: parseFloat(product.price),
    category,
    ml: parseInt(product.ml) || 700,
    source: 'manuel',
    isDefault: false,
    updatedAt: new Date().toISOString(),
  };

  if (idx >= 0) {
    cached.prices[category][idx] = entry;
  } else {
    cached.prices[category].push(entry);
  }

  // Fiyata göre sırala
  cached.prices[category].sort((a, b) => b.price - a.price);
  cached.metadata.lastUpdated = new Date().toISOString();

  saveData(cached);
  return cached;
}

function deleteProduct(category, productName) {
  const cached = getCachedData();
  if (!cached.prices[category]) return cached;

  cached.prices[category] = cached.prices[category].filter(
    p => normalizeProductName(p.name) !== normalizeProductName(productName)
  );
  cached.metadata.lastUpdated = new Date().toISOString();
  saveData(cached);
  return cached;
}

module.exports = {
  refreshPrices,
  getCachedData,
  updateManualPrice,
  deleteProduct,
  YIELD_TABLE,
  DEFAULT_PRICES,
};
