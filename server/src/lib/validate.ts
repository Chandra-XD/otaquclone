/** Parse parameter angka positif. Tolak "1abc", "1.5", "0", dan negatif. */
export const parsePositiveInt = (value: string | undefined): number | undefined => {
  if (value === undefined || !/^[1-9]\d*$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
};

/** Slug aman untuk dipakai di path sumber: huruf kecil, angka, dan strip. */
export const isValidSlug = (slug: string | undefined): slug is string =>
  typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

/** Keyword search dibersihkan dan dibatasi panjangnya. */
export const cleanKeyword = (keyword: string | undefined): string | undefined => {
  const cleaned = keyword?.trim().replace(/\s+/g, ' ');
  if (!cleaned || cleaned.length > 100) return undefined;
  return cleaned;
};
