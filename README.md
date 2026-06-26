# 🍸 BarCost — Alkol Fiyat Takip & Maliyet Hesaplayıcı

Türk market zincirlerinden (Migros, A101, CarrefourSA) alkol şişe fiyatlarını otomatik scrapeleyerek **en yüksek piyasa fiyatını** baz alan bir bar maliyet hesaplama sistemi.

---

## 🚀 Kurulum & Çalıştırma

### 1. Backend'i Başlat

```bash
cd backend
npm install
npm start
# → http://localhost:3001
```

### 2. Frontend'i Başlat (yeni terminal)

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## 📋 Özellikler

### 💰 Alkol Fiyat Tablosu
- **Kategori bazlı** fiyat görüntüleme: Votka, Cin, Viski, Rom, Tekila, Şarap, Bira, Rakı, Likör
- **En yüksek fiyat** stratejisi: Birden fazla kaynaktan çekilen fiyatlarda en yüksek baz alınır
- **Kaynak göstergesi**: Fiyatın hangi marketten alındığını gösterir
- **cl başına maliyet** otomatik hesaplanır

### 🧮 Maliyet Hesaplayıcı
- Kokteyl veya içki malzemeleri ekle
- Alkol + yarı mamül (meyve suyu) maliyetlerini birleştir
- Anında toplam maliyet hesaplama

### 🍋 Meyve Verim Tablosu
Yarı mamüller için meyve başına ortalama juice miktarı:
| Meyve | Ortalama |
|-------|----------|
| Limon | 3.5 cl/adet |
| Lime | 2.5 cl/adet |
| Portakal | 10 cl/adet |
| Greyfurt | 12 cl/adet |
| Nar | 6.5 cl/adet |
| ve daha fazlası... | |

### ✏️ Manuel Fiyat Girişi
- Otomatik scraping çalışmadığında manuel fiyat ekle
- Manuel girişler otomatik güncellemelerde korunur
- Hızlı "₺/cl" hesaplama aracı

---

## 🔌 API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/prices` | Tüm fiyatlar |
| GET | `/api/prices/:category` | Kategori bazlı |
| POST | `/api/prices/refresh` | Scraping'i tetikle |
| POST | `/api/prices/manual` | Manuel fiyat ekle |
| DELETE | `/api/prices/:category/:name` | Ürün sil |
| GET | `/api/yields` | Meyve verim tablosu |
| POST | `/api/calculator` | Maliyet hesapla |
| GET | `/api/status` | Sistem durumu |

---

## ⚠️ Önemli Notlar

- **İlk çalıştırmada** Türkiye 2024-2025 piyasa fiyatları baz alınır (varsayılan fiyatlar)
- **Scraping** sitenin yapısına bağlıdır; marketler siteyi güncellerse scraper çalışmayabilir
- **Manuel güncelleme** için arayüzdeki "Fiyatları Güncelle" butonunu kullan
- Fiyatlar `backend/data/prices.json` dosyasında saklanır
