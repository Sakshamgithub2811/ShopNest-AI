export const ELECTRONICS_SUBCATEGORIES = ['Laptop', 'Mobile', 'TV', 'Audio'];

const LAPTOP_REGEX =
  /\b(laptop|laptops|macbook|motobook|expertbook|notebook|thinkpad|ideapad|vivobook|zenbook|pavilion|inspiron|victus|rog|legion)\b|\b(expert\s*book|galaxy\s*book|core\s*i[3579])\b/i;
const TV_REGEX =
  /\b(tv|tvs|television|qled|oled|bravia|techlife|tcl)\b|smart\s*tv|android\s*tv|google\s*tv|fire\s*tv|uhd\s*tv|\b(15|24|32|40|43|50|55|65|75|139)[\s-]*inch\b/i;
const AUDIO_REGEX =
  /\b(earbud|earbuds|earphone|earphones|headphone|headphones|airpod|airpods|airdopes|neckband|tws|speaker|speakers|soundbar|audio|buds|ear|anc)\b/i;

/**
 * Infers Laptop / Mobile / TV / Audio for products without an explicit subcategory.
 */
export const inferSubcategory = ({ subcategory, name = '', description = '' } = {}) => {
  if (ELECTRONICS_SUBCATEGORIES.includes(subcategory)) {
    return subcategory;
  }
  const combined = `${name} ${description}`;
  if (LAPTOP_REGEX.test(combined)) return 'Laptop';
  if (TV_REGEX.test(combined)) return 'TV';
  if (AUDIO_REGEX.test(combined)) return 'Audio';
  return 'Mobile';
};

/**
 * Builds a MongoDB filter matching explicit `subcategory` OR legacy products without `subcategory`.
 */
export const buildSubcategoryFilter = (subcategory) => {
  if (!ELECTRONICS_SUBCATEGORIES.includes(subcategory)) return null;

  const missingSubcategory = {
    $or: [{ subcategory: { $exists: false } }, { subcategory: null }, { subcategory: '' }],
  };

  if (subcategory === 'Laptop') {
    return {
      $or: [
        { subcategory: 'Laptop' },
        {
          $and: [
            missingSubcategory,
            { $or: [{ name: LAPTOP_REGEX }, { description: LAPTOP_REGEX }] },
          ],
        },
      ],
    };
  }

  if (subcategory === 'TV') {
    return {
      $or: [
        { subcategory: 'TV' },
        {
          $and: [
            missingSubcategory,
            { $or: [{ name: TV_REGEX }, { description: TV_REGEX }] },
            { $nor: [{ name: LAPTOP_REGEX }, { description: LAPTOP_REGEX }] },
          ],
        },
      ],
    };
  }

  if (subcategory === 'Audio') {
    return {
      $or: [
        { subcategory: 'Audio' },
        {
          $and: [
            missingSubcategory,
            { $or: [{ name: AUDIO_REGEX }, { description: AUDIO_REGEX }] },
            {
              $nor: [
                { name: LAPTOP_REGEX },
                { description: LAPTOP_REGEX },
                { name: TV_REGEX },
                { description: TV_REGEX },
              ],
            },
          ],
        },
      ],
    };
  }

  // Mobile: explicit 'Mobile' OR legacy product that matches none of Laptop/TV/Audio
  return {
    $or: [
      { subcategory: 'Mobile' },
      {
        $and: [
          missingSubcategory,
          {
            $nor: [
              { name: LAPTOP_REGEX },
              { description: LAPTOP_REGEX },
              { name: TV_REGEX },
              { description: TV_REGEX },
              { name: AUDIO_REGEX },
              { description: AUDIO_REGEX },
            ],
          },
        ],
      },
    ],
  };
};
