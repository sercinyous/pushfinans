# Pusholder - Gelir & Gider Takip

Aylık gelir ve giderlerinizi kategori ve isim bazlı takip edebileceğiniz web uygulaması.

## Özellikler
- 💰 Gelir ve gider kaydı (kişi/firma adı ile)
- 📊 Aylık özet, bakiye ve tasarruf oranı
- 📈 Son 6 ay trend grafiği
- 🍩 Kategori bazlı dağılım grafikleri
- ✏️ Düzenleme ve silme
- 💾 localStorage ile kalıcı veri saklama

## Vercel'e Deploy

### Yöntem 1: GitHub üzerinden (önerilen)
1. Bu klasörü bir GitHub reposuna push edin
2. [vercel.com](https://vercel.com) adresine gidin
3. "New Project" → GitHub reponuzu seçin
4. Framework: **Vite** otomatik algılanacak
5. "Deploy" butonuna tıklayın

### Yöntem 2: Vercel CLI ile
```bash
npm install -g vercel
cd pusholder
vercel
```

### Yöntem 3: Drag & Drop
1. Önce projeyi build edin:
```bash
npm install
npm run build
```
2. [vercel.com](https://vercel.com) → "New Project" → `dist` klasörünü sürükleyin

## Lokal Geliştirme
```bash
npm install
npm run dev
```
Tarayıcıda `http://localhost:5173` adresini açın.
