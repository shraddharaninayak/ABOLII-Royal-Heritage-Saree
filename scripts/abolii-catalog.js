/**
 * ABOLII | Royal Heritage Sarees — Central Saree Catalogue & Collection Data
 * --------------------------------------------------------------------------
 * Demonstration catalogue (sample products, specifications, & INR prices).
 * Structured cleanly so authentic ABOLII inventory can replace entries easily.
 */
(function () {
  'use strict';

  var CATALOG = {
    note: 'Demonstration saree products and indicative pricing crafted for ABOLII | Royal Heritage Sarees.',
    currencySymbol: '₹',

    categories: {
      'all': {
        title: 'All Heritage Sarees',
        eyebrow: 'ABOLII Atelier',
        description: 'Explore our complete heirloom archive of handwoven Banarasi brocades, Kancheepuram mulberry silks, feather-light Chanderi organzas, and pure handloom cotton sarees.'
      },
      'new-arrivals': {
        title: 'New Arrivals',
        eyebrow: 'Latest Expressions',
        description: 'Fresh from master handlooms across Varanasi, Kancheepuram, Chanderi, and Paithan — our newest silk and zari drapes of the season.'
      },
      'restocked': {
        title: 'Back in Loom',
        eyebrow: 'Signature Editions',
        description: 'Returning heirloom weaves and Patron favourites, freshly completed by our master weaving families.'
      },
      'archive-edit': {
        title: 'Festive Archive & Collector’s Edit',
        eyebrow: 'Curated Privilege',
        description: 'Selected archival weaves and seasonal festive sarees available in limited quantities.'
      },
      'banarasi-sarees': {
        title: 'Banarasi Sarees',
        eyebrow: 'Varanasi Loom Heritage',
        description: 'Opulent Katan silk, kadhua floral jaals, and timeless gold-zari borders handwoven in the historic ateliers of Banaras.'
      },
      'kanjivaram-sarees': {
        title: 'Kanjivaram Sarees',
        eyebrow: 'Kancheepuram Craft',
        description: 'Pure three-ply mulberry silk anchored with traditional korvai temple borders and luminous real-zari pallus.'
      },
      'silk-sarees': {
        title: 'Silk Sarees',
        eyebrow: 'Pure Mulberry & Tissue',
        description: 'Fluid, heirloom silk sarees crafted to drape with architectural grace for celebrations, receptions, and evening soirées.'
      },
      'handloom-sarees': {
        title: 'Handloom Sarees',
        eyebrow: 'Artisan Wooden Looms',
        description: 'Authentic regional weaves spun slowly by hand on wooden pit and throw-shuttle looms across India.'
      },
      'organza-sarees': {
        title: 'Organza Sarees',
        eyebrow: 'Ethereal Sheer Weaves',
        description: 'Translucent Chanderi and kora silk organza sarees graced with delicate spun-gold motifs and scalloped zari borders.'
      },
      'cotton-sarees': {
        title: 'Cotton Sarees',
        eyebrow: 'Whisper-Light Comfort',
        description: 'Breathable handspun mulmul, Chanderi cotton-silk, and khadi sarees woven for understated everyday elegance.'
      },
      'bridal-sarees': {
        title: 'Bridal Sarees',
        eyebrow: 'Trousseau & Ceremony',
        description: 'Regal sindoor reds, vermilion silks, and antique gold kadhua brocades crafted for the Indian bride.'
      },
      'festive-sarees': {
        title: 'Festive Sarees',
        eyebrow: 'Jewel-Toned Radiance',
        description: 'Burnished gold tissues, peacock emeralds, and twilight brocades curated for festivals and auspicious gatherings.'
      },
      'bridal-collection': {
        title: 'Bridal Collection',
        eyebrow: 'Heirloom Trousseau',
        description: 'Grand bridal Kanjivarams and Banarasi Katan sarees designed to be cherished across generations.'
      },
      'wedding-collection': {
        title: 'Wedding Collection',
        eyebrow: 'Ceremony & Reception',
        description: 'Timeless silks and regal drapes curated for sangeet nights, pheras, and reception galas.'
      },
      'festive-collection': {
        title: 'Festive Collection',
        eyebrow: 'Celebration Edit',
        description: 'Luminous tissue silks, zari brocades, and joyous heirloom palettes for every festive milestone.'
      },
      'royal-collection': {
        title: 'Royal Collection',
        eyebrow: 'Archival Luxury',
        description: 'Collector-grade brocades and noble temple silks inspired by royal Indian palace textiles.'
      },
      'traditional-collection': {
        title: 'Traditional Collection',
        eyebrow: 'Generational Artistry',
        description: 'Honouring classic Indian weave grammars passed down seamlessly from master weaver to connoisseur.'
      },
      'everyday-elegance': {
        title: 'Everyday Elegance',
        eyebrow: 'Grace in Subtlety',
        description: 'Refined linen-silks, Chanderi cottons, and sage handlooms tailored for effortless daytime sophistication.'
      }
    },

    products: [
      {
        id: 'abolii-banarasi-01',
        slug: 'royal-banarasi-silk-saree',
        name: 'Royal Banarasi Silk Saree',
        price: '₹24,500',
        priceNum: 24500,
        category: 'banarasi-sarees',
        categories: ['banarasi-sarees', 'silk-sarees', 'festive-sarees'],
        collections: ['royal-collection', 'wedding-collection', 'festive-collection'],
        isNew: true,
        isRestocked: true,
        onSale: false,
        craft: 'Varanasi Kadhua Katan',
        fabric: '100% Pure Katan Mulberry Silk',
        weaveDetails: 'Handwoven kadhua floral jaal brocade with meenakari border detailing',
        occasion: 'Weddings, Receptions & Heritage Celebrations',
        length: '5.5 metres Saree + 0.9 metres Unstitched Brocade Blouse',
        care: 'Dry clean only. Refold along fresh creases every 3 months and wrap in pure cotton muslin.',
        availability: 'In Stock — Ships in 24–48 Hours',
        shipping: 'Complimentary Insured Express Shipping across India',
        colour: 'Emerald & Antique Gold',
        description: 'Woven on traditional pit looms in Varanasi, this Royal Banarasi Silk Saree layers rich emerald-charcoal katan silk with intricate antique gold zari floral motifs and a deeply patterned pallu.',
        images: [
          'images/abolii-col-banarasi.jpg',
          'images/abolii-prod-banarasi-detail.jpg',
          'images/abolii-about-craft.jpg'
        ],
        swatches: [
          { name: 'Emerald & Antique Gold', hex: '#1B4635', image: 'images/abolii-col-banarasi.jpg' },
          { name: 'Royal Maroon', hex: '#6B1D2F', image: 'images/abolii-about-story.jpg' },
          { name: 'Midnight Indigo', hex: '#1D2A44', image: 'images/abolii-ig-6.jpg' }
        ]
      },
      {
        id: 'abolii-kanjivaram-02',
        slug: 'heritage-kanjivaram-saree',
        name: 'Heritage Kanjivaram Saree',
        price: '₹32,000',
        priceNum: 32000,
        category: 'kanjivaram-sarees',
        categories: ['kanjivaram-sarees', 'silk-sarees', 'bridal-sarees'],
        collections: ['wedding-collection', 'traditional-collection', 'bridal-collection'],
        isNew: true,
        isRestocked: true,
        onSale: false,
        craft: 'Kancheepuram Three-Ply Korvai',
        fabric: 'Pure Mulberry Kanjivaram Silk with Tested Gold Zari',
        weaveDetails: 'Hand-interlocked korvai temple border featuring chakra medallions and rich zari pallu',
        occasion: 'Bridal Ceremonies, Muhurtham & Auspicious Pujas',
        length: '5.5 metres Saree + 0.9 metres Running Zari Border Blouse',
        care: 'Dry clean only with specialist silk care. Avoid direct perfume or steam contact on zari.',
        availability: 'In Stock — Ships in 24–48 Hours',
        shipping: 'Complimentary Insured Heirloom Delivery',
        colour: 'Burgundy & Temple Gold',
        description: 'Crafted by fourth-generation weavers of Kancheepuram, this lustrous burgundy silk Kanjivaram pairs deep jewel richness with wide antique temple borders for unmistakable regal presence.',
        images: [
          'images/abolii-col-kanjivaram.jpg',
          'images/abolii-prod-kanjivaram-detail.jpg',
          'images/abolii-ig-2.jpg'
        ],
        swatches: [
          { name: 'Burgundy & Temple Gold', hex: '#5D1729', image: 'images/abolii-col-kanjivaram.jpg' },
          { name: 'Royal Plum Purple', hex: '#4B1F60', image: 'images/abolii-prod-purple.jpg' },
          { name: 'Forest Veranda Green', hex: '#1F4232', image: 'images/abolii-ig-2.jpg' }
        ]
      },
      {
        id: 'abolii-bridal-03',
        slug: 'traditional-red-bridal-saree',
        name: 'Traditional Red Bridal Saree',
        price: '₹42,000',
        priceNum: 42000,
        category: 'bridal-sarees',
        categories: ['bridal-sarees', 'banarasi-sarees', 'silk-sarees'],
        collections: ['bridal-collection', 'wedding-collection', 'royal-collection'],
        isNew: true,
        isRestocked: false,
        onSale: false,
        craft: 'Archival Bridal Katan Brocade',
        fabric: 'Heavyweight Pure Mulberry Katan Silk & Gold Zari',
        weaveDetails: 'All-over teardrop zari buttis with grand shikargah & paisley woven bridal borders',
        occasion: 'Wedding Pheras, Bridal Trousseau & Anniversary Milestones',
        length: '5.5 metres Saree + 0.9 metres Gold-Trimmed Maroon Blouse',
        care: 'Dry clean only. Store folded individually in acid-free muslin within the ABOLII keepsake box.',
        availability: 'Limited Bridal Release — Ready to Ship',
        shipping: 'Complimentary White-Glove Express Delivery',
        colour: 'Sindoor Maroon & Gold',
        description: 'An heirloom bridal masterpiece drenched in rich sindoor maroon and burnished gold buttis, designed to drape effortlessly under temple arches and warm wedding lamps.',
        images: [
          'images/abolii-about-story.jpg',
          'images/abolii-prod-bridal-detail.jpg',
          'images/abolii-ig-3.jpg'
        ],
        swatches: [
          { name: 'Sindoor Maroon & Gold', hex: '#661923', image: 'images/abolii-about-story.jpg' },
          { name: 'Antique Rosewood Flatlay', hex: '#7A202E', image: 'images/abolii-ig-3.jpg' }
        ]
      },
      {
        id: 'abolii-tissue-04',
        slug: 'elegant-tissue-silk-saree',
        name: 'Elegant Tissue Silk Saree',
        price: '₹18,500',
        priceNum: 18500,
        category: 'silk-sarees',
        categories: ['silk-sarees', 'festive-sarees', 'organza-sarees'],
        collections: ['festive-collection', 'wedding-collection'],
        isNew: true,
        isRestocked: true,
        onSale: false,
        craft: 'Spun Gold Tissue Silk',
        fabric: 'Pure Mulberry Warp with Metallic Zari Tissue Weft',
        weaveDetails: 'Crushed liquid-gold shimmer body framed by fine botanical zari bel borders',
        occasion: 'Sangeet Evenings, Diwali Celebrations & Daylight Weddings',
        length: '5.5 metres Saree + 0.9 metres Gold Tissue Blouse',
        care: 'Dry clean only. Steam lightly from reverse under cotton cloth.',
        availability: 'In Stock — Ships in 24 Hours',
        shipping: 'Complimentary Insured Express Shipping across India',
        colour: 'Burnished Gold',
        description: 'Luminous pure silk-zari tissue that catches warm sunlight with every movement, adorned in delicate woven floral motifs for sunlit palace festivities.',
        images: [
          'images/abolii-ig-1.jpg',
          'images/abolii-ig-5.jpg',
          'images/abolii-col-silk.jpg'
        ],
        swatches: [
          { name: 'Burnished Gold', hex: '#C99F45', image: 'images/abolii-ig-1.jpg' },
          { name: 'Champagne Ivory', hex: '#E8DEC8', image: 'images/abolii-col-silk.jpg' }
        ]
      },
      {
        id: 'abolii-purple-05',
        slug: 'royal-purple-zari-saree',
        name: 'Royal Purple Zari Saree',
        price: '₹29,500',
        priceNum: 29500,
        category: 'kanjivaram-sarees',
        categories: ['kanjivaram-sarees', 'silk-sarees', 'festive-sarees'],
        collections: ['royal-collection', 'festive-collection', 'traditional-collection'],
        isNew: false,
        isRestocked: true,
        onSale: false,
        craft: 'Shot-Silk Palace Weave',
        fabric: 'Pure Shot Mulberry Silk & Antique Zari',
        weaveDetails: 'Regal aubergine-plum silk with crimson undertone iridescence and wide korvai zari border',
        occasion: 'Reception Galas, Festive Evenings & Formal Celebrations',
        length: '5.5 metres Saree + 0.9 metres Unstitched Plum Silk Blouse',
        care: 'Dry clean only. Keep in cool dark wardrobe wrapped in breathable muslin.',
        availability: 'In Stock — Ships in 24–48 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Royal Plum & Gold',
        description: 'Deep aubergine mulberry silk woven with crimson shot threads that shift colour under evening light, bordered by grand temple zari medallions.',
        images: [
          'images/abolii-prod-purple.jpg',
          'images/abolii-prod-kanjivaram-detail.jpg',
          'images/abolii-col-kanjivaram.jpg'
        ],
        swatches: [
          { name: 'Royal Plum & Gold', hex: '#4B1F60', image: 'images/abolii-prod-purple.jpg' },
          { name: 'Deep Burgundy', hex: '#5D1729', image: 'images/abolii-col-kanjivaram.jpg' }
        ]
      },
      {
        id: 'abolii-handloom-06',
        slug: 'classic-handloom-saree',
        name: 'Classic Handloom Saree',
        price: '₹14,200',
        priceNum: 14200,
        category: 'handloom-sarees',
        categories: ['handloom-sarees', 'cotton-sarees'],
        collections: ['everyday-elegance', 'traditional-collection'],
        isNew: true,
        isRestocked: true,
        onSale: false,
        craft: 'Chanderi Throw-Shuttle Loom',
        fabric: 'Pure Chanderi Silk-Cotton Blend',
        weaveDetails: 'Artisan-woven petite coin buttis over a crisp translucent sage canvas with zari selvedge',
        occasion: 'Daytime Gatherings, Intimate Ceremonies & Cultural Events',
        length: '5.5 metres Saree + 0.9 metres Matching Sage Blouse Piece',
        care: 'Dry clean or gentle cold hand wash inside out; dry flat in shade.',
        availability: 'In Stock — Ready to Ship',
        shipping: 'Complimentary Insured Shipping across India',
        colour: 'Sage Mist & Gold',
        description: 'Woven slowly by hand in historic Chanderi workshops, pairing featherweight breathability with understated gold selvedge grace.',
        images: [
          'images/abolii-col-handloom.jpg',
          'images/abolii-ig-4.jpg',
          'images/abolii-about-loom.jpg'
        ],
        swatches: [
          { name: 'Sage Mist & Gold', hex: '#B8C4B8', image: 'images/abolii-col-handloom.jpg' },
          { name: 'Jali Daylight Edit', hex: '#D8DED4', image: 'images/abolii-ig-4.jpg' }
        ]
      },
      {
        id: 'abolii-golden-07',
        slug: 'festive-golden-silk-saree',
        name: 'Festive Golden Silk Saree',
        price: '₹26,400',
        priceNum: 26400,
        category: 'festive-sarees',
        categories: ['festive-sarees', 'silk-sarees', 'banarasi-sarees'],
        collections: ['festive-collection', 'royal-collection'],
        isNew: false,
        isRestocked: true,
        onSale: false,
        compareAtPrice: '₹29,500',
        craft: 'Muga-Toned Zari Brocade',
        fabric: 'Pure Raw Mulberry Silk & Antique Gold Zari',
        weaveDetails: 'Radiant golden ochre silk anchored by rich floral brocade bands',
        occasion: 'Haldi Ceremonies, Diwali, Festive Pujas & Evening Soirées',
        length: '5.5 metres Saree + 0.9 metres Antique Gold Blouse',
        care: 'Dry clean only.',
        availability: 'In Stock — Ships in 24 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Ochre Gold',
        description: 'Inspired by golden courtyard light, this festive pure silk drape showcases rich antique gold brocade craftsmanship with luminous movement.',
        images: [
          'images/abolii-about-craft.jpg',
          'images/abolii-ig-1.jpg',
          'images/abolii-ig-5.jpg'
        ],
        swatches: [
          { name: 'Ochre Gold & Crimson', hex: '#C1922E', image: 'images/abolii-about-craft.jpg' },
          { name: 'Sunlit Pallu Gold', hex: '#D4A84E', image: 'images/abolii-ig-1.jpg' }
        ]
      },
      {
        id: 'abolii-organza-08',
        slug: 'traditional-organza-saree',
        name: 'Traditional Organza Saree',
        price: '₹16,800',
        priceNum: 16800,
        category: 'organza-sarees',
        categories: ['organza-sarees', 'silk-sarees'],
        collections: ['everyday-elegance', 'festive-collection'],
        isNew: true,
        isRestocked: false,
        onSale: true,
        compareAtPrice: '₹19,200',
        craft: 'Woven Kora Silk Organza',
        fabric: '100% Pure Twisted Kora Organza Silk',
        weaveDetails: 'Minimalist champagne-ivory woven body with fine zari botanical medallions',
        occasion: 'Day Receptions, Garden Soirées & Festive Brunches',
        length: '5.5 metres Saree + 0.9 metres Satin-Silk Under-Blouse',
        care: 'Dry clean only. Hang or roll gently to protect crisp organza silhouette.',
        availability: 'In Stock — Ships in 24 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Champagne Ivory',
        description: 'Effortless sculptural elegance meets heirloom detail in this champagne-ivory woven silk organza accented with quiet antique gold buttis.',
        images: [
          'images/abolii-col-silk.jpg',
          'images/abolii-prod-silk-detail.jpg',
          'images/abolii-prod-rose.jpg'
        ],
        swatches: [
          { name: 'Champagne Ivory', hex: '#E6DBC4', image: 'images/abolii-col-silk.jpg' },
          { name: 'Rosewater Champagne', hex: '#DFC6BD', image: 'images/abolii-prod-rose.jpg' }
        ]
      },
      {
        id: 'abolii-midnight-09',
        slug: 'midnight-brocade-banarasi-saree',
        name: 'Midnight Brocade Banarasi Saree',
        price: '₹27,900',
        priceNum: 27900,
        category: 'banarasi-sarees',
        categories: ['banarasi-sarees', 'festive-sarees', 'wedding-collection'],
        collections: ['royal-collection', 'wedding-collection', 'festive-collection'],
        isNew: true,
        isRestocked: false,
        onSale: false,
        craft: 'Twilight Indigo Copper Zari',
        fabric: 'Pure Mulberry Katan Silk & Rose-Copper Zari',
        weaveDetails: 'Intricate jangla vine patterning in warm copper zari over midnight blue silk',
        occasion: 'Evening Receptions, Cocktail Galas & Winter Weddings',
        length: '5.5 metres Saree + 0.9 metres Indigo Brocade Blouse',
        care: 'Dry clean only.',
        availability: 'In Stock — Ships in 24–48 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Midnight Blue & Copper',
        description: 'A dramatic study in midnight indigo and glowing rose-copper zari woven across fluid pure Katan silk for candlelit evening celebrations.',
        images: [
          'images/abolii-ig-6.jpg',
          'images/abolii-prod-midnight-detail.jpg',
          'images/abolii-about-craft.jpg'
        ],
        swatches: [
          { name: 'Midnight Blue & Copper', hex: '#1E2C49', image: 'images/abolii-ig-6.jpg' },
          { name: 'Emerald Gold', hex: '#1B4635', image: 'images/abolii-col-banarasi.jpg' }
        ]
      },
      {
        id: 'abolii-veranda-10',
        slug: 'veranda-emerald-silk-saree',
        name: 'Veranda Emerald Silk Saree',
        price: '₹28,900',
        priceNum: 28900,
        category: 'festive-sarees',
        categories: ['festive-sarees', 'kanjivaram-sarees', 'silk-sarees'],
        collections: ['festive-collection', 'traditional-collection', 'wedding-collection'],
        isNew: true,
        isRestocked: true,
        onSale: false,
        craft: 'Heritage Pavilion Silk',
        fabric: 'Pure Handwoven Mulberry Silk',
        weaveDetails: 'Deep forest emerald body with broad heirloom antique gold zari pallu',
        occasion: 'Mehendi, Festive Ceremonies & Family Celebrations',
        length: '5.5 metres Saree + 0.9 metres Gold-Bordered Emerald Blouse',
        care: 'Dry clean only.',
        availability: 'In Stock — Ready to Ship',
        shipping: 'Complimentary Insured Express Shipping',
        colour: 'Forest Emerald & Gold',
        description: 'Fluid forest-emerald pure silk punctuated with delicate woven motifs and a richly bordered zari pallu designed for graceful motion.',
        images: [
          'images/abolii-ig-2.jpg',
          'images/abolii-col-banarasi.jpg',
          'images/abolii-prod-banarasi-detail.jpg'
        ],
        swatches: [
          { name: 'Forest Emerald & Gold', hex: '#1B4734', image: 'images/abolii-ig-2.jpg' },
          { name: 'Maroon Zari Brocade', hex: '#6B1D2F', image: 'images/abolii-ig-3.jpg' }
        ]
      },
      {
        id: 'abolii-ivory-11',
        slug: 'ivory-pearl-zari-border-saree',
        name: 'Ivory Pearl Zari Border Saree',
        price: '₹21,000',
        priceNum: 21000,
        category: 'silk-sarees',
        categories: ['silk-sarees', 'handloom-sarees'],
        collections: ['traditional-collection', 'everyday-elegance', 'wedding-collection'],
        isNew: false,
        isRestocked: true,
        onSale: true,
        compareAtPrice: '₹24,000',
        craft: 'Pearl-Motif Zari Border',
        fabric: 'Pure Tussar-Mulberry Handloom Silk',
        weaveDetails: 'Crisp natural-dyed warm ivory silk anchored by raised paisley zari border craftsmanship',
        occasion: 'Temple Visits, Morning Ceremonies & Cultural Galas',
        length: '5.5 metres Saree + 0.9 metres Ivory Silk Blouse',
        care: 'Dry clean only.',
        availability: 'In Stock — Ships in 24 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Warm Ivory & Pearl Gold',
        description: 'Pure, quiet opulence expressed in luminous ivory handloom silk finished with densely embroidered antique gold paisley borders.',
        images: [
          'images/abolii-ig-5.jpg',
          'images/abolii-col-silk.jpg',
          'images/abolii-prod-silk-detail.jpg'
        ],
        swatches: [
          { name: 'Warm Ivory & Gold', hex: '#EAE0CE', image: 'images/abolii-ig-5.jpg' },
          { name: 'Champagne', hex: '#E3D4BC', image: 'images/abolii-col-silk.jpg' }
        ]
      },
      {
        id: 'abolii-loom-12',
        slug: 'crimson-loom-artisan-banarasi',
        name: 'Crimson Loom Artisan Banarasi',
        price: '₹36,000',
        priceNum: 36000,
        category: 'bridal-sarees',
        categories: ['bridal-sarees', 'banarasi-sarees', 'handloom-sarees'],
        collections: ['bridal-collection', 'royal-collection', 'traditional-collection'],
        isNew: false,
        isRestocked: false,
        onSale: false,
        craft: 'Single-Shuttle Atelier Weave',
        fabric: 'Hand-reeled Pure Mulberry Silk & Tested Gold Zari',
        weaveDetails: 'Over 180 artisan loom hours creating dense floral vines in pure crimson and antique gold',
        occasion: 'Bridal Trousseau, Heirloom Collector’s Piece',
        length: '5.5 metres Saree + 0.9 metres Artisan Woven Blouse',
        care: 'Dry clean only. Store in breathable muslin.',
        availability: 'Atelier Piece — Ships in 48 Hours',
        shipping: 'Complimentary Insured Delivery',
        colour: 'Crimson & Antique Gold',
        description: 'A tribute to the master weavers of India, woven directly on traditional wooden throw-shuttle looms in deep festive crimson and real-feel zari.',
        images: [
          'images/abolii-about-loom.jpg',
          'images/abolii-ig-3.jpg',
          'images/abolii-col-bridal.jpg'
        ],
        swatches: [
          { name: 'Crimson & Antique Gold', hex: '#8A1C2A', image: 'images/abolii-about-loom.jpg' },
          { name: 'Deep Bridal Maroon', hex: '#631823', image: 'images/abolii-col-bridal.jpg' }
        ]
      },
      {
        id: 'abolii-cotton-13',
        slug: 'heirloom-chanderi-cotton-saree',
        name: 'Heirloom Chanderi Cotton Saree',
        price: '₹8,900',
        priceNum: 8900,
        category: 'cotton-sarees',
        categories: ['cotton-sarees', 'handloom-sarees'],
        collections: ['everyday-elegance', 'traditional-collection'],
        isNew: false,
        isRestocked: true,
        onSale: true,
        compareAtPrice: '₹10,500',
        craft: 'Handspun Mulmul & Chanderi Border',
        fabric: '100% Organic Handspun Chanderi Cotton with Zari Edge',
        weaveDetails: 'Featherlight airy drape with fine woven golden geometric temples along the hem',
        occasion: 'Everyday Elegance, Summer Gatherings & Atelier Visits',
        length: '5.5 metres Saree + 0.9 metres Handloom Cotton Blouse',
        care: 'Gentle hand wash in mild silk detergent or dry clean.',
        availability: 'In Stock — Ships in 24 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Sandstone Ivory',
        description: 'Breathable handspun cotton woven to linger lightly in tropical warmth, finished with an understated strip of gold Chanderi zari.',
        images: [
          'images/abolii-ig-4.jpg',
          'images/abolii-col-handloom.jpg',
          'images/abolii-col-silk.jpg'
        ],
        swatches: [
          { name: 'Sandstone Sage', hex: '#C7CFC3', image: 'images/abolii-ig-4.jpg' },
          { name: 'Warm Cream', hex: '#EFE6D8', image: 'images/abolii-col-silk.jpg' }
        ]
      },
      {
        id: 'abolii-rose-14',
        slug: 'blush-champagne-organza-saree',
        name: 'Blush Champagne Organza Saree',
        price: '₹15,400',
        priceNum: 15400,
        category: 'organza-sarees',
        categories: ['organza-sarees', 'everyday-elegance', 'cotton-sarees'],
        collections: ['everyday-elegance', 'festive-collection'],
        isNew: false,
        isRestocked: true,
        onSale: true,
        compareAtPrice: '₹18,000',
        craft: 'Whisper-Sheer Silk Organza',
        fabric: 'Pure Mulberry Organza Silk',
        weaveDetails: 'Warm rosewater-blush sheer organza dotted with muted woven floral motifs',
        occasion: 'Day Celebrations, Engagement Brunches & Evening Tea',
        length: '5.5 metres Saree + 0.9 metres Matching Blouse Piece',
        care: 'Dry clean only.',
        availability: 'In Stock — Ships in 24 Hours',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Blush Champagne',
        description: 'Airy rose-kissed champagne silk organza woven for effortless grace and poetic movement under natural daylight.',
        images: [
          'images/abolii-prod-rose.jpg',
          'images/abolii-ig-5.jpg',
          'images/abolii-col-silk.jpg'
        ],
        swatches: [
          { name: 'Blush Champagne', hex: '#DEC4BA', image: 'images/abolii-prod-rose.jpg' },
          { name: 'Ivory Silk', hex: '#EAE0CE', image: 'images/abolii-col-silk.jpg' }
        ]
      },
      {
        id: 'abolii-brocade-15',
        slug: 'royal-jasmine-banarasi-edit',
        name: 'Royal Jasmine Banarasi Edit',
        price: '₹31,200',
        priceNum: 31200,
        category: 'banarasi-sarees',
        categories: ['banarasi-sarees', 'bridal-sarees', 'royal-collection'],
        collections: ['royal-collection', 'bridal-collection'],
        isNew: false,
        isRestocked: true,
        onSale: false,
        craft: 'Kadhua Jangla Zari',
        fabric: 'Pure Katan Mulberry Silk',
        weaveDetails: 'All-over botanical kadhua vine weave in rich wine maroon and dull gold zari',
        occasion: 'Weddings, Trousseau Gifting & Heritage Ceremonies',
        length: '5.5 metres Saree + 0.9 metres Brocade Blouse Piece',
        care: 'Dry clean only.',
        availability: 'In Stock — Ships in 24–48 Hours',
        shipping: 'Complimentary Insured Heirloom Delivery',
        colour: 'Wine Maroon & Gold',
        description: 'Adorned across its entire length in hand-woven antique gold botanical vines over luminous wine silk — quintessential Varanasi luxury.',
        images: [
          'images/abolii-ig-3.jpg',
          'images/abolii-col-bridal.jpg',
          'images/abolii-about-craft.jpg'
        ],
        swatches: [
          { name: 'Wine Maroon & Gold', hex: '#5E1822', image: 'images/abolii-ig-3.jpg' },
          { name: 'Bridal Crimson', hex: '#6F1B26', image: 'images/abolii-col-bridal.jpg' }
        ]
      },
      {
        id: 'abolii-craft-16',
        slug: 'atelier-heritage-silk-trio-saree',
        name: 'Atelier Heritage Zari Saree',
        price: '₹23,800',
        priceNum: 23800,
        category: 'handloom-sarees',
        categories: ['handloom-sarees', 'silk-sarees', 'festive-sarees'],
        collections: ['traditional-collection', 'festive-collection'],
        isNew: false,
        isRestocked: true,
        onSale: false,
        craft: 'Heirloom Zari Pallu Weave',
        fabric: 'Pure Mulberry Handloom Silk',
        weaveDetails: 'Deep wine silk paired with peacock motif gold zari pallu woven in small artisan batches',
        occasion: 'Festive Dinners, Milestone Celebrations & Cultural Ceremonies',
        length: '5.5 metres Saree + 0.9 metres Unstitched Silk Blouse',
        care: 'Dry clean only.',
        availability: 'In Stock — Ready to Ship',
        shipping: 'Complimentary Insured Shipping',
        colour: 'Wine & Burnished Gold',
        description: 'Hand-selected from our master weaver archives, showcasing classical Indian peacock motifs spun in glowing antique gold zari.',
        images: [
          'images/abolii-about-craft.jpg',
          'images/abolii-about-loom.jpg',
          'images/abolii-ig-5.jpg'
        ],
        swatches: [
          { name: 'Wine & Burnished Gold', hex: '#731A26', image: 'images/abolii-about-craft.jpg' },
          { name: 'Ochre Silk', hex: '#B98D32', image: 'images/abolii-ig-1.jpg' }
        ]
      }
    ]
  };

  window.ABOLII_CATALOG = CATALOG;
})();
