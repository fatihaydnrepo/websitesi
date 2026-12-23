# websitesi

Fatih Aydın'ın kişisel sitesi ve blogu. [Astro](https://astro.build) ile üretilen statik bir site; İngilizce (varsayılan) ve Türkçe.

## Yazı ve fotoğraf eklemek

**Panelden (önerilen):** sitede `/admin` adresini aç → *Sign in using access token* → GitHub'da
`websitesi` reposuna **Contents: Read and write** izni olan bir
[fine-grained token](https://github.com/settings/personal-access-tokens/new) yapıştır.
Panelde yazdığın her yazı ve yüklediğin her fotoğraf bu repoya commit olarak gider; site yeniden derlenince yayına çıkar.

Yerelde: `npm run dev` çalıştır, Chrome/Edge'de `http://localhost:4321/admin` aç → *Work with local repository* seç.

**Elle:** `src/content/posts/en/<ad>.md` ve aynı adla `src/content/posts/tr/<ad>.md` oluştur. Aynı dosya adı = aynı yazının çevirisi.

```md
---
title: Başlık
description: Kısa özet
date: 2026-12-19
category: travel   # travel | food | notes
cover: /uploads/foto.jpg   # isteğe bağlı
draft: false
---

Yazı...
```

Fotoğraflar `public/uploads/` klasörüne. Profil, "Şu sıralar", yol haritası ve yetenekler: `src/data/profile.json` (panelde *Profil*).

## Geliştirme

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/
```

## Güvenlik kutusu

Ana sayfanın altındaki kutu `scripts/security.mjs` ile her derlemede üretilir (`public/security.json`, repoya girmez).
Kaynaklar CISA KEV ve resmî CVE listesi. Azure pipeline her gün 05:00 UTC'de siteyi yeniden derler.
Gösterilecek ürünler script'teki `KNOWN` listesinde.

## Yayınlama

Çıktı tamamen statik (`dist/`), her yerde çalışır:

- **Docker:** `docker build --build-arg SITE_URL=https://alanadin.com -t websitesi . && docker run -p 8080:80 websitesi`
- **Cloudflare Pages / GitHub Pages / Netlify:** build komutu `npm run build`, çıktı klasörü `dist`.

Domain gelince `SITE_URL` değerini ver (sitemap, RSS ve paylaşım önizlemeleri bunu kullanır).

## Dallar

- `circleci-project-setup` (varsayılan dal): yeni site. İleride GitHub ayarlarından adını `main` yapabilirsin; o zaman `public/admin/config.yml` içindeki `branch` değerini de güncelle.
- `old`: eski tek sayfalık DevOps sitesi (HTML/CSS, CircleCI, Helm chart) olduğu gibi duruyor.
