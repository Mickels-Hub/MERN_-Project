// Ordered carefully + uses whole-word (\b) matching so "island" or "landlord" NEVER triggers "land"
export const CATEGORY_DEFINITIONS = [
  {
    slug: 'shortlet',
    label: 'Shortlets & Holiday Homes',
    keywords: [
      'shortlet',
      'short-let',
      'short let',
      'holiday home',
      'airbnb',
      'daily rental',
      'nightly',
    ],
  },
  {
    slug: 'commercial',
    label: 'Commercial Properties',
    keywords: [
      'commercial',
      'office space',
      'office',
      'shop',
      'warehouse',
      'plaza',
      'store',
      'showroom',
      'mall',
    ],
  },
  {
    slug: 'self-contain',
    label: 'Self Contain & Studios',
    keywords: [
      'self contain',
      'self-contain',
      'selfcon',
      'studio',
      'single room',
      '1 room self',
      'one room self',
      'mini flat',
      'miniflat',
    ],
  },
  {
    slug: 'duplex',
    label: 'Duplexes & Mansions',
    keywords: [
      'duplex',
      'duplexes',
      'mansion',
      'mansions',
      'detached',
      'semi-detached',
      'villa',
      'terrace',
    ],
  },
  {
    slug: 'apartment',
    label: 'Flats & Apartments',
    keywords: [
      'apartment',
      'apartments',
      'flat',
      'flats',
      '1 bedroom',
      '2 bedroom',
      '3 bedroom',
      '4 bedroom',
      '1-bedroom',
      '2-bedroom',
      '3-bedroom',
      'serviced apartment',
    ],
  },
  {
    slug: 'land',
    label: 'Lands & Plots',
    keywords: [
      'dry land',
      'virgin land',
      'fenced land',
      'land for sale',
      'plot of land',
      'plots of land',
      'residential land',
      'commercial land',
      'acre',
      'acres',
      'hectare',
      'hectares',
      'land',
      'lands',
      'plot',
      'plots',
    ],
  },
];

// Checks WHOLE WORDS only (\b...\b) so "island" or "landlord" never matches "land"
function containsWholeKeyword(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\b`, 'i');
  return regex.test(text);
}

// Reads STRICTLY listing.description only—completely ignores title and other fields
export function getPrimaryCategorySlug(listing) {
  if (!listing || !listing.description) return null;

  const descriptionText = listing.description.toLowerCase();

  for (const cat of CATEGORY_DEFINITIONS) {
    if (cat.keywords.some((kw) => containsWholeKeyword(descriptionText, kw))) {
      return cat.slug;
    }
  }

  return null;
}

export function matchesCategory(listing, slugOrName) {
  if (!listing || !slugOrName) return false;

  const target = decodeURIComponent(slugOrName).toLowerCase().trim();

  const targetDef = CATEGORY_DEFINITIONS.find(
    (cat) =>
      cat.slug === target ||
      cat.label.toLowerCase() === target ||
      cat.keywords.includes(target)
  );

  const targetSlug = targetDef ? targetDef.slug : target;
  const assignedSlug = getPrimaryCategorySlug(listing);

  return assignedSlug === targetSlug;
}

export function getCategoryLabel(slugOrName) {
  const target = decodeURIComponent(slugOrName || '').toLowerCase().trim();
  const matchedDef = CATEGORY_DEFINITIONS.find(
    (cat) =>
      cat.slug === target ||
      cat.label.toLowerCase() === target ||
      cat.keywords.includes(target)
  );
  return matchedDef
    ? matchedDef.label
    : decodeURIComponent(slugOrName || 'Property Type');
}