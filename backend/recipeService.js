// ========================================================
// Recipe Service — Kokteyl Reçete Yönetimi
// CRUD operations + cost calculation against live prices
// ========================================================
const fs = require('fs');
const path = require('path');

const RECIPES_FILE = path.join(__dirname, 'data', 'recipes.json');

// ── Helpers ──────────────────────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function ensureDir() {
  const dir = path.dirname(RECIPES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ── Storage ───────────────────────────────────────────────────
function loadRecipes() {
  try {
    if (fs.existsSync(RECIPES_FILE)) {
      return JSON.parse(fs.readFileSync(RECIPES_FILE, 'utf-8'));
    }
  } catch (e) {
    console.warn('[RecipeService] recipes.json okunamadı:', e.message);
  }
  return [];
}

function saveRecipes(recipes) {
  ensureDir();
  fs.writeFileSync(RECIPES_FILE, JSON.stringify(recipes, null, 2));
}

// ── CRUD ──────────────────────────────────────────────────────
function getAllRecipes() {
  return loadRecipes();
}

function getRecipeById(id) {
  return loadRecipes().find(r => r.id === id) || null;
}

/**
 * Create or update a recipe.
 * body: { name, description?, color?, ingredients[] }
 * Each ingredient:
 *   { type: 'alcohol',  category, productName, amountCl }
 *   { type: 'yield',    yieldKey, quantity, unitPrice }
 *   { type: 'other',    name, cost }   ← soda, şurup vb.
 */
function upsertRecipe(body, existingId = null) {
  const recipes = loadRecipes();
  const now = new Date().toISOString();

  if (existingId) {
    const idx = recipes.findIndex(r => r.id === existingId);
    if (idx === -1) throw new Error(`Reçete bulunamadı: ${existingId}`);

    recipes[idx] = {
      ...recipes[idx],
      name: body.name,
      description: body.description || '',
      color: body.color || '#f5c842',
      ingredients: body.ingredients || [],
      updatedAt: now,
    };
    saveRecipes(recipes);
    return recipes[idx];
  } else {
    const recipe = {
      id: generateId(),
      name: body.name,
      description: body.description || '',
      color: body.color || '#f5c842',
      ingredients: body.ingredients || [],
      createdAt: now,
      updatedAt: now,
    };
    recipes.push(recipe);
    saveRecipes(recipes);
    return recipe;
  }
}

function deleteRecipe(id) {
  const recipes = loadRecipes();
  const idx = recipes.findIndex(r => r.id === id);
  if (idx === -1) throw new Error(`Reçete bulunamadı: ${id}`);
  const [removed] = recipes.splice(idx, 1);
  saveRecipes(recipes);
  return removed;
}

// ── Cost Calculation ──────────────────────────────────────────
/**
 * Calculate the cost of a recipe using the current highest prices.
 * Returns { totalCost, breakdown[], calculatedAt }
 */
function calculateRecipeCost(recipe, priceData, yieldTable) {
  let totalCost = 0;
  const breakdown = [];

  for (const ing of recipe.ingredients) {
    if (ing.type === 'alcohol') {
      const products = priceData[ing.category] || [];
      // Try to find exact product, fall back to first (highest-priced)
      const product = products.find(p => p.name === ing.productName) || products[0];
      if (!product) continue;

      const ml = product.ml || 700;
      const costPerCl = product.price / (ml / 10);
      const amountCl = parseFloat(ing.amountCl) || 0;
      const lineCost = costPerCl * amountCl;
      totalCost += lineCost;

      breakdown.push({
        type: 'alcohol',
        name: product.name,
        category: ing.category,
        amount: `${amountCl} cl`,
        costPerCl: parseFloat(costPerCl.toFixed(2)),
        lineCost: parseFloat(lineCost.toFixed(2)),
        source: product.source,
      });

    } else if (ing.type === 'yield') {
      const yieldItem = yieldTable[ing.yieldKey];
      if (!yieldItem) continue;

      const qty = parseFloat(ing.quantity) || 0;
      const unitPrice = parseFloat(ing.unitPrice) || 0;
      const lineCost = qty * unitPrice;
      totalCost += lineCost;

      breakdown.push({
        type: 'yield',
        name: `${yieldItem.emoji} ${yieldItem.name}`,
        amount: `${qty} ${yieldItem.unit}`,
        avgCl: `~${(yieldItem.avgCl * qty).toFixed(1)} cl`,
        unitPrice,
        lineCost: parseFloat(lineCost.toFixed(2)),
      });

    } else if (ing.type === 'other') {
      // Free-form ingredient (soda, şurup, süs vb.)
      const cost = parseFloat(ing.cost) || 0;
      totalCost += cost;

      breakdown.push({
        type: 'other',
        name: ing.name,
        amount: ing.amount || '—',
        lineCost: parseFloat(cost.toFixed(2)),
      });
    }
  }

  return {
    totalCost: parseFloat(totalCost.toFixed(2)),
    breakdown,
    calculatedAt: new Date().toISOString(),
  };
}

module.exports = {
  getAllRecipes,
  getRecipeById,
  upsertRecipe,
  deleteRecipe,
  calculateRecipeCost,
};
