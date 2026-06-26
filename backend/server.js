// ========================================================
// Express API Server — Bar Cost Calculator Backend
// ========================================================
const express = require('express');
const cors = require('cors');
const path = require('path');
const {
  refreshPrices,
  getCachedData,
  updateManualPrice,
  deleteProduct,
  YIELD_TABLE,
} = require('./priceService');
const {
  getAllRecipes,
  getRecipeById,
  upsertRecipe,
  deleteRecipe,
  calculateRecipeCost,
} = require('./recipeService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  const ts = new Date().toLocaleTimeString('tr-TR');
  console.log(`[${ts}] ${req.method} ${req.path}`);
  next();
});

// ─────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────

// GET /api/prices — Tüm fiyatlar
app.get('/api/prices', (req, res) => {
  try {
    const data = getCachedData();
    res.json({
      success: true,
      ...data,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/prices/:category — Kategori bazlı fiyatlar
app.get('/api/prices/:category', (req, res) => {
  try {
    const { category } = req.params;
    const data = getCachedData();

    if (!data.prices[category]) {
      return res.status(404).json({
        success: false,
        error: `'${category}' kategorisi bulunamadı`,
        available: Object.keys(data.prices),
      });
    }

    res.json({
      success: true,
      category,
      products: data.prices[category],
      metadata: data.metadata,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/prices/refresh — Scraping'i manuel tetikle
app.post('/api/prices/refresh', async (req, res) => {
  // İlk response'u hemen gönder
  res.json({
    success: true,
    message: 'Güncelleme başladı. Bu birkaç dakika sürebilir.',
    startedAt: new Date().toISOString(),
  });

  // Arka planda çalıştır
  try {
    await refreshPrices();
    console.log('✅ Manuel güncelleme tamamlandı');
  } catch (err) {
    console.error('❌ Manuel güncelleme hatası:', err.message);
  }
});

// POST /api/prices/manual — Manuel fiyat ekle/güncelle
app.post('/api/prices/manual', (req, res) => {
  try {
    const { category, name, price, ml } = req.body;

    if (!category || !name || !price) {
      return res.status(400).json({
        success: false,
        error: 'category, name ve price zorunlu alanlardır',
      });
    }

    if (isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Geçersiz fiyat değeri',
      });
    }

    const updated = updateManualPrice(category, { name, price, ml: ml || 700 });
    res.json({
      success: true,
      message: `${name} fiyatı güncellendi`,
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/prices/:category/:name — Ürün sil
app.delete('/api/prices/:category/:name', (req, res) => {
  try {
    const { category, name } = req.params;
    const updated = deleteProduct(category, decodeURIComponent(name));
    res.json({ success: true, message: `${name} silindi`, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/yields — Yarı mamül verim tablosu
app.get('/api/yields', (req, res) => {
  try {
    res.json({
      success: true,
      yields: YIELD_TABLE,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/calculator — Maliyet hesaplama
app.post('/api/calculator', (req, res) => {
  try {
    const { items } = req.body;
    // items: [{ type: 'alcohol'|'yield', productName, category, quantity, unit }, ...]

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'items dizisi gerekli' });
    }

    const data = getCachedData();
    let totalCost = 0;
    const breakdown = [];

    for (const item of items) {
      if (item.type === 'alcohol') {
        // Alkol maliyeti: (fiyat / ml) * kullanılan_cl * 10
        const products = data.prices[item.category] || [];
        const product = products.find(p => p.name === item.productName) || products[0];

        if (!product) continue;

        const clUsed = parseFloat(item.quantity) || 4; // varsayılan 4cl
        const mlPerBottle = product.ml || 700;
        const costPerCl = product.price / (mlPerBottle / 10);
        const lineCost = costPerCl * clUsed;

        totalCost += lineCost;
        breakdown.push({
          type: 'alcohol',
          name: product.name,
          category: item.category,
          quantity: `${clUsed} cl`,
          unitCost: `${costPerCl.toFixed(2)} ₺/cl`,
          totalCost: lineCost.toFixed(2),
          source: product.source,
        });

      } else if (item.type === 'yield') {
        // Yarı mamül maliyeti: adet başına maliyet (kullanıcı girer)
        const yieldItem = YIELD_TABLE[item.yieldKey];
        if (!yieldItem) continue;

        const quantity = parseFloat(item.quantity) || 1;
        const unitPrice = parseFloat(item.unitPrice) || 0;
        const lineCost = unitPrice * quantity;

        totalCost += lineCost;
        breakdown.push({
          type: 'yield',
          name: yieldItem.name,
          quantity: `${quantity} ${yieldItem.unit}`,
          avgCl: `${(yieldItem.avgCl * quantity).toFixed(1)} cl`,
          unitCost: `${unitPrice.toFixed(2)} ₺/${yieldItem.unit}`,
          totalCost: lineCost.toFixed(2),
        });
      }
    }

    res.json({
      success: true,
      totalCost: totalCost.toFixed(2),
      breakdown,
      calculatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/status — Sistem durumu
app.get('/api/status', (req, res) => {
  const data = getCachedData();
  const lastUpdated = new Date(data.metadata.lastUpdated);
  const ageMs = Date.now() - lastUpdated.getTime();
  const ageHours = ageMs / (1000 * 60 * 60);

  res.json({
    success: true,
    status: 'running',
    cacheAge: {
      ms: ageMs,
      hours: ageHours.toFixed(1),
      isStale: ageHours > 24,
    },
    metadata: data.metadata,
    totalProducts: Object.values(data.prices).reduce((sum, arr) => sum + arr.length, 0),
  });
});

// ─────────────────────────────────────────
// RECIPE ROUTES
// ─────────────────────────────────────────

// GET /api/recipes — Tüm reçeteler (maliyet hesaplanmış)
app.get('/api/recipes', (req, res) => {
  try {
    const recipes = getAllRecipes();
    const { prices, yields } = getCachedData();

    const enriched = recipes.map(recipe => ({
      ...recipe,
      cost: calculateRecipeCost(recipe, prices, yields),
    }));

    res.json({ success: true, recipes: enriched });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/recipes/:id — Tekil reçete
app.get('/api/recipes/:id', (req, res) => {
  try {
    const recipe = getRecipeById(req.params.id);
    if (!recipe) return res.status(404).json({ success: false, error: 'Reçete bulunamadı' });

    const { prices, yields } = getCachedData();
    res.json({
      success: true,
      recipe: { ...recipe, cost: calculateRecipeCost(recipe, prices, yields) },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/recipes — Yeni reçete oluştur
app.post('/api/recipes', (req, res) => {
  try {
    const { name, description, color, ingredients } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Reçete adı zorunludur' });
    }
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ success: false, error: 'En az bir malzeme gerekli' });
    }
    const recipe = upsertRecipe({ name: name.trim(), description, color, ingredients });
    const { prices, yields } = getCachedData();
    res.status(201).json({
      success: true,
      recipe: { ...recipe, cost: calculateRecipeCost(recipe, prices, yields) },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/recipes/:id — Reçeteyi güncelle
app.put('/api/recipes/:id', (req, res) => {
  try {
    const { name, description, color, ingredients } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Reçete adı zorunludur' });
    }
    const recipe = upsertRecipe({ name: name.trim(), description, color, ingredients }, req.params.id);
    const { prices, yields } = getCachedData();
    res.json({
      success: true,
      recipe: { ...recipe, cost: calculateRecipeCost(recipe, prices, yields) },
    });
  } catch (err) {
    res.status(err.message.includes('bulunamadı') ? 404 : 500).json({ success: false, error: err.message });
  }
});

// DELETE /api/recipes/:id — Reçeteyi sil
app.delete('/api/recipes/:id', (req, res) => {
  try {
    const removed = deleteRecipe(req.params.id);
    res.json({ success: true, message: `"${removed.name}" silindi` });
  } catch (err) {
    res.status(err.message.includes('bulunamadı') ? 404 : 500).json({ success: false, error: err.message });
  }
});

// POST /api/recipes/:id/cost — Anlık maliyet hesapla
app.post('/api/recipes/:id/cost', (req, res) => {
  try {
    const recipe = getRecipeById(req.params.id);
    if (!recipe) return res.status(404).json({ success: false, error: 'Reçete bulunamadı' });
    const { prices, yields } = getCachedData();
    res.json({ success: true, ...calculateRecipeCost(recipe, prices, yields) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint bulunamadı' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Sunucu hatası:', err);
  res.status(500).json({ success: false, error: 'Sunucu hatası' });
});

// ─────────────────────────────────────────
// SERVER START
// ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║  🍸 Bar Cost Calculator Backend       ║
║  http://localhost:${PORT}               ║
╚═══════════════════════════════════════╝
  `);
  console.log('📂 Cache dosyası:', require('path').join(__dirname, 'data', 'prices.json'));
  console.log('💡 İlk çalıştırmada varsayılan fiyatlar kullanılır');
  console.log('   Manuel güncelleme için: POST /api/prices/refresh\n');
});

module.exports = app;
