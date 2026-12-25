# ICARE-PET Pet Nebulizer — Final Storefront & Shopify Section (`www.catnebulizer.com`)

Complete English storefront & interactive mask size finder for the **ICARE-PET** portable pet nebulizer (`ICP-PNB5`) and official silicone masks (`ICP-MK01`, `ICP-MK02`, `ICP-MK03`), styled after `https://theaerokat.com`'s editorial structure and harmonized with the official **ICARE-PET NBM-5B color-box palette** (clinical ocean blue `#1F789F` / `#12455D`, brand orange `#F07B1A`, respiratory mint-teal `#2B9E8F`, and crisp white-dominant sections).

## Directory Inventory

```text
icare-pet-aerokat-style/
├── index.html                               # Standalone interactive English preview
├── styles.css                               # Scoped design system (.icp-ak)
├── app.js                                   # Size finder, dual-unit sync, video switcher, FAQ & cart
├── preview.html                             # Offline screenshot & preview hub
├── README.md                                # Project & Shopify deployment reference
├── img/
│   ├── hero-cat.jpg                         # Main Hero photo (Ragdoll cat using ICP-MK01)
│   ├── hero-device.png                      # ICP-PNB5 handheld nebulizer unit
│   ├── icare-pet-logo.png                   # Official transparent ICARE-PET logo
│   ├── masks-all.jpg                        # All 3 masks comparison
│   ├── mask-S.jpg / mask-M.jpg / mask-L.jpg # Individual official masks
│   ├── measure-cat.jpg / measure-dog.jpg    # Front-muzzle measurement reference photos
│   ├── usage-cat.jpg / usage-dog.jpg / usage-dog-start.jpg
│   ├── dog-M-1.jpg .. dog-M-4.jpg
│   └── cat-usage.mp4 / dog-usage.mp4
├── preview/
│   ├── desktop-hero.png                     # Desktop Hero screenshot (1440×920)
│   ├── desktop-full.png                     # Full desktop page screenshot
│   ├── mobile-390.png                       # Mobile Hero screenshot (390×844, white-dominant)
│   ├── mobile-order-summary.png             # Mobile Order Summary drawer (single-row qty + Remove)
│   └── 紫色调.png                           # Archived previous purple-tone full-page screenshot
└── shopify/
    └── icare-pet-aerokat-section.liquid     # Drop-in Shopify OS 2.0 section (~96.5 KB, Dawn/Horizon-safe)
```

## Finalized Storefront Features

- **Color & Layout**: Color-box ocean blue (`#1F789F`) + brand orange (`#F07B1A`) + mint-teal (`#2B9E8F`); desktop Hero & bottom footer use deep ocean blue while mobile Hero and all middle sections (`Video Demos`, `Advantages`, `Product Spotlight`, `Specs`, `Masks`, `Size Finder`, `How to Measure`, `Care Scenarios`, `FAQ`) use crisp medical white with ocean-blue accents.
- **Top Header Navigation**: Automatically mounts `Video Demos`, `Advantages`, `Nebulizer`, `Masks`, `Size Finder`, `How to Measure`, and `FAQ` right beside `Home` outside Horizon's `<header-menu>` (plus mobile hamburger drawer), with clean static section anchors (`#icp-videos`, `#icp-advantages`, `#icp-product`, `#icp-masks`, `#icp-finder`, `#icp-measure`, `#icp-faq`).
- **Video Section (Right After Hero)**: Pure 2-video switcher defaulting to **Cat (`ICP-MK01`)** first and **Dog (`ICP-MK02`)** second; bottom thumbnails show **Now Playing** on the left and the other video on the right.
- **Order Summary & Direct Checkout**: Built-in slide-out `Order Summary & Checkout` drawer with traditional compact single-row quantity steppers (`− / +`), per-item `Remove`, `Clear all items`, and direct Shopify Checkout permalink (`/cart/<variantId>:<qty>,...` → `/checkouts/cn/...`), plus mobile top-right header cart direct-to-payment support.
- **Shipping & Warranty**: Free US Shipping (`Estimated 3–5 business days`), USD pricing, 1-Year Limited Warranty.

## Official Products & Shopify Variant IDs (US Market · USD)

| Product | SKU | Price | Shopify Variant ID | Official Dimensions |
| :--- | :--- | :---: | :---: | :--- |
| Nebulizer Main Unit | `ICP-PNB5` | `$65.00` | `68906465263706` | `50 × 66 × 100 mm`, `~98 g`, `MMAD 3.0±0.5 µm` |
| Small Mask (S) | `ICP-MK01` | `$28.00` | `68906735763546` | Ø `4.5 cm`, opening `14 cm`, inner `23 cm`, depth `7 cm` |
| Medium Mask (M) | `ICP-MK02` | `$32.00` | `68906741530714` | Ø `9 cm`, opening `30 cm`, bottom `23 cm`, depth `11 cm` |
| Large Mask (L) | `ICP-MK03` | `$38.00` | `68906746708058` | Ø `11 cm`, opening `33 cm`, bottom `26 cm`, depth `12.5 cm` |

- **Sizing Rule**: Measure circumference around the very front tip of the muzzle (nose tip and mouth underneath). Suitable whenever front circumference ≤ mask opening circumference; long snouts do not need to fit completely inside.
- **Company**: `ICARE-PET` · `Add: B32 11/F, WongKing Industrial Building, No.2 Tai Yau Street, KL, HK.` · `info@icare-pet.com`

## Shopify CDN & Installation

- **Image CDN Base**: `https://cdn.shopify.com/s/files/1/0788/8361/8906/files`
- **Cat Video MP4**: `https://cdn.shopify.com/videos/c/vp/4ce1d1af69de446c83a87705f1aecfb1/4ce1d1af69de446c83a87705f1aecfb1.HD-720p-4.5Mbps-106577541.mp4`
- **Dog Video MP4**: `https://cdn.shopify.com/videos/c/vp/bfcb04dcb4484bd4a8a224dcb6c66ea2/bfcb04dcb4484bd4a8a224dcb6c66ea2.HD-720p-4.5Mbps-106577540.mp4`
- **Deploy**: Paste [`shopify/icare-pet-aerokat-section.liquid`](shopify/icare-pet-aerokat-section.liquid) into `sections/icare-pet-aerokat-section.liquid` in Shopify Theme Code Editor, then select `hero-cat.jpg` in Theme Editor's `Hero Main Image` picker (or upload `img/hero-cat.jpg` to **Content → Files**).
