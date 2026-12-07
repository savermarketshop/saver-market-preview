// Only verified public catalog filenames are eligible for legacy URL translation.
(() => {
  const source = 'https://zjfdedemugnfplrkojax.supabase.co/storage/v1/object/public/product-images/';
  const origin = 'https://images.savermarketshop.com/';
  const filenamesBySku = new Map();
  for (const [skus, names] of [
  [
    "STK003,STK006,STK007,STK008",
    "01.jpeg,02.jpeg,03.jpeg,04.jpeg,05.jpeg"
  ],
  [
    "STK001,STK002,STK004,STK005",
    "01.jpeg,02.jpeg,03.jpeg,04.jpeg"
  ],
  [
    "STK009",
    "01.jpeg,02.jpeg"
  ],
  [
    "STK014,STK017,STK020,STK021,STK024,STK025,STK028,STK031,STK033,STK101",
    "01.jpg,02.jpg,03.jpg,04.jpg,05.jpg"
  ],
  [
    "STK010,STK015,STK016,STK018,STK023,STK026,STK027,STK032,STK037,STK046,STK053,STK062",
    "01.jpg,02.jpg,03.jpg,04.jpg"
  ],
  [
    "STK013,STK019,STK029,STK034,STK038,STK039,STK040,STK042,STK047,STK048,STK052,STK057,STK058,STK059,STK060,STK066,STK080,STK082,STK084,STK086,STK087,STK091,STK116,STK122,STK129",
    "01.jpg,02.jpg,03.jpg"
  ],
  [
    "STK011,STK012,STK022,STK030,STK035,STK036,STK041,STK043,STK044,STK045,STK049,STK050,STK051,STK054,STK055,STK056,STK064,STK065,STK068,STK071,STK072,STK074,STK075,STK076,STK077,STK078,STK079,STK081,STK083,STK085,STK088,STK089,STK090,STK092,STK093,STK094,STK095,STK096,STK097,STK099,STK100,STK102,STK104,STK105,STK106,STK107,STK108,STK109,STK110,STK111,STK113,STK114,STK115,STK117,STK118,STK120,STK121,STK123,STK124,STK125,STK126,STK127,STK128,STK130,STK131",
    "01.jpg,02.jpg"
  ],
  [
    "STK133",
    "1795192805515-enbhg3.jpg,1795192808496-3vqr3d.jpg,1795192811474-y73cvq.png"
  ],
  [
    "STK061,STK063,STK067,STK069,STK070,STK073,STK103,STK132",
    "01.jpg"
  ],
  [
    "STK112",
    "01.jpg,02.png"
  ],
  [
    "STK098",
    "02.jpg,03.jpg"
  ],
  [
    "STK119",
    "02.jpg"
  ]
]) {
    const filenames = new Set(names.split(','));
    for (const sku of skus.split(',')) filenamesBySku.set(sku, filenames);
  }
  globalThis.saverProductImageUrl = function (url) {
    if (typeof url !== 'string' || !url.startsWith(source)) return url;
    const key = url.slice(source.length);
    const [sku, name, extra] = key.split('/');
    if (extra !== undefined || !filenamesBySku.get(sku)?.has(name)) return url;
    if (key === 'STK133/1795192808496-3vqr3d.jpg') return origin + key;
    return origin + 'catalog-v1/' + sku + '--' + name.replace(/\.jpeg$/i, '.jpg');
  };
})();
