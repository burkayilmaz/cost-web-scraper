// ============================================================
// i18n — Internationalization System (TR / EN)
// ============================================================

export const LOCALES = {
  tr: {
    // ── Meta ──────────────────────────────────────────────
    pageTitle: '🍸 BarCost — Alkol Fiyat & Maliyet Hesaplayıcı',
    metaDesc: 'Bar maliyet hesaplayıcı — alkol şişe fiyatları otomatik güncelleme ve yarı mamül verim hesaplaması',
    htmlLang: 'tr',

    // ── Header ────────────────────────────────────────────
    logoSub: 'Alkol Fiyat Takip & Maliyet Hesaplayıcı',
    statusConnecting: 'Bağlanıyor...',
    statusLive: 'Canlı Veri',
    statusDefault: 'Varsayılan Fiyatlar',
    statusError: 'Bağlantı Hatası',
    refreshBtn: 'Fiyatları Güncelle',

    // ── Update bar ────────────────────────────────────────
    lastUpdateLoading: '⏰ Son güncelleme yükleniyor...',
    lastUpdatePrefix: '⏰ Son güncelleme:',
    lastUpdateJustNow: 'Az önce',
    lastUpdateMinAgo: (n) => `${n} dakika önce`,
    lastUpdateHourAgo: (n) => `${n} saat önce`,
    cacheStale: '⚠️ Eski veri (24h+)',
    cacheOk: '✅ Güncel',
    productCount: (n) => `${n} ürün`,

    // ── Tabs ──────────────────────────────────────────────
    tabPrices: '💰 Alkol Fiyatları',
    tabCalculator: '🧮 Maliyet Hesapla',
    tabYields: '🍋 Meyve Verimleri',
    tabManual: '✏️ Manuel Fiyat Gir',
    tabRecipes: '🍹 Kokteyl Reçeteleri',

    // ── Recipes panel ─────────────────────────────────────
    recipesPanelTitle: '🍹 Kokteyl Reçeteleri',
    recipesPanelDesc: 'Kendi kokteylinizi oluşturun, malzemeleri girin ve anlık maliyet hesaplayın.',
    recipesNewBtn: '+ Yeni Reçete',
    recipesEmptyTitle: 'Henüz reçete yok',
    recipesEmptyDesc: 'Sağdaki formu kullanarak ilk kokteylinizi oluşturun.',
    recipesCount: (n) => `${n} reçete`,
    recipesCost: 'Tahmini Maliyet',
    recipesIngCount: (n) => `${n} malzeme`,
    recipesEditBtn: '✏️ Düzenle',
    recipesDeleteBtn: '🗑️ Sil',
    recipesDeleteConfirm: (name) => `"${name}" reçetesini silmek istediğinize emin misiniz?`,
    // Editor
    recipeEditorNewTitle: 'Yeni Reçete Oluştur',
    recipeEditorEditTitle: 'Reçeteyi Düzenle',
    recipeNameLabel: 'Kokteyl Adı *',
    recipeNamePh: 'örn: Mojito, Negroni, Margarita...',
    recipeDescLabel: 'Açıklama (opsiyonel)',
    recipeDescPh: 'Servis notu, garnitür vb.',
    recipeColorLabel: 'Kart Rengi',
    recipeIngTitle: 'Malzemeler',
    recipeIngTypeLabel: 'Malzeme Tipi',
    recipeIngTypeAlcohol: '🥃 Alkol',
    recipeIngTypeYield: '🍋 Meyve/Yarı Mamül',
    recipeIngTypeOther: '🧂 Diğer (şurup, soda...)',
    recipeIngCatLabel: 'Kategori',
    recipeIngProductLabel: 'Ürün',
    recipeIngAmountLabel: 'Miktar (cl)',
    recipeIngFruitLabel: 'Meyve/Malzeme',
    recipeIngQtyLabel: 'Adet',
    recipeIngUnitPriceLabel: 'Birim Fiyat (₺/adet)',
    recipeIngOtherNameLabel: 'Malzeme Adı',
    recipeIngOtherNamePh: 'örn: Şeker şurubu, Soda',
    recipeIngOtherAmountLabel: 'Miktar (opsiyonel)',
    recipeIngOtherAmountPh: 'örn: 2 cl, 1 tutam',
    recipeIngOtherCostLabel: 'Maliyet (₺)',
    recipeIngAddBtn: '➕ Malzeme Ekle',
    recipeIngListEmpty: 'Henüz malzeme eklenmedi',
    recipeSaveBtn: '💾 Reçeteyi Kaydet',
    recipeCancelBtn: 'İptal',
    recipeUpdateBtn: '💾 Güncelle',
    recipeLiveLabel: 'Anlık Maliyet',
    recipeIngredients: 'Malzemeler',
    // Toast
    toastRecipeSaved: (name) => `✅ "${name}" kaydedildi`,
    toastRecipeUpdated: (name) => `✅ "${name}" güncellendi`,
    toastRecipeDeleted: (name) => `🗑️ "${name}" silindi`,
    toastRecipeError: (msg) => `❌ Hata: ${msg}`,
    validRecipeName: 'Kokteyl adı zorunludur.',
    validRecipeIngredients: 'En az bir malzeme ekleyin.',

    // ── Prices panel ──────────────────────────────────────
    pricesPanelTitle: 'Alkol Fiyat Tablosu',
    pricesPanelDesc: 'En yüksek piyasa fiyatı baz alınmaktadır. Fiyatlar TL cinsinden şişe başınadır.',
    filterAll: 'Tümü',
    loadingPrices: 'Fiyatlar yükleniyor...',
    noProducts: 'Bu kategoride ürün bulunamadı.',
    highestBadge: '⭐ EN YÜKSEK',
    products: (n) => `${n} ürün`,

    // ── Category names ────────────────────────────────────
    catVotka: '🥃 Votka',
    catCin: '🍸 Cin',
    catViski: '🥃 Viski',
    catRom: '🍹 Rom',
    catTekila: '🌵 Tekila',
    catSarap: '🍷 Şarap',
    catBira: '🍺 Bira',
    catRaki: '🥃 Rakı',
    catLikor: '🍬 Likör',

    // ── Calculator panel ──────────────────────────────────
    calcPanelTitle: '🧮 Maliyet Hesaplayıcı',
    calcPanelDesc: 'Kokteyl veya içki maliyetini hesaplamak için malzemeleri ekleyin.',
    calcAddIngredient: 'Malzeme Ekle',
    calcIngredientType: 'Malzeme Tipi',
    calcTypeAlcohol: '🥃 Alkol',
    calcTypeYield: '🍋 Yarı Mamül (Meyve)',
    calcCategory: 'Kategori',
    calcProduct: 'Ürün',
    calcAmount: 'Miktar (cl)',
    calcFruitIngredient: 'Meyve/Malzeme',
    calcQuantity: 'Adet',
    calcUnitPrice: 'Birim Fiyat (₺/adet)',
    calcUnitPricePh: 'örn: 8.50',
    calcAddBtn: '➕ Malzeme Ekle',
    calcListTitle: 'Hesaplama Listesi',
    calcClearBtn: '🗑️ Temizle',
    calcEmptyState: 'Henüz malzeme eklenmedi',
    calcTotalLabel: 'Toplam Maliyet',
    calcTotalNote: '* En yüksek piyasa fiyatına göre hesaplanmıştır',
    calcCalcBtn: '⚡ Maliyeti Hesapla',
    calcNoProduct: 'Bu kategoride ürün yok',

    // ── Yields panel ──────────────────────────────────────
    yieldsPanelTitle: '🍋 Meyve Verim Tablosu',
    yieldsPanelDesc: 'Yarı mamüller için meyve başına ortalama juice çıktısı (cl cinsinden).',
    yieldsLoading: 'Yükleniyor...',
    yieldsRange: (min, max, unit) => `Aralık: ${min} – ${max} cl/${unit}`,

    // ── Manual panel ──────────────────────────────────────
    manualPanelTitle: '✏️ Manuel Fiyat Girişi',
    manualPanelDesc: 'Otomatik scraping başarısız olursa veya özel fiyat girmek istersen buradan ekleyebilirsin.',
    manualAddTitle: 'Yeni Fiyat Ekle / Güncelle',
    manualCategory: 'Kategori *',
    manualVolume: 'Hacim (ml) *',
    manualProductName: 'Ürün Adı *',
    manualProductNamePh: 'örn: Absolut Vodka 1L',
    manualPrice: 'Fiyat (₺) *',
    manualPricePh: 'örn: 1850',
    manualSaveBtn: '💾 Kaydet',
    manualTipsTitle: '💡 İpuçları',
    manualTip1: 'Aynı isimli bir ürün eklenirse üzerine yazılır.',
    manualTip2: 'Manuel girilen fiyatlar otomatik güncelleme sırasında korunur.',
    manualTip3: 'Rakip mağazada daha yüksek fiyat gördüysen buraya ekleyebilirsin.',
    manualTip4: 'Fiyat tablolarında <strong>M</strong> etiketi manuel girişleri gösterir.',
    manualQuickCalcTitle: 'Hızlı cl Maliyet Hesabı',
    manualQcPricePh: 'Fiyat ₺',

    // ── Source labels ─────────────────────────────────────
    sourceMigros: 'Migros',
    sourceA101: 'A101',
    sourceCarrefour: 'CarrefourSA',
    sourceDefault: 'Piyasa',
    sourceManuel: 'M',

    // ── Toast messages ────────────────────────────────────
    toastLoaded: '✅ Fiyatlar yüklendi',
    toastRefreshStarted: '🔄 Güncelleme başladı. 2-3 dakika sonra sayfayı yenileyin.',
    toastRefreshFailed: (msg) => `❌ Güncelleme başlatılamadı: ${msg}`,
    toastSaved: (name) => `✅ ${name} kaydedildi`,
    toastNoProduct: 'Ürün seçilmedi',
    toastNoIngredient: 'Malzeme seçilmedi',
    toastConnectError: '❌ Backend\'e bağlanılamadı. Lütfen sunucuyu başlatın.',
    toastSaveSuccess: (name) => `✅ ${name} başarıyla kaydedildi!`,

    // ── Validation ────────────────────────────────────────
    validRequired: 'Ürün adı ve fiyat zorunludur.',
    validBackendError: '❌ Backend\'e bağlanılamadı. Sunucunun çalıştığından emin olun: npm start (backend klasöründe)',
    validBackendHint: 'Terminal\'de backend/ klasörüne geçip npm start çalıştırın',

    // ── Per-cl label ──────────────────────────────────────
    perCl: '₺/cl',
  },

  en: {
    // ── Meta ──────────────────────────────────────────────
    pageTitle: '🍸 BarCost — Alcohol Price & Cost Calculator',
    metaDesc: 'Bar cost calculator — automatic alcohol bottle price tracking and semi-finished product yield calculation',
    htmlLang: 'en',

    // ── Header ────────────────────────────────────────────
    logoSub: 'Alcohol Price Tracker & Cost Calculator',
    statusConnecting: 'Connecting...',
    statusLive: 'Live Data',
    statusDefault: 'Default Prices',
    statusError: 'Connection Error',
    refreshBtn: 'Update Prices',

    // ── Update bar ────────────────────────────────────────
    lastUpdateLoading: '⏰ Loading last update...',
    lastUpdatePrefix: '⏰ Last update:',
    lastUpdateJustNow: 'Just now',
    lastUpdateMinAgo: (n) => `${n} minute${n !== 1 ? 's' : ''} ago`,
    lastUpdateHourAgo: (n) => `${n} hour${n !== 1 ? 's' : ''} ago`,
    cacheStale: '⚠️ Stale data (24h+)',
    cacheOk: '✅ Up to date',
    productCount: (n) => `${n} products`,

    // ── Tabs ──────────────────────────────────────────────
    tabPrices: '💰 Alcohol Prices',
    tabCalculator: '🧮 Cost Calculator',
    tabYields: '🍋 Fruit Yields',
    tabManual: '✏️ Manual Price Entry',
    tabRecipes: '🍹 Cocktail Recipes',

    // ── Recipes panel ─────────────────────────────────────
    recipesPanelTitle: '🍹 Cocktail Recipes',
    recipesPanelDesc: 'Create your own cocktails, enter ingredients, and calculate the cost instantly.',
    recipesNewBtn: '+ New Recipe',
    recipesEmptyTitle: 'No recipes yet',
    recipesEmptyDesc: 'Use the form on the right to create your first cocktail.',
    recipesCount: (n) => `${n} recipe${n !== 1 ? 's' : ''}`,
    recipesCost: 'Estimated Cost',
    recipesIngCount: (n) => `${n} ingredient${n !== 1 ? 's' : ''}`,
    recipesEditBtn: '✏️ Edit',
    recipesDeleteBtn: '🗑️ Delete',
    recipesDeleteConfirm: (name) => `Are you sure you want to delete "${name}"?`,
    // Editor
    recipeEditorNewTitle: 'New Recipe',
    recipeEditorEditTitle: 'Edit Recipe',
    recipeNameLabel: 'Cocktail Name *',
    recipeNamePh: 'e.g. Mojito, Negroni, Margarita...',
    recipeDescLabel: 'Description (optional)',
    recipeDescPh: 'Serving notes, garnish, etc.',
    recipeColorLabel: 'Card Color',
    recipeIngTitle: 'Ingredients',
    recipeIngTypeLabel: 'Ingredient Type',
    recipeIngTypeAlcohol: '🥃 Alcohol',
    recipeIngTypeYield: '🍋 Fruit / Semi-finished',
    recipeIngTypeOther: '🧂 Other (syrup, soda...)',
    recipeIngCatLabel: 'Category',
    recipeIngProductLabel: 'Product',
    recipeIngAmountLabel: 'Amount (cl)',
    recipeIngFruitLabel: 'Fruit / Ingredient',
    recipeIngQtyLabel: 'Quantity',
    recipeIngUnitPriceLabel: 'Unit Price (₺/unit)',
    recipeIngOtherNameLabel: 'Ingredient Name',
    recipeIngOtherNamePh: 'e.g. Simple syrup, Soda water',
    recipeIngOtherAmountLabel: 'Amount (optional)',
    recipeIngOtherAmountPh: 'e.g. 2 cl, 1 dash',
    recipeIngOtherCostLabel: 'Cost (₺)',
    recipeIngAddBtn: '➕ Add Ingredient',
    recipeIngListEmpty: 'No ingredients added yet',
    recipeSaveBtn: '💾 Save Recipe',
    recipeCancelBtn: 'Cancel',
    recipeUpdateBtn: '💾 Update',
    recipeLiveLabel: 'Live Cost',
    recipeIngredients: 'Ingredients',
    // Toast
    toastRecipeSaved: (name) => `✅ "${name}" saved`,
    toastRecipeUpdated: (name) => `✅ "${name}" updated`,
    toastRecipeDeleted: (name) => `🗑️ "${name}" deleted`,
    toastRecipeError: (msg) => `❌ Error: ${msg}`,
    validRecipeName: 'Cocktail name is required.',
    validRecipeIngredients: 'Add at least one ingredient.',

    // ── Prices panel ──────────────────────────────────────
    pricesPanelTitle: 'Alcohol Price Table',
    pricesPanelDesc: 'Highest market price is used as the base. Prices are in TRY per bottle.',
    filterAll: 'All',
    loadingPrices: 'Loading prices...',
    noProducts: 'No products found in this category.',
    highestBadge: '⭐ HIGHEST',
    products: (n) => `${n} products`,

    // ── Category names ────────────────────────────────────
    catVotka: '🥃 Vodka',
    catCin: '🍸 Gin',
    catViski: '🥃 Whisky',
    catRom: '🍹 Rum',
    catTekila: '🌵 Tequila',
    catSarap: '🍷 Wine',
    catBira: '🍺 Beer',
    catRaki: '🥃 Raki',
    catLikor: '🍬 Liqueur',

    // ── Calculator panel ──────────────────────────────────
    calcPanelTitle: '🧮 Cost Calculator',
    calcPanelDesc: 'Add ingredients to calculate the cost of a cocktail or drink.',
    calcAddIngredient: 'Add Ingredient',
    calcIngredientType: 'Ingredient Type',
    calcTypeAlcohol: '🥃 Alcohol',
    calcTypeYield: '🍋 Semi-finished (Fruit)',
    calcCategory: 'Category',
    calcProduct: 'Product',
    calcAmount: 'Amount (cl)',
    calcFruitIngredient: 'Fruit / Ingredient',
    calcQuantity: 'Quantity',
    calcUnitPrice: 'Unit Price (₺/unit)',
    calcUnitPricePh: 'e.g. 8.50',
    calcAddBtn: '➕ Add Ingredient',
    calcListTitle: 'Calculation List',
    calcClearBtn: '🗑️ Clear',
    calcEmptyState: 'No ingredients added yet',
    calcTotalLabel: 'Total Cost',
    calcTotalNote: '* Calculated based on highest market price',
    calcCalcBtn: '⚡ Calculate Cost',
    calcNoProduct: 'No products in this category',

    // ── Yields panel ──────────────────────────────────────
    yieldsPanelTitle: '🍋 Fruit Yield Table',
    yieldsPanelDesc: 'Average juice output per fruit for semi-finished ingredients (in cl).',
    yieldsLoading: 'Loading...',
    yieldsRange: (min, max, unit) => `Range: ${min} – ${max} cl/${unit}`,

    // ── Manual panel ──────────────────────────────────────
    manualPanelTitle: '✏️ Manual Price Entry',
    manualPanelDesc: 'If automatic scraping fails or you want to enter a custom price, add it here.',
    manualAddTitle: 'Add / Update Price',
    manualCategory: 'Category *',
    manualVolume: 'Volume (ml) *',
    manualProductName: 'Product Name *',
    manualProductNamePh: 'e.g. Absolut Vodka 1L',
    manualPrice: 'Price (₺) *',
    manualPricePh: 'e.g. 1850',
    manualSaveBtn: '💾 Save',
    manualTipsTitle: '💡 Tips',
    manualTip1: 'Adding a product with the same name will overwrite it.',
    manualTip2: 'Manually entered prices are preserved during auto-updates.',
    manualTip3: 'If you find a higher price at a competitor, add it here.',
    manualTip4: 'The <strong>M</strong> badge in the price table indicates manual entries.',
    manualQuickCalcTitle: 'Quick cl Cost Calculation',
    manualQcPricePh: 'Price ₺',

    // ── Source labels ─────────────────────────────────────
    sourceMigros: 'Migros',
    sourceA101: 'A101',
    sourceCarrefour: 'CarrefourSA',
    sourceDefault: 'Market',
    sourceManuel: 'M',

    // ── Toast messages ────────────────────────────────────
    toastLoaded: '✅ Prices loaded',
    toastRefreshStarted: '🔄 Update started. Reload the page in 2-3 minutes.',
    toastRefreshFailed: (msg) => `❌ Update could not start: ${msg}`,
    toastSaved: (name) => `✅ ${name} saved`,
    toastNoProduct: 'No product selected',
    toastNoIngredient: 'No ingredient selected',
    toastConnectError: '❌ Cannot connect to backend. Please start the server.',
    toastSaveSuccess: (name) => `✅ ${name} saved successfully!`,

    // ── Validation ────────────────────────────────────────
    validRequired: 'Product name and price are required.',
    validBackendError: '❌ Cannot connect to backend. Make sure the server is running: npm start (in the backend folder)',
    validBackendHint: 'In your terminal, go to the backend/ folder and run npm start',

    // ── Per-cl label ──────────────────────────────────────
    perCl: '₺/cl',
  },
};

