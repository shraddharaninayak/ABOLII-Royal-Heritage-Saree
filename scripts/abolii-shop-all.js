/**
 * ABOLII | Royal Heritage Sarees — Dedicated Shop All Interactive Controller
 * Demonstration inventory (24 sarees) organised cleanly so authentic inventory
 * can replace entries directly. Handles Nishorama-inspired Category Nav,
 * Multi-Select Slide-Over Filter Drawer, Spotview Grid Toggle, Image Carousels,
 * Swatches, Sorting, Wishlist, Quick View, Shopping Bag & Load More Pagination.
 */
(function () {
  'use strict';

  var HEART_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 2.8C20.5 15 12 20.5 12 20.5Z" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* Demonstration Catalogue — Clearly Organised for Future Inventory Replacement */
  var SHOP_ALL_CATEGORIES = [
    { key: 'all', label: 'All Sarees', thumb: '../images/abolii-collage-duo.jpg' },
    { key: 'new-arrivals', label: 'New Arrivals', thumb: '../images/abolii-ig-1.jpg' },
    { key: 'bestsellers', label: 'Bestsellers', thumb: '../images/abolii-col-kanjivaram.jpg' },
    { key: 'banarasi-sarees', label: 'Banarasi Sarees', thumb: '../images/abolii-col-banarasi.jpg' },
    { key: 'kanjivaram-sarees', label: 'Kanjivaram Sarees', thumb: '../images/abolii-prod-kanjivaram-detail.jpg' },
    { key: 'paithani-sarees', label: 'Paithani Sarees', thumb: '../images/abolii-prod-purple.jpg' },
    { key: 'chanderi-sarees', label: 'Chanderi Sarees', thumb: '../images/abolii-ig-4.jpg' },
    { key: 'handloom-sarees', label: 'Handloom Sarees', thumb: '../images/abolii-col-handloom.jpg' },
    { key: 'bridal-sarees', label: 'Bridal Sarees', thumb: '../images/abolii-col-bridal.jpg' },
    { key: 'festive-sarees', label: 'Festive Sarees', thumb: '../images/abolii-collage-festive-group.jpg' }
  ];

  var SHOP_ALL_PRODUCTS = [
    {
      id: 'abolii-banarasi-01',
      pdpId: 'abolii-banarasi-01',
      name: 'Royal Banarasi Silk Saree',
      price: '₹24,500',
      priceNum: 24500,
      compareAtPrice: '₹28,000',
      compareAtNum: 28000,
      badge: 'Bestseller',
      badgeType: 'default',
      category: 'banarasi-sarees',
      categories: ['banarasi-sarees', 'festive-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Wedding & Reception',
      region: 'Varanasi (UP)',
      colour: 'Emerald & Antique Gold',
      colourFamily: 'Emerald Green',
      length: '5.5m Saree + 0.9m Brocade Blouse',
      description: 'Woven on traditional Varanasi pit looms pairing emerald katan silk with antique gold floral kadhua brocade.',
      images: ['../images/abolii-col-banarasi.jpg', '../images/abolii-prod-banarasi-detail.jpg'],
      swatches: [
        { name: 'Emerald & Antique Gold', hex: '#1B4635', image: '../images/abolii-col-banarasi.jpg' },
        { name: 'Royal Maroon', hex: '#6B1D2F', image: '../images/abolii-about-story.jpg' },
        { name: 'Midnight Indigo', hex: '#1D2A44', image: '../images/abolii-ig-6.jpg' }
      ]
    },
    {
      id: 'abolii-kanjivaram-02',
      pdpId: 'abolii-kanjivaram-02',
      name: 'Traditional Kanjivaram Saree',
      price: '₹32,000',
      priceNum: 32000,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'New In',
      badgeType: 'default',
      category: 'kanjivaram-sarees',
      categories: ['kanjivaram-sarees', 'bridal-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Kanjivaram Korvai',
      occasion: 'Bridal & Pheras',
      region: 'Kancheepuram (TN)',
      colour: 'Burgundy & Temple Gold',
      colourFamily: 'Sindoor Maroon',
      length: '5.5m Saree + 0.9m Korvai Blouse',
      description: 'Three-ply pure mulberry silk crafted in Kancheepuram with interlocked temple zari borders.',
      images: ['../images/abolii-col-kanjivaram.jpg', '../images/abolii-prod-kanjivaram-detail.jpg'],
      swatches: [
        { name: 'Burgundy & Temple Gold', hex: '#5D1729', image: '../images/abolii-col-kanjivaram.jpg' },
        { name: 'Royal Plum', hex: '#4B1F60', image: '../images/abolii-prod-purple.jpg' },
        { name: 'Forest Veranda Green', hex: '#1F4232', image: '../images/abolii-ig-2.jpg' }
      ]
    },
    {
      id: 'abolii-paithani-01',
      pdpId: 'abolii-purple-05',
      name: 'Elegant Paithani Saree',
      price: '₹34,500',
      priceNum: 34500,
      compareAtPrice: '₹39,000',
      compareAtNum: 39000,
      badge: 'Save 12%',
      badgeType: 'sale',
      category: 'paithani-sarees',
      categories: ['paithani-sarees', 'festive-sarees', 'bridal-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'Limited Atelier Edition',
      fabric: 'Mulberry Silk',
      weave: 'Paithani Mor-Bangadi',
      occasion: 'Wedding & Reception',
      region: 'Paithan (MH)',
      colour: 'Royal Plum & Zari',
      colourFamily: 'Royal Plum',
      length: '5.5m Saree + 0.9m Zari Border Blouse',
      description: 'Hand-tapestried Paithani mulberry silk adorned with auspicious peacock pallus and bangadi-mor borders.',
      images: ['../images/abolii-prod-purple.jpg', '../images/abolii-prod-kanjivaram-detail.jpg'],
      swatches: [
        { name: 'Royal Plum & Zari', hex: '#4B1F60', image: '../images/abolii-prod-purple.jpg' },
        { name: 'Deep Burgundy', hex: '#6B1D2F', image: '../images/abolii-col-kanjivaram.jpg' }
      ]
    },
    {
      id: 'abolii-chanderi-01',
      pdpId: 'abolii-handloom-06',
      name: 'Heritage Chanderi Saree',
      price: '₹12,800',
      priceNum: 12800,
      compareAtPrice: '₹14,800',
      compareAtNum: 14800,
      badge: 'Bestseller',
      badgeType: 'default',
      category: 'chanderi-sarees',
      categories: ['chanderi-sarees', 'handloom-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Chanderi Silk-Cotton',
      weave: 'Chanderi Phekwa',
      occasion: 'Daytime Elegance',
      region: 'Chanderi (MP)',
      colour: 'Sandstone Sage',
      colourFamily: 'Sage Mist',
      length: '5.5m Saree + 0.9m Matching Blouse',
      description: 'Whisper-light Chanderi silk-cotton handwoven on throw-shuttle looms with petite golden coin buttis.',
      images: ['../images/abolii-ig-4.jpg', '../images/abolii-col-handloom.jpg'],
      swatches: [
        { name: 'Sandstone Sage', hex: '#B8C4B8', image: '../images/abolii-ig-4.jpg' },
        { name: 'Warm Cream', hex: '#EAE0CE', image: '../images/abolii-col-silk.jpg' }
      ]
    },
    {
      id: 'abolii-handloom-06',
      pdpId: 'abolii-handloom-06',
      name: 'Classic Handloom Saree',
      price: '₹14,200',
      priceNum: 14200,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'New In',
      badgeType: 'default',
      category: 'handloom-sarees',
      categories: ['handloom-sarees', 'chanderi-sarees'],
      isNew: true,
      bestseller: false,
      availability: 'In Stock',
      fabric: 'Handspun Cotton',
      weave: 'Handloom Throw-Shuttle',
      occasion: 'Daytime Elegance',
      region: 'Chanderi (MP)',
      colour: 'Sage Mist & Gold',
      colourFamily: 'Sage Mist',
      length: '5.5m Saree + 0.9m Handloom Blouse',
      description: 'Breathable handloom weave crafted by regional artisans with a subtle zari temple selvedge.',
      images: ['../images/abolii-col-handloom.jpg', '../images/abolii-about-loom.jpg'],
      swatches: [
        { name: 'Sage Mist & Gold', hex: '#B8C4B8', image: '../images/abolii-col-handloom.jpg' },
        { name: 'Jali Daylight', hex: '#D8DED4', image: '../images/abolii-ig-4.jpg' }
      ]
    },
    {
      id: 'abolii-organza-08',
      pdpId: 'abolii-organza-08',
      name: 'Designer Organza Saree',
      price: '₹16,800',
      priceNum: 16800,
      compareAtPrice: '₹19,500',
      compareAtNum: 19500,
      badge: 'Save 14%',
      badgeType: 'sale',
      category: 'festive-sarees',
      categories: ['festive-sarees', 'chanderi-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Kora Organza',
      weave: 'Chanderi Phekwa',
      occasion: 'Sangeet & Evening',
      region: 'Chanderi (MP)',
      colour: 'Blush Champagne',
      colourFamily: 'Blush Rose',
      length: '5.5m Saree + 0.9m Satin-Silk Blouse',
      description: 'Sculptural translucent silk organza with rosewater undertones and fine scalloped antique zari motifs.',
      images: ['../images/abolii-prod-rose.jpg', '../images/abolii-col-silk.jpg'],
      swatches: [
        { name: 'Blush Champagne', hex: '#DEC4BA', image: '../images/abolii-prod-rose.jpg' },
        { name: 'Champagne Ivory', hex: '#E6DBC4', image: '../images/abolii-col-silk.jpg' }
      ]
    },
    {
      id: 'abolii-bridal-03',
      pdpId: 'abolii-bridal-03',
      name: 'Bridal Zari Saree',
      price: '₹42,000',
      priceNum: 42000,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'Bridal Edit',
      badgeType: 'default',
      category: 'bridal-sarees',
      categories: ['bridal-sarees', 'banarasi-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'Limited Atelier Edition',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Bridal & Pheras',
      region: 'Varanasi (UP)',
      colour: 'Sindoor Maroon & Gold',
      colourFamily: 'Sindoor Maroon',
      length: '5.5m Saree + 0.9m Gold-Trimmed Blouse',
      description: 'Heirloom bridal sindoor maroon silk brocade woven densely in teardrop gold zari buttis.',
      images: ['../images/abolii-col-bridal.jpg', '../images/abolii-prod-bridal-detail.jpg'],
      swatches: [
        { name: 'Sindoor Maroon', hex: '#661923', image: '../images/abolii-col-bridal.jpg' },
        { name: 'Crimson Flatlay', hex: '#7A202E', image: '../images/abolii-about-story.jpg' }
      ]
    },
    {
      id: 'abolii-tissue-04',
      pdpId: 'abolii-tissue-04',
      name: 'Festive Silk Saree',
      price: '₹18,500',
      priceNum: 18500,
      compareAtPrice: '₹21,000',
      compareAtNum: 21000,
      badge: 'Save 12%',
      badgeType: 'sale',
      category: 'festive-sarees',
      categories: ['festive-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Tissue Silk',
      weave: 'Zari Tissue',
      occasion: 'Festive & Puja',
      region: 'Varanasi (UP)',
      colour: 'Burnished Gold',
      colourFamily: 'Burnished Gold',
      length: '5.5m Saree + 0.9m Tissue Blouse',
      description: 'Luminous liquid-gold tissue silk framed by fine botanical zari bel borders for radiant celebrations.',
      images: ['../images/abolii-ig-1.jpg', '../images/abolii-prod-silk-detail.jpg'],
      swatches: [
        { name: 'Burnished Gold', hex: '#C99F45', image: '../images/abolii-ig-1.jpg' },
        { name: 'Champagne Ivory', hex: '#E8DEC8', image: '../images/abolii-col-silk.jpg' }
      ]
    },
    {
      id: 'abolii-banarasi-duo-09',
      pdpId: 'abolii-ivory-11',
      name: 'Nizam Ivory Silk & Organza Saree',
      price: '₹22,400',
      priceNum: 22400,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'New In',
      badgeType: 'default',
      category: 'banarasi-sarees',
      categories: ['banarasi-sarees', 'chanderi-sarees', 'festive-sarees'],
      isNew: true,
      bestseller: false,
      availability: 'In Stock',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Wedding & Reception',
      region: 'Varanasi (UP)',
      colour: 'Ivory & Antique Gold',
      colourFamily: 'Warm Ivory',
      length: '5.5m Saree + 0.9m Woven Blouse',
      description: 'Ivory mulberry silk anchored with pale champagne-gold paisley motifs inspired by palace archives.',
      images: ['../images/abolii-collage-duo.jpg', '../images/abolii-ig-5.jpg'],
      swatches: [
        { name: 'Ivory & Gold', hex: '#EAE0CE', image: '../images/abolii-collage-duo.jpg' },
        { name: 'Blush Organza', hex: '#DEC4BA', image: '../images/abolii-prod-rose.jpg' }
      ]
    },
    {
      id: 'abolii-midnight-09',
      pdpId: 'abolii-midnight-09',
      name: 'Midnight Brocade Banarasi Saree',
      price: '₹27,900',
      priceNum: 27900,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'Bestseller',
      badgeType: 'default',
      category: 'banarasi-sarees',
      categories: ['banarasi-sarees', 'festive-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Sangeet & Evening',
      region: 'Varanasi (UP)',
      colour: 'Midnight Blue & Copper',
      colourFamily: 'Midnight Indigo',
      length: '5.5m Saree + 0.9m Indigo Blouse',
      description: 'Dramatic midnight indigo pure silk traced in rose-copper jangla vines for winter evening galas.',
      images: ['../images/abolii-ig-6.jpg', '../images/abolii-prod-midnight-detail.jpg'],
      swatches: [
        { name: 'Midnight Indigo', hex: '#1E2C49', image: '../images/abolii-ig-6.jpg' },
        { name: 'Emerald Gold', hex: '#1B4635', image: '../images/abolii-col-banarasi.jpg' }
      ]
    },
    {
      id: 'abolii-veranda-10',
      pdpId: 'abolii-veranda-10',
      name: 'Veranda Emerald Kanjivaram',
      price: '₹28,900',
      priceNum: 28900,
      compareAtPrice: '₹32,500',
      compareAtNum: 32500,
      badge: 'Save 11%',
      badgeType: 'sale',
      category: 'kanjivaram-sarees',
      categories: ['kanjivaram-sarees', 'festive-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Kanjivaram Korvai',
      occasion: 'Festive & Puja',
      region: 'Kancheepuram (TN)',
      colour: 'Forest Emerald & Gold',
      colourFamily: 'Emerald Green',
      length: '5.5m Saree + 0.9m Emerald Blouse',
      description: 'Deep forest emerald handwoven mulberry silk finished with wide classic temple zari pallus.',
      images: ['../images/abolii-ig-2.jpg', '../images/abolii-prod-kanjivaram-detail.jpg'],
      swatches: [
        { name: 'Forest Emerald', hex: '#1B4734', image: '../images/abolii-ig-2.jpg' },
        { name: 'Maroon Zari', hex: '#6B1D2F', image: '../images/abolii-ig-3.jpg' }
      ]
    },
    {
      id: 'abolii-ivory-11',
      pdpId: 'abolii-ivory-11',
      name: 'Ivory Pearl Zari Border Saree',
      price: '₹21,000',
      priceNum: 21000,
      compareAtPrice: '₹24,000',
      compareAtNum: 24000,
      badge: 'Save 13%',
      badgeType: 'sale',
      category: 'handloom-sarees',
      categories: ['handloom-sarees', 'festive-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Handloom Throw-Shuttle',
      occasion: 'Daytime Elegance',
      region: 'Artisan Clusters (India)',
      colour: 'Warm Ivory & Pearl Gold',
      colourFamily: 'Warm Ivory',
      length: '5.5m Saree + 0.9m Ivory Blouse',
      description: 'Luminous warm ivory silk framed by densely woven raised antique gold paisley temple borders.',
      images: ['../images/abolii-ig-5.jpg', '../images/abolii-prod-silk-detail.jpg'],
      swatches: [
        { name: 'Warm Ivory', hex: '#EAE0CE', image: '../images/abolii-ig-5.jpg' },
        { name: 'Champagne', hex: '#E3D4BC', image: '../images/abolii-col-silk.jpg' }
      ]
    },
    {
      id: 'abolii-golden-07',
      pdpId: 'abolii-golden-07',
      name: 'Festive Golden Zari Saree',
      price: '₹26,400',
      priceNum: 26400,
      compareAtPrice: '₹29,500',
      compareAtNum: 29500,
      badge: 'Save 11%',
      badgeType: 'sale',
      category: 'festive-sarees',
      categories: ['festive-sarees', 'banarasi-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Tissue Silk',
      weave: 'Zari Tissue',
      occasion: 'Festive & Puja',
      region: 'Varanasi (UP)',
      colour: 'Ochre Gold',
      colourFamily: 'Saffron Ochre',
      length: '5.5m Saree + 0.9m Antique Gold Blouse',
      description: 'Burnished ochre-gold raw silk brocade shimmering softly with finely woven peacock bands.',
      images: ['../images/abolii-about-craft.jpg', '../images/abolii-ig-1.jpg'],
      swatches: [
        { name: 'Ochre Gold', hex: '#C1922E', image: '../images/abolii-about-craft.jpg' },
        { name: 'Sunlit Pallu', hex: '#D4A84E', image: '../images/abolii-ig-1.jpg' }
      ]
    },
    {
      id: 'abolii-loom-12',
      pdpId: 'abolii-loom-12',
      name: 'Crimson Loom Artisan Banarasi',
      price: '₹36,000',
      priceNum: 36000,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'Artisan Edit',
      badgeType: 'default',
      category: 'bridal-sarees',
      categories: ['bridal-sarees', 'banarasi-sarees', 'handloom-sarees'],
      isNew: false,
      bestseller: false,
      availability: 'Limited Atelier Edition',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Bridal & Pheras',
      region: 'Varanasi (UP)',
      colour: 'Crimson & Antique Gold',
      colourFamily: 'Sindoor Maroon',
      length: '5.5m Saree + 0.9m Artisan Blouse',
      description: 'Over 180 hours on single-shuttle wooden looms in rich auspicious crimson and heirloom gold.',
      images: ['../images/abolii-about-loom.jpg', '../images/abolii-ig-3.jpg'],
      swatches: [
        { name: 'Crimson Gold', hex: '#8A1C2A', image: '../images/abolii-about-loom.jpg' },
        { name: 'Bridal Maroon', hex: '#631823', image: '../images/abolii-col-bridal.jpg' }
      ]
    },
    {
      id: 'abolii-cotton-13',
      pdpId: 'abolii-cotton-13',
      name: 'Heirloom Chanderi Cotton Saree',
      price: '₹8,900',
      priceNum: 8900,
      compareAtPrice: '₹10,500',
      compareAtNum: 10500,
      badge: 'Save 15%',
      badgeType: 'sale',
      category: 'chanderi-sarees',
      categories: ['chanderi-sarees', 'handloom-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Handspun Cotton',
      weave: 'Chanderi Phekwa',
      occasion: 'Daytime Elegance',
      region: 'Chanderi (MP)',
      colour: 'Sandstone Ivory',
      colourFamily: 'Warm Ivory',
      length: '5.5m Saree + 0.9m Cotton Blouse',
      description: 'Breathable organic Chanderi mulmul cotton edged with crisp woven golden temple borders.',
      images: ['../images/abolii-ig-4.jpg', '../images/abolii-col-handloom.jpg'],
      swatches: [
        { name: 'Sandstone Sage', hex: '#C7CFC3', image: '../images/abolii-ig-4.jpg' },
        { name: 'Warm Cream', hex: '#EFE6D8', image: '../images/abolii-col-silk.jpg' }
      ]
    },
    {
      id: 'abolii-paithani-02',
      pdpId: 'abolii-purple-05',
      name: 'Peshwai Plum Paithani Silk',
      price: '₹38,500',
      priceNum: 38500,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'Artisan Edit',
      badgeType: 'default',
      category: 'paithani-sarees',
      categories: ['paithani-sarees', 'bridal-sarees'],
      isNew: false,
      bestseller: false,
      availability: 'Limited Atelier Edition',
      fabric: 'Mulberry Silk',
      weave: 'Paithani Mor-Bangadi',
      occasion: 'Bridal & Pheras',
      region: 'Paithan (MH)',
      colour: 'Peshwai Aubergine',
      colourFamily: 'Royal Plum',
      length: '5.5m Saree + 0.9m Paithani Blouse',
      description: 'Traditional Maharashtrian tapestried lotus and peacock motifs over glowing mulberry silk.',
      images: ['../images/abolii-prod-purple.jpg', '../images/abolii-about-story.jpg'],
      swatches: [
        { name: 'Peshwai Aubergine', hex: '#4B1F60', image: '../images/abolii-prod-purple.jpg' },
        { name: 'Wine Gold', hex: '#5E1822', image: '../images/abolii-ig-3.jpg' }
      ]
    },
    {
      id: 'abolii-brocade-15',
      pdpId: 'abolii-brocade-15',
      name: 'Royal Jasmine Banarasi Edit',
      price: '₹31,200',
      priceNum: 31200,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'Bestseller',
      badgeType: 'default',
      category: 'banarasi-sarees',
      categories: ['banarasi-sarees', 'bridal-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Wedding & Reception',
      region: 'Varanasi (UP)',
      colour: 'Wine Maroon & Gold',
      colourFamily: 'Sindoor Maroon',
      length: '5.5m Saree + 0.9m Brocade Blouse',
      description: 'Densely woven antique gold jangla botanical vines over luminous wine-maroon Katan silk.',
      images: ['../images/abolii-ig-3.jpg', '../images/abolii-col-bridal.jpg'],
      swatches: [
        { name: 'Wine Maroon', hex: '#5E1822', image: '../images/abolii-ig-3.jpg' },
        { name: 'Bridal Crimson', hex: '#6F1B26', image: '../images/abolii-col-bridal.jpg' }
      ]
    },
    {
      id: 'abolii-rose-14',
      pdpId: 'abolii-rose-14',
      name: 'Gulab Rosewater Organza Saree',
      price: '₹15,400',
      priceNum: 15400,
      compareAtPrice: '₹18,000',
      compareAtNum: 18000,
      badge: 'Save 14%',
      badgeType: 'sale',
      category: 'chanderi-sarees',
      categories: ['chanderi-sarees', 'festive-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Kora Organza',
      weave: 'Chanderi Phekwa',
      occasion: 'Daytime Elegance',
      region: 'Chanderi (MP)',
      colour: 'Rosewater Pink',
      colourFamily: 'Blush Rose',
      length: '5.5m Saree + 0.9m Matching Blouse',
      description: 'Airy rosewater Chanderi organza dotted with muted gold flora for effortless daytime grace.',
      images: ['../images/abolii-prod-rose.jpg', '../images/abolii-ig-5.jpg'],
      swatches: [
        { name: 'Rosewater Pink', hex: '#DEC4BA', image: '../images/abolii-prod-rose.jpg' },
        { name: 'Ivory Silk', hex: '#EAE0CE', image: '../images/abolii-col-silk.jpg' }
      ]
    },
    {
      id: 'abolii-festive-group-19',
      pdpId: 'abolii-kanjivaram-02',
      name: 'Rajwada Haveli Silk Collection Saree',
      price: '₹29,800',
      priceNum: 29800,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'New In',
      badgeType: 'default',
      category: 'festive-sarees',
      categories: ['festive-sarees', 'kanjivaram-sarees'],
      isNew: true,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Kanjivaram Korvai',
      occasion: 'Wedding & Reception',
      region: 'Kancheepuram (TN)',
      colour: 'Crimson & Marigold Gold',
      colourFamily: 'Sindoor Maroon',
      length: '5.5m Saree + 0.9m Zari Blouse',
      description: 'Palace-courtyard inspired heirloom silk saree finished with luminous antique zari borders.',
      images: ['../images/abolii-collage-festive-group.jpg', '../images/abolii-col-kanjivaram.jpg'],
      swatches: [
        { name: 'Sindoor Crimson', hex: '#7A1F28', image: '../images/abolii-collage-festive-group.jpg' },
        { name: 'Emerald Gold', hex: '#1B4635', image: '../images/abolii-ig-2.jpg' }
      ]
    },
    {
      id: 'abolii-kanjivaram-20',
      pdpId: 'abolii-kanjivaram-02',
      name: 'Temple Korvai Zari Kanjivaram',
      price: '₹35,400',
      priceNum: 35400,
      compareAtPrice: '₹39,000',
      compareAtNum: 39000,
      badge: 'Save 9%',
      badgeType: 'sale',
      category: 'kanjivaram-sarees',
      categories: ['kanjivaram-sarees', 'bridal-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Kanjivaram Korvai',
      occasion: 'Bridal & Pheras',
      region: 'Kancheepuram (TN)',
      colour: 'Copper Gold & Wine',
      colourFamily: 'Burnished Gold',
      length: '5.5m Saree + 0.9m Korvai Blouse',
      description: 'Close-knit chakra medallions and heavy temple korvai borders woven by Kancheepuram masters.',
      images: ['../images/abolii-prod-kanjivaram-detail.jpg', '../images/abolii-col-kanjivaram.jpg'],
      swatches: [
        { name: 'Temple Gold', hex: '#B08D57', image: '../images/abolii-prod-kanjivaram-detail.jpg' },
        { name: 'Deep Burgundy', hex: '#5D1729', image: '../images/abolii-col-kanjivaram.jpg' }
      ]
    },
    {
      id: 'abolii-paithani-03',
      pdpId: 'abolii-veranda-10',
      name: 'Mayur Green Paithani Saree',
      price: '₹33,200',
      priceNum: 33200,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'New In',
      badgeType: 'default',
      category: 'paithani-sarees',
      categories: ['paithani-sarees', 'handloom-sarees', 'festive-sarees'],
      isNew: true,
      bestseller: false,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Paithani Mor-Bangadi',
      occasion: 'Festive & Puja',
      region: 'Paithan (MH)',
      colour: 'Peacock Emerald',
      colourFamily: 'Emerald Green',
      length: '5.5m Saree + 0.9m Silk Blouse',
      description: 'Lustrous peacock-green silk woven with golden mor motifs along traditional Paithani pallus.',
      images: ['../images/abolii-ig-2.jpg', '../images/abolii-col-banarasi.jpg'],
      swatches: [
        { name: 'Peacock Emerald', hex: '#1B4734', image: '../images/abolii-ig-2.jpg' },
        { name: 'Royal Plum', hex: '#4B1F60', image: '../images/abolii-prod-purple.jpg' }
      ]
    },
    {
      id: 'abolii-bridal-22',
      pdpId: 'abolii-bridal-03',
      name: 'Maharani Bridal Brocade Saree',
      price: '₹44,500',
      priceNum: 44500,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'Bridal Edit',
      badgeType: 'default',
      category: 'bridal-sarees',
      categories: ['bridal-sarees', 'banarasi-sarees'],
      isNew: false,
      bestseller: true,
      availability: 'Limited Atelier Edition',
      fabric: 'Pure Katan Silk',
      weave: 'Banarasi Kadhua',
      occasion: 'Bridal & Pheras',
      region: 'Varanasi (UP)',
      colour: 'Sindoor Red & Gold',
      colourFamily: 'Sindoor Maroon',
      length: '5.5m Saree + 0.9m Bridal Blouse',
      description: 'Grand royal trousseau brocade drenched in sindoor red silk and intricate antique gold jaals.',
      images: ['../images/abolii-about-story.jpg', '../images/abolii-prod-bridal-detail.jpg'],
      swatches: [
        { name: 'Sindoor Red', hex: '#661923', image: '../images/abolii-about-story.jpg' },
        { name: 'Rosewood Maroon', hex: '#7A202E', image: '../images/abolii-col-bridal.jpg' }
      ]
    },
    {
      id: 'abolii-handloom-23',
      pdpId: 'abolii-craft-16',
      name: 'Atelier Heritage Zari Saree',
      price: '₹23,800',
      priceNum: 23800,
      compareAtPrice: '₹26,500',
      compareAtNum: 26500,
      badge: 'Save 10%',
      badgeType: 'sale',
      category: 'handloom-sarees',
      categories: ['handloom-sarees', 'festive-sarees'],
      isNew: false,
      bestseller: false,
      availability: 'In Stock',
      fabric: 'Mulberry Silk',
      weave: 'Handloom Throw-Shuttle',
      occasion: 'Sangeet & Evening',
      region: 'Artisan Clusters (India)',
      colour: 'Wine & Burnished Gold',
      colourFamily: 'Saffron Ochre',
      length: '5.5m Saree + 0.9m Handloom Blouse',
      description: 'Small-batch handloom silk highlighting peacock-inspired zari craftsmanship across the pallu.',
      images: ['../images/abolii-about-craft.jpg', '../images/abolii-about-loom.jpg'],
      swatches: [
        { name: 'Wine & Gold', hex: '#731A26', image: '../images/abolii-about-craft.jpg' },
        { name: 'Ochre Gold', hex: '#B98D32', image: '../images/abolii-ig-1.jpg' }
      ]
    },
    {
      id: 'abolii-chanderi-24',
      pdpId: 'abolii-organza-08',
      name: 'Champagne Zari Tissue Chanderi',
      price: '₹17,900',
      priceNum: 17900,
      compareAtPrice: '',
      compareAtNum: 0,
      badge: 'New In',
      badgeType: 'default',
      category: 'chanderi-sarees',
      categories: ['chanderi-sarees', 'festive-sarees'],
      isNew: true,
      bestseller: false,
      availability: 'In Stock',
      fabric: 'Tissue Silk',
      weave: 'Zari Tissue',
      occasion: 'Sangeet & Evening',
      region: 'Chanderi (MP)',
      colour: 'Champagne Gold',
      colourFamily: 'Warm Ivory',
      length: '5.5m Saree + 0.9m Satin-Silk Blouse',
      description: 'Subtle champagne shimmer Chanderi tissue woven with delicate floral medallions.',
      images: ['../images/abolii-col-silk.jpg', '../images/abolii-prod-silk-detail.jpg'],
      swatches: [
        { name: 'Champagne Gold', hex: '#E6DBC4', image: '../images/abolii-col-silk.jpg' },
        { name: 'Blush Champagne', hex: '#DEC4BA', image: '../images/abolii-prod-rose.jpg' }
      ]
    }
  ];

  var COLOR_SWATCH_FACETS = [
    { name: 'Sindoor Maroon', hex: '#6B1D2F' },
    { name: 'Emerald Green', hex: '#1B4635' },
    { name: 'Royal Plum', hex: '#4B1F60' },
    { name: 'Burnished Gold', hex: '#C99F45' },
    { name: 'Warm Ivory', hex: '#EAE0CE' },
    { name: 'Midnight Indigo', hex: '#1E2C49' },
    { name: 'Blush Rose', hex: '#DEC4BA' },
    { name: 'Saffron Ochre', hex: '#C1922E' },
    { name: 'Sage Mist', hex: '#B8C4B8' }
  ];

  var PRICE_BRACKETS = [
    { key: 'under-15', label: 'Under ₹15,000', min: 0, max: 14999 },
    { key: '15-25', label: '₹15,000 – ₹25,000', min: 15000, max: 25000 },
    { key: '25-35', label: '₹25,000 – ₹35,000', min: 25001, max: 35000 },
    { key: 'above-35', label: 'Above ₹35,000', min: 35001, max: 999999 }
  ];

  var BATCH_SIZE = 12;

  var state = {
    category: 'all',
    sort: 'featured',
    spotview: false,
    visibleCount: BATCH_SIZE,
    filters: {
      availability: [],
      priceBrackets: [],
      priceMin: '',
      priceMax: '',
      fabric: [],
      colour: [],
      weave: [],
      occasion: [],
      region: []
    }
  };

  /* Storage & Header Counter Sync */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('abolii-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'abolii-toast';
      el.className = 'abolii-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function dedupeWishlist(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    var clean = [];
    list.forEach(function (it) {
      if (!it) return;
      var id = typeof it === 'string' ? it : String(it.id || '');
      if (!id || seen[id]) return;
      seen[id] = true;
      clean.push(it);
    });
    return clean;
  }

  function getWishlist() {
    try {
      var raw = localStorage.getItem('abolii_wishlist') || localStorage.getItem('iwish_items');
      var parsed = raw ? JSON.parse(raw) : [];
      return dedupeWishlist(parsed);
    } catch (e) {
      return [];
    }
  }

  function saveWishlist(list) {
    var clean = dedupeWishlist(list);
    try {
      var s = JSON.stringify(clean);
      localStorage.setItem('abolii_wishlist', s);
      localStorage.setItem('iwish_items', s);
    } catch (e) {}
    document.querySelectorAll('.iwish-counter, [data-iwish-counter]').forEach(function (el) {
      el.textContent = String(clean.length);
      if (el.hasAttribute('data-iwish-counter')) {
        el.setAttribute('data-iwish-counter', String(clean.length));
      }
    });
  }

  function getCart() {
    try {
      var raw = localStorage.getItem('abolii_cart');
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem('abolii_cart', JSON.stringify(cart));
    } catch (e) {}
    var qty = cart.reduce(function (sum, item) {
      return sum + Number(item.qty || item.quantity || 1);
    }, 0);
    document.querySelectorAll('.cart-bubble__text-count').forEach(function (el) {
      el.textContent = String(qty);
    });
    var srStatus = document.querySelector('#cart-bubble-text .visually-hidden');
    if (srStatus) srStatus.textContent = 'Total items in shopping bag: ' + qty;
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pctOff(p) {
    if (!p.compareAtNum || p.compareAtNum <= p.priceNum) return '';
    var pct = Math.round(((p.compareAtNum - p.priceNum) / p.compareAtNum) * 100);
    return pct > 0 ? pct + '% OFF' : '';
  }

  /* Filtering & Sorting Logic */
  function matchesPrice(p) {
    var f = state.filters;
    var hasCustom = f.priceMin !== '' || f.priceMax !== '';
    if (hasCustom) {
      var min = f.priceMin !== '' ? Number(f.priceMin) : 0;
      var max = f.priceMax !== '' ? Number(f.priceMax) : 9999999;
      if (p.priceNum < min || p.priceNum > max) return false;
    }
    if (f.priceBrackets.length > 0) {
      var hitBracket = f.priceBrackets.some(function (key) {
        var b = PRICE_BRACKETS.find(function (br) { return br.key === key; });
        return b && p.priceNum >= b.min && p.priceNum <= b.max;
      });
      if (!hitBracket) return false;
    }
    return true;
  }

  function getFilteredProducts() {
    var f = state.filters;
    var list = SHOP_ALL_PRODUCTS.filter(function (p) {
      if (state.category !== 'all') {
        if (state.category === 'new-arrivals') {
          if (!p.isNew) return false;
        } else if (state.category === 'bestsellers') {
          if (!p.bestseller) return false;
        } else if (p.category !== state.category && p.categories.indexOf(state.category) === -1) {
          return false;
        }
      }
      if (f.availability.length > 0 && f.availability.indexOf(p.availability) === -1) return false;
      if (!matchesPrice(p)) return false;
      if (f.fabric.length > 0 && f.fabric.indexOf(p.fabric) === -1) return false;
      if (f.colour.length > 0 && f.colour.indexOf(p.colourFamily) === -1) return false;
      if (f.weave.length > 0 && f.weave.indexOf(p.weave) === -1) return false;
      if (f.occasion.length > 0 && f.occasion.indexOf(p.occasion) === -1) return false;
      if (f.region.length > 0 && f.region.indexOf(p.region) === -1) return false;
      return true;
    });

    if (state.sort === 'price-asc') {
      list.sort(function (a, b) { return a.priceNum - b.priceNum; });
    } else if (state.sort === 'price-desc') {
      list.sort(function (a, b) { return b.priceNum - a.priceNum; });
    } else if (state.sort === 'newest') {
      list.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); });
    } else if (state.sort === 'bestselling') {
      list.sort(function (a, b) { return (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0); });
    }
    return list;
  }

  function countActiveFilters() {
    var f = state.filters;
    var n = f.availability.length + f.priceBrackets.length + f.fabric.length +
      f.colour.length + f.weave.length + f.occasion.length + f.region.length;
    if (f.priceMin !== '' || f.priceMax !== '') n += 1;
    return n;
  }

  /* Rendering Helpers */
  function renderCategories() {
    var strip = document.getElementById('abolii-sa-cat-strip');
    if (!strip) return;
    strip.innerHTML = SHOP_ALL_CATEGORIES.map(function (c) {
      var activeCls = c.key === state.category ? ' is-active' : '';
      return (
        '<button type="button" class="abolii-sa-cat-pill' + activeCls + '" data-sa-cat="' + esc(c.key) + '">' +
          '<span class="abolii-sa-cat-pill__thumb"><img src="' + esc(c.thumb) + '" alt="" loading="lazy"></span>' +
          '<span>' + esc(c.label) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderFacetDrawer() {
    var body = document.getElementById('abolii-sa-drawer-body');
    if (!body) return;

    function uniqueVals(field) {
      var seen = [];
      SHOP_ALL_PRODUCTS.forEach(function (p) {
        if (p[field] && seen.indexOf(p[field]) === -1) seen.push(p[field]);
      });
      return seen;
    }

    function pillGroup(title, key, values) {
      return (
        '<section class="abolii-facet-group">' +
          '<button type="button" class="abolii-facet-group__toggle" aria-expanded="true">' +
            '<span>' + esc(title) + '</span><span aria-hidden="true">−</span>' +
          '</button>' +
          '<div class="abolii-facet-group__panel">' +
            '<div class="abolii-facet-pills">' +
              values.map(function (v) {
                var sel = state.filters[key].indexOf(v) !== -1 ? ' is-selected' : '';
                return '<button type="button" class="abolii-facet-pill' + sel + '" data-facet-key="' + esc(key) + '" data-facet-val="' + esc(v) + '">' + esc(v) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    var priceHtml =
      '<section class="abolii-facet-group">' +
        '<button type="button" class="abolii-facet-group__toggle" aria-expanded="true">' +
          '<span>Price</span><span aria-hidden="true">−</span>' +
        '</button>' +
        '<div class="abolii-facet-group__panel">' +
          '<div class="abolii-facet-pills">' +
            PRICE_BRACKETS.map(function (b) {
              var sel = state.filters.priceBrackets.indexOf(b.key) !== -1 ? ' is-selected' : '';
              return '<button type="button" class="abolii-facet-pill' + sel + '" data-facet-key="priceBrackets" data-facet-val="' + esc(b.key) + '">' + esc(b.label) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="abolii-price-inputs">' +
            '<input type="number" id="abolii-price-min" placeholder="Min ₹" min="0" step="500" value="' + esc(state.filters.priceMin) + '" aria-label="Minimum price">' +
            '<span style="font-size:12px; color:#5A4F52;">to</span>' +
            '<input type="number" id="abolii-price-max" placeholder="Max ₹" min="0" step="500" value="' + esc(state.filters.priceMax) + '" aria-label="Maximum price">' +
          '</div>' +
        '</div>' +
      '</section>';

    var colorHtml =
      '<section class="abolii-facet-group">' +
        '<button type="button" class="abolii-facet-group__toggle" aria-expanded="true">' +
          '<span>Colour</span><span aria-hidden="true">−</span>' +
        '</button>' +
        '<div class="abolii-facet-group__panel">' +
          '<div class="abolii-color-grid">' +
            COLOR_SWATCH_FACETS.map(function (cf) {
              var sel = state.filters.colour.indexOf(cf.name) !== -1 ? ' is-selected' : '';
              return (
                '<button type="button" class="abolii-color-card' + sel + '" data-facet-key="colour" data-facet-val="' + esc(cf.name) + '">' +
                  '<span class="abolii-color-card__bar" style="background:' + esc(cf.hex) + ';"></span>' +
                  '<span>' + esc(cf.name) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>';

    body.innerHTML =
      pillGroup('Availability', 'availability', uniqueVals('availability')) +
      priceHtml +
      pillGroup('Fabric', 'fabric', uniqueVals('fabric')) +
      colorHtml +
      pillGroup('Weave', 'weave', uniqueVals('weave')) +
      pillGroup('Occasion', 'occasion', uniqueVals('occasion')) +
      pillGroup('Region', 'region', uniqueVals('region'));
  }

  function renderActiveChips() {
    var bar = document.getElementById('abolii-sa-active-bar');
    if (!bar) return;
    var chips = [];
    var f = state.filters;

    function pushList(label, key) {
      f[key].forEach(function (val) {
        var displayVal = val;
        if (key === 'priceBrackets') {
          var b = PRICE_BRACKETS.find(function (br) { return br.key === val; });
          if (b) displayVal = b.label;
        }
        chips.push('<button type="button" class="abolii-sa-chip" data-remove-facet="' + esc(key) + '" data-remove-val="' + esc(val) + '">' + esc(label) + ': ' + esc(displayVal) + ' <span aria-hidden="true">×</span></button>');
      });
    }

    pushList('Availability', 'availability');
    pushList('Price', 'priceBrackets');
    if (f.priceMin !== '' || f.priceMax !== '') {
      var pText = (f.priceMin ? '₹' + f.priceMin : '₹0') + ' – ' + (f.priceMax ? '₹' + f.priceMax : 'Any');
      chips.push('<button type="button" class="abolii-sa-chip" data-remove-facet="priceCustom" data-remove-val="custom">Price: ' + esc(pText) + ' <span aria-hidden="true">×</span></button>');
    }
    pushList('Fabric', 'fabric');
    pushList('Colour', 'colour');
    pushList('Weave', 'weave');
    pushList('Occasion', 'occasion');
    pushList('Region', 'region');

    if (chips.length > 0) {
      bar.innerHTML = chips.join('') + '<button type="button" class="abolii-sa-clear-link" id="abolii-sa-inline-clear">Clear All</button>';
      bar.classList.add('has-filters');
    } else {
      bar.innerHTML = '';
      bar.classList.remove('has-filters');
    }
  }

  function renderGrid() {
    var filtered = getFilteredProducts();
    var totalAll = SHOP_ALL_PRODUCTS.length;
    var grid = document.getElementById('abolii-sa-grid');
    var countEl = document.getElementById('abolii-sa-count');
    var mobCountEl = document.getElementById('abolii-sa-mobile-count');
    var drawerCountEl = document.getElementById('abolii-sa-drawer-count');
    var applyBtn = document.getElementById('abolii-sa-apply-btn');
    var filterBadge = document.getElementById('abolii-sa-filter-badge');

    var activeN = countActiveFilters();
    if (filterBadge) filterBadge.textContent = activeN > 0 ? String(activeN) : '';

    var unitWord = filtered.length === 1 ? ' Saree' : ' Sarees';
    var labelTxt = filtered.length + ' of ' + totalAll + ' Sarees';
    if (countEl) countEl.textContent = labelTxt;
    if (mobCountEl) mobCountEl.textContent = (filtered.length + unitWord).toUpperCase();
    if (drawerCountEl) drawerCountEl.textContent = labelTxt;
    if (applyBtn) applyBtn.textContent = 'Apply (' + filtered.length + unitWord + ')';

    var shown = filtered.slice(0, state.visibleCount);
    var wishIds = getWishlist().map(function (w) { return typeof w === 'string' ? w : String(w.id || ''); });

    if (!grid) return;
    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="abolii-sa-empty">' +
          '<h3>No Sarees Match Your Filter Selection</h3>' +
          '<p>Reset your selected weave, fabric, colour, or price criteria to view the full ABOLII archive.</p>' +
          '<button type="button" class="abolii-sa-loadmore-btn" id="abolii-sa-empty-clear">Clear All Filters</button>' +
        '</div>';
    } else {
      grid.innerHTML = shown.map(function (p) {
        var pdpUrl = './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(p.pdpId || p.id);
        var isWish = wishIds.indexOf(p.id) !== -1;
        var discountLabel = pctOff(p);
        var badgeHtml = p.badge
          ? '<span class="abolii-sa-card__badge' + (p.badgeType === 'sale' ? ' is-sale' : '') + '">' + esc(p.badge) + '</span>'
          : '';
        var swatchesHtml = (p.swatches || []).map(function (sw, i) {
          return '<button type="button" class="abolii-sa-swatch' + (i === 0 ? ' is-active' : '') + '" style="background-color:' + esc(sw.hex) + ';" title="' + esc(sw.name) + '" aria-label="' + esc(sw.name) + '" data-sa-swatch-idx="' + i + '"></button>';
        }).join('');
        var dotsHtml = (p.images && p.images.length > 1)
          ? '<div class="abolii-sa-slide-dots" aria-hidden="true">' +
              p.images.map(function (_, idx) {
                return '<span class="abolii-sa-slide-dot' + (idx === 0 ? ' is-current' : '') + '"></span>';
              }).join('') +
            '</div>' +
            '<button type="button" class="abolii-sa-slide-btn abolii-sa-slide-btn--prev" data-sa-slide="-1" aria-label="Previous image">‹</button>' +
            '<button type="button" class="abolii-sa-slide-btn abolii-sa-slide-btn--next" data-sa-slide="1" aria-label="Next image">›</button>'
          : '';

        return (
          '<article class="abolii-sa-card" data-sa-id="' + esc(p.id) + '" data-slide-idx="0" data-colour="' + esc(p.colour) + '">' +
            '<div class="abolii-sa-card__media">' +
              '<a href="' + esc(pdpUrl) + '" class="abolii-sa-card__img-link" aria-label="' + esc(p.name) + '">' +
                '<img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + ' — ' + esc(p.weave) + '" loading="eager">' +
              '</a>' +
              badgeHtml +
              '<button type="button" class="abolii-sa-card__wish' + (isWish ? ' is-active' : '') + '" data-sa-wish="' + esc(p.id) + '" aria-label="Save ' + esc(p.name) + ' to wishlist" aria-pressed="' + (isWish ? 'true' : 'false') + '">' + HEART_SVG + '</button>' +
              dotsHtml +
              '<button type="button" class="abolii-sa-quickview-hover" data-sa-qv="' + esc(p.id) + '">Quick View</button>' +
            '</div>' +
            '<div class="abolii-sa-card__body">' +
              '<div class="abolii-sa-card__top-row">' +
                '<div class="abolii-sa-card__swatches">' + swatchesHtml + '</div>' +
                '<span class="abolii-sa-card__weave">' + esc(p.region.split(' ')[0]) + '</span>' +
              '</div>' +
              '<div class="abolii-sa-card__main-row">' +
                '<div class="abolii-sa-card__title-wrap">' +
                  '<a href="' + esc(pdpUrl) + '" class="abolii-sa-card__title">' + esc(p.name) + '</a>' +
                  '<div class="abolii-sa-card__prices">' +
                    '<span class="abolii-sa-card__price">' + esc(p.price) + '</span>' +
                    (p.compareAtPrice ? '<span class="abolii-sa-card__compare">' + esc(p.compareAtPrice) + '</span>' : '') +
                    (discountLabel ? '<span class="abolii-sa-card__off">' + esc(discountLabel) + '</span>' : '') +
                  '</div>' +
                '</div>' +
                '<button type="button" class="abolii-sa-add-pill" data-sa-add="' + esc(p.id) + '">+ Add</button>' +
              '</div>' +
              '<div class="abolii-sa-card__mobile-actions">' +
                '<button type="button" class="abolii-sa-qv-link" data-sa-qv="' + esc(p.id) + '">Quick View</button>' +
                '<span style="font-size:10.5px; color:#5A4F52;">' + esc(p.fabric) + '</span>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    /* Pagination & Progress Bar */
    var progText = document.getElementById('abolii-sa-progress-text');
    var progFill = document.getElementById('abolii-sa-progress-fill');
    var loadMoreBtn = document.getElementById('abolii-sa-loadmore');
    var pageDots = document.getElementById('abolii-sa-page-dots');

    var pct = filtered.length > 0 ? Math.min(100, Math.round((shown.length / filtered.length) * 100)) : 0;
    if (progText) {
      progText.textContent = filtered.length > 0
        ? 'Showing ' + shown.length + ' of ' + filtered.length + ' Heritage Sarees'
        : '0 Heritage Sarees';
    }
    if (progFill) progFill.style.width = pct + '%';
    if (loadMoreBtn) {
      if (shown.length < filtered.length) {
        loadMoreBtn.hidden = false;
        loadMoreBtn.textContent = 'Load More Sarees (' + (filtered.length - shown.length) + ' remaining)';
      } else {
        loadMoreBtn.hidden = true;
      }
    }
    if (pageDots) {
      var pages = Math.max(1, Math.ceil(filtered.length / BATCH_SIZE));
      var activePage = Math.min(pages, Math.ceil(shown.length / BATCH_SIZE));
      var html = '';
      for (var i = 1; i <= pages; i++) {
        html += '<button type="button" class="abolii-sa-page-btn' + (i === activePage ? ' is-active' : '') + '" data-sa-page="' + i + '">' + i + '</button>';
      }
      pageDots.innerHTML = pages > 1 ? html : '';
    }
  }

  /* Quick View Dialog Controller */
  function openQuickView(prodId) {
    var p = SHOP_ALL_PRODUCTS.find(function (item) { return item.id === prodId; });
    var dialog = document.getElementById('abolii-sa-quickview');
    if (!p || !dialog) return;

    var pdpUrl = './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(p.pdpId || p.id);
    dialog.setAttribute('data-active-id', p.id);

    document.getElementById('abolii-qv-img').src = p.images[0];
    document.getElementById('abolii-qv-img').alt = p.name;
    document.getElementById('abolii-qv-kicker').textContent = p.weave + ' · ' + p.region;
    document.getElementById('abolii-qv-title').textContent = p.name;
    document.getElementById('abolii-qv-price').innerHTML =
      '<span>' + esc(p.price) + '</span>' +
      (p.compareAtPrice ? '<span class="abolii-sa-card__compare">' + esc(p.compareAtPrice) + '</span>' : '');
    document.getElementById('abolii-qv-desc').textContent = p.description;
    document.getElementById('abolii-qv-fabric').textContent = p.fabric;
    document.getElementById('abolii-qv-colour').textContent = p.colour;
    document.getElementById('abolii-qv-occasion').textContent = p.occasion;
    document.getElementById('abolii-qv-length').textContent = p.length;
    document.getElementById('abolii-qv-detail-link').href = pdpUrl;

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function clearAllFilters() {
    state.filters = {
      availability: [],
      priceBrackets: [],
      priceMin: '',
      priceMax: '',
      fabric: [],
      colour: [],
      weave: [],
      occasion: [],
      region: []
    };
    state.visibleCount = BATCH_SIZE;
    renderFacetDrawer();
    renderActiveChips();
    renderGrid();
  }

  function openDrawer() {
    var backdrop = document.getElementById('abolii-sa-drawer-backdrop');
    var drawer = document.getElementById('abolii-sa-drawer');
    if (backdrop) backdrop.classList.add('is-open');
    if (drawer) {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
    }
  }

  function closeDrawer() {
    var backdrop = document.getElementById('abolii-sa-drawer-backdrop');
    var drawer = document.getElementById('abolii-sa-drawer');
    if (backdrop) backdrop.classList.remove('is-open');
    if (drawer) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    }
  }

  function addByIdToCart(prodId, cardEl) {
    var p = SHOP_ALL_PRODUCTS.find(function (item) { return item.id === prodId; });
    if (!p) return;
    var activeColour = (cardEl && cardEl.getAttribute('data-colour')) || p.colour;
    var imgEl = cardEl && cardEl.querySelector('.abolii-sa-card__img-link img');
    var imgSrc = imgEl ? imgEl.getAttribute('src') : p.images[0];
    var url = './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(p.pdpId || p.id);

    var cart = getCart();
    var existing = cart.find(function (c) { return c.id === p.id && c.colour === activeColour; });
    if (existing) {
      existing.qty = Number(existing.qty || 1) + 1;
      if (p.compareAtNum && !existing.compareAtNum) existing.compareAtNum = p.compareAtNum;
    } else {
      cart.push({
        id: p.id,
        title: p.name,
        price: p.price,
        priceNum: p.priceNum,
        compareAtNum: p.compareAtNum || 0,
        colour: activeColour,
        image: imgSrc,
        url: url,
        qty: 1
      });
    }
    saveCart(cart);
    showToast(p.name + ' added to Shopping Bag');
  }

  function toggleWishlistById(prodId) {
    var p = SHOP_ALL_PRODUCTS.find(function (item) { return item.id === prodId; });
    if (!p) return;
    var list = getWishlist();
    var idx = list.findIndex(function (w) { return (typeof w === 'string' ? w : String(w.id || '')) === p.id; });
    if (idx !== -1) {
      list.splice(idx, 1);
      showToast(p.name + ' removed from Wishlist');
    } else {
      list.push({
        id: p.id,
        title: p.name,
        price: p.price,
        colour: p.colour,
        image: p.images[0],
        url: './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(p.pdpId || p.id)
      });
      showToast(p.name + ' saved to Wishlist');
    }
    saveWishlist(list);
    renderGrid();
  }

  function init() {
    var params = new URLSearchParams(window.location.search);
    var catParam = (params.get('category') || '').toLowerCase();
    if (catParam && SHOP_ALL_CATEGORIES.some(function (c) { return c.key === catParam; })) {
      state.category = catParam;
    }

    saveCart(getCart());
    saveWishlist(getWishlist());
    window.addEventListener('pageshow', function () {
      saveCart(getCart());
      saveWishlist(getWishlist());
      renderGrid();
    });
    window.addEventListener('storage', function () {
      saveCart(getCart());
      saveWishlist(getWishlist());
      renderGrid();
    });
    renderCategories();
    renderFacetDrawer();
    renderActiveChips();
    renderGrid();

    fetch('/api/storefront/bootstrap', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data.products)) return;
        var byId = {};
        data.products.forEach(function (dp) { byId[dp.id] = dp; });
        var merged = [];
        var seen = {};
        SHOP_ALL_PRODUCTS.forEach(function (sp) {
          var live = byId[sp.id] || byId[sp.pdpId];
          if (byId[sp.id]) {
            merged.push(Object.assign({}, sp, {
              name: live.name,
              price: live.price,
              priceNum: live.priceNum,
              compareAtPrice: live.compareAtPrice || '',
              compareAtNum: live.compareAtNum || 0,
              availability: live.stock > 0 ? 'In Stock (' + live.stock + ')' : 'Out of Stock',
              stock: live.stock,
              fabric: live.fabric || sp.fabric,
              weave: live.weave || sp.weave,
              description: live.description || sp.description
            }));
            seen[sp.id] = true;
          }
        });
        data.products.forEach(function (dp) {
          if (!seen[dp.id] && !SHOP_ALL_PRODUCTS.some(function (x) { return x.id === dp.id; })) {
            merged.unshift({
              id: dp.id,
              pdpId: dp.id,
              name: dp.name,
              price: dp.price,
              priceNum: dp.priceNum,
              compareAtPrice: dp.compareAtPrice || '',
              compareAtNum: dp.compareAtNum || 0,
              badge: dp.badge || (dp.isNew ? 'New In' : ''),
              badgeType: dp.compareAtNum > dp.priceNum ? 'sale' : 'default',
              category: dp.category || 'silk-sarees',
              categories: dp.categories && dp.categories.length ? dp.categories : [dp.category || 'silk-sarees'],
              isNew: !!dp.isNew,
              bestseller: !!dp.bestseller,
              availability: dp.stock > 0 ? 'In Stock' : 'Out of Stock',
              stock: dp.stock,
              fabric: dp.fabric || 'Pure Mulberry Silk',
              weave: dp.weave || 'Handloom Heritage',
              occasion: dp.occasion || 'Wedding & Festive',
              region: dp.region || 'Varanasi (UP)',
              colour: dp.colour || 'Royal Maroon',
              colourFamily: dp.colour || 'Royal Maroon',
              length: dp.length || '5.5m Saree + 0.9m Blouse',
              description: dp.description || '',
              images: (dp.images && dp.images.length ? dp.images : ['images/abolii-col-banarasi.jpg']).map(function (im) { return im.indexOf('http') === 0 || im.indexOf('../') === 0 ? im : '../' + im.replace(/^\//, ''); }),
              swatches: (dp.swatches || []).map(function (sw) { return Object.assign({}, sw, { image: sw.image && sw.image.indexOf('../') !== 0 && sw.image.indexOf('http') !== 0 ? '../' + sw.image.replace(/^\//, '') : sw.image }); })
            });
          }
        });
        if (merged.length) {
          SHOP_ALL_PRODUCTS.length = 0;
          Array.prototype.push.apply(SHOP_ALL_PRODUCTS, merged);
          renderCategories();
          renderGrid();
        }
      })
      .catch(function () {});

    var sortEl = document.getElementById('abolii-sa-sort');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        state.sort = sortEl.value;
        state.visibleCount = BATCH_SIZE;
        renderGrid();
      });
    }

    var spotBtn = document.getElementById('abolii-sa-spotview');
    if (spotBtn) {
      spotBtn.addEventListener('click', function () {
        state.spotview = !state.spotview;
        spotBtn.setAttribute('aria-pressed', state.spotview ? 'true' : 'false');
        var grid = document.getElementById('abolii-sa-grid');
        if (grid) grid.classList.toggle('is-spotview', state.spotview);
      });
    }

    var filterBtn = document.getElementById('abolii-sa-filter-btn');
    var mobFilterBtn = document.getElementById('abolii-sa-mobile-filter-btn');
    var closeBtn = document.getElementById('abolii-sa-drawer-close');
    var applyBtn = document.getElementById('abolii-sa-apply-btn');
    var clearDrawerBtn = document.getElementById('abolii-sa-clear-btn');
    var backdrop = document.getElementById('abolii-sa-drawer-backdrop');

    if (filterBtn) filterBtn.addEventListener('click', openDrawer);
    if (mobFilterBtn) mobFilterBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (applyBtn) applyBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    if (clearDrawerBtn) clearDrawerBtn.addEventListener('click', clearAllFilters);

    /* Event delegation across Page */
    document.addEventListener('click', function (e) {
      var target = e.target;

      var catBtn = target.closest('[data-sa-cat]');
      if (catBtn) {
        state.category = catBtn.getAttribute('data-sa-cat');
        state.visibleCount = BATCH_SIZE;
        renderCategories();
        renderGrid();
        return;
      }

      var accBtn = target.closest('.abolii-facet-group__toggle');
      if (accBtn) {
        var sec = accBtn.closest('.abolii-facet-group');
        var collapsed = sec.classList.toggle('is-collapsed');
        accBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        accBtn.querySelector('span[aria-hidden]').textContent = collapsed ? '+' : '−';
        return;
      }

      var facetBtn = target.closest('[data-facet-key]');
      if (facetBtn) {
        var fk = facetBtn.getAttribute('data-facet-key');
        var fv = facetBtn.getAttribute('data-facet-val');
        var arr = state.filters[fk];
        var idx = arr.indexOf(fv);
        if (idx === -1) arr.push(fv);
        else arr.splice(idx, 1);
        state.visibleCount = BATCH_SIZE;
        facetBtn.classList.toggle('is-selected', idx === -1);
        renderActiveChips();
        renderGrid();
        return;
      }

      var chipBtn = target.closest('[data-remove-facet]');
      if (chipBtn) {
        var rKey = chipBtn.getAttribute('data-remove-facet');
        var rVal = chipBtn.getAttribute('data-remove-val');
        if (rKey === 'priceCustom') {
          state.filters.priceMin = '';
          state.filters.priceMax = '';
        } else {
          state.filters[rKey] = state.filters[rKey].filter(function (x) { return x !== rVal; });
        }
        state.visibleCount = BATCH_SIZE;
        renderFacetDrawer();
        renderActiveChips();
        renderGrid();
        return;
      }

      if (target.closest('#abolii-sa-inline-clear') || target.closest('#abolii-sa-empty-clear')) {
        clearAllFilters();
        return;
      }

      var slideBtn = target.closest('[data-sa-slide]');
      if (slideBtn) {
        var cardS = slideBtn.closest('.abolii-sa-card');
        var pS = SHOP_ALL_PRODUCTS.find(function (item) { return item.id === cardS.getAttribute('data-sa-id'); });
        if (pS && pS.images.length > 1) {
          var cur = Number(cardS.getAttribute('data-slide-idx') || 0);
          var dir = Number(slideBtn.getAttribute('data-sa-slide'));
          var next = (cur + dir + pS.images.length) % pS.images.length;
          cardS.setAttribute('data-slide-idx', String(next));
          var imgS = cardS.querySelector('.abolii-sa-card__img-link img');
          if (imgS) imgS.src = pS.images[next];
          cardS.querySelectorAll('.abolii-sa-slide-dot').forEach(function (d, di) {
            d.classList.toggle('is-current', di === next);
          });
        }
        return;
      }

      var swBtn = target.closest('[data-sa-swatch-idx]');
      if (swBtn) {
        var cardSw = swBtn.closest('.abolii-sa-card');
        var pSw = SHOP_ALL_PRODUCTS.find(function (item) { return item.id === cardSw.getAttribute('data-sa-id'); });
        var swIdx = Number(swBtn.getAttribute('data-sa-swatch-idx'));
        if (pSw && pSw.swatches[swIdx]) {
          var sw = pSw.swatches[swIdx];
          cardSw.setAttribute('data-colour', sw.name);
          var imgSw = cardSw.querySelector('.abolii-sa-card__img-link img');
          if (imgSw) imgSw.src = sw.image;
          cardSw.querySelectorAll('.abolii-sa-swatch').forEach(function (b, bi) {
            b.classList.toggle('is-active', bi === swIdx);
          });
        }
        return;
      }

      var wishBtn = target.closest('[data-sa-wish]');
      if (wishBtn) {
        toggleWishlistById(wishBtn.getAttribute('data-sa-wish'));
        return;
      }

      var addBtn = target.closest('[data-sa-add]');
      if (addBtn) {
        addByIdToCart(addBtn.getAttribute('data-sa-add'), addBtn.closest('.abolii-sa-card'));
        return;
      }

      var qvBtn = target.closest('[data-sa-qv]');
      if (qvBtn) {
        openQuickView(qvBtn.getAttribute('data-sa-qv'));
        return;
      }

      if (target.closest('#abolii-sa-loadmore')) {
        state.visibleCount += BATCH_SIZE;
        renderGrid();
        return;
      }

      var pageBtn = target.closest('[data-sa-page]');
      if (pageBtn) {
        var pg = Number(pageBtn.getAttribute('data-sa-page'));
        state.visibleCount = pg * BATCH_SIZE;
        renderGrid();
        var topEl = document.querySelector('.abolii-sa-cats-sticky');
        if (topEl) topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    /* Custom Min / Max Price inputs */
    document.addEventListener('input', function (e) {
      if (e.target && (e.target.id === 'abolii-price-min' || e.target.id === 'abolii-price-max')) {
        var minEl = document.getElementById('abolii-price-min');
        var maxEl = document.getElementById('abolii-price-max');
        state.filters.priceMin = minEl ? minEl.value.trim() : '';
        state.filters.priceMax = maxEl ? maxEl.value.trim() : '';
        state.visibleCount = BATCH_SIZE;
        renderActiveChips();
        renderGrid();
      }
    });

    /* Quick View Dialog buttons */
    var qvDialog = document.getElementById('abolii-sa-quickview');
    if (qvDialog) {
      var qvClose = document.getElementById('abolii-sa-qv-close');
      var qvAdd = document.getElementById('abolii-qv-add-btn');
      var qvWish = document.getElementById('abolii-qv-wish-btn');
      if (qvClose) qvClose.addEventListener('click', function () { qvDialog.close ? qvDialog.close() : qvDialog.removeAttribute('open'); });
      qvDialog.addEventListener('click', function (e) {
        if (e.target === qvDialog) qvDialog.close ? qvDialog.close() : qvDialog.removeAttribute('open');
      });
      if (qvAdd) qvAdd.addEventListener('click', function () {
        var pid = qvDialog.getAttribute('data-active-id');
        addByIdToCart(pid, null);
      });
      if (qvWish) qvWish.addEventListener('click', function () {
        var pid = qvDialog.getAttribute('data-active-id');
        toggleWishlistById(pid);
      });
    }

    /* Footer Newsletter Support */
    var newsForm = document.querySelector('#shopify-section-sections--20118389358754__footer_m9NzUG form.email-signup__form');
    if (newsForm) {
      newsForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = newsForm.querySelector('input[type="email"]');
        var email = input ? input.value.trim() : '';
        var status = document.getElementById('abolii-newsletter-status');
        if (!email || email.indexOf('@') === -1) {
          if (status) status.textContent = 'Please enter a valid email address.';
          return;
        }
        if (input) input.value = '';
        if (status) status.textContent = 'Thank you for joining the World of ABOLII.';
        showToast('Subscribed to ABOLII Royal Heritage updates');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
