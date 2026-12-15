export const ELECTRONICS_SUBCATEGORIES = ['Laptop', 'Mobile', 'TV', 'Audio'];

const LAPTOP_REGEX =
  /\b(laptop|laptops|macbook|motobook|expertbook|notebook|thinkpad|ideapad|vivobook|zenbook|pavilion|inspiron|victus|rog|legion)\b|\b(expert\s*book|galaxy\s*book|core\s*i[3579])\b/i;
const TV_REGEX =
  /\b(tv|tvs|television|qled|oled|bravia|techlife|tcl)\b|smart\s*tv|android\s*tv|google\s*tv|fire\s*tv|uhd\s*tv|\b(15|24|32|40|43|50|55|65|75|139)[\s-]*inch\b/i;
const AUDIO_REGEX =
  /\b(earbud|earbuds|earphone|earphones|headphone|headphones|airpod|airpods|airdopes|neckband|tws|speaker|speakers|soundbar|audio|buds|ear|anc)\b/i;

export const getProductSubcategory = (product = {}) => {
  if (ELECTRONICS_SUBCATEGORIES.includes(product?.subcategory)) {
    return product.subcategory;
  }
  const combined = `${product?.name || ''} ${product?.description || ''}`;
  if (LAPTOP_REGEX.test(combined)) return 'Laptop';
  if (TV_REGEX.test(combined)) return 'TV';
  if (AUDIO_REGEX.test(combined)) return 'Audio';
  return 'Mobile';
};