// Category display map (language-aware)
export const CATEGORY_META = {
  tr: {
    votka: { emoji: '🥃', label: 'Votka' },
    cin:   { emoji: '🍸', label: 'Cin' },
    viski: { emoji: '🥃', label: 'Viski' },
    rom:   { emoji: '🍹', label: 'Rom' },
    tekila:{ emoji: '🌵', label: 'Tekila' },
    sarap: { emoji: '🍷', label: 'Şarap' },
    bira:  { emoji: '🍺', label: 'Bira' },
    raki:  { emoji: '🥃', label: 'Rakı' },
    'likör':{ emoji: '🍬', label: 'Likör' },
  },
  en: {
    votka: { emoji: '🥃', label: 'Vodka' },
    cin:   { emoji: '🍸', label: 'Gin' },
    viski: { emoji: '🥃', label: 'Whisky' },
    rom:   { emoji: '🍹', label: 'Rum' },
    tekila:{ emoji: '🌵', label: 'Tequila' },
    sarap: { emoji: '🍷', label: 'Wine' },
    bira:  { emoji: '🍺', label: 'Beer' },
    raki:  { emoji: '🥃', label: 'Raki' },
    'likör':{ emoji: '🍬', label: 'Liqueur' },
  },
};

// Category select options (language-aware)
export const CATEGORY_OPTIONS = {
  tr: [
    { value: 'votka',  label: 'Votka'  },
    { value: 'cin',    label: 'Cin'    },
    { value: 'viski',  label: 'Viski'  },
    { value: 'rom',    label: 'Rom'    },
    { value: 'tekila', label: 'Tekila' },
    { value: 'sarap',  label: 'Şarap'  },
    { value: 'bira',   label: 'Bira'   },
    { value: 'raki',   label: 'Rakı'   },
    { value: 'likör',  label: 'Likör'  },
  ],
  en: [
    { value: 'votka',  label: 'Vodka'   },
    { value: 'cin',    label: 'Gin'     },
    { value: 'viski',  label: 'Whisky'  },
    { value: 'rom',    label: 'Rum'     },
    { value: 'tekila', label: 'Tequila' },
    { value: 'sarap',  label: 'Wine'    },
    { value: 'bira',   label: 'Beer'    },
    { value: 'raki',   label: 'Raki'    },
    { value: 'likör',  label: 'Liqueur' },
  ],
};

// ── Active language state ────────────────────────────────────
let _lang = localStorage.getItem('barcost-lang') || 'tr';

export function getLang() { return _lang; }

export function setLang(lang) {
  if (!LOCALES[lang]) return;
  _lang = lang;
  localStorage.setItem('barcost-lang', lang);
  document.documentElement.lang = LOCALES[lang].htmlLang;
  document.title = LOCALES[lang].pageTitle;
}

/** Translate a key. Supports function values: t('lastUpdateMinAgo', 5) */
export function t(key, ...args) {
  const val = LOCALES[_lang]?.[key] ?? LOCALES['tr'][key] ?? key;
  return typeof val === 'function' ? val(...args) : val;
}
