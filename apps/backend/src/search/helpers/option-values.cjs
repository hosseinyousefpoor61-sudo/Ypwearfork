/**
 * Index only options that belong to a real purchasable variant. A product's
 * global option dictionary can contain values with no actual variant or stock.
 */
exports.toOptionValues = function toOptionValues(
  variants,
  availabilityByVariant = {},
) {
  const flattened = (variants ?? []).flatMap((variant) => {
    if (!variant?.id) return [];
    const isPurchasable =
      variant.manage_inventory === false ||
      variant.allow_backorder === true ||
      (variant.manage_inventory === true &&
        (availabilityByVariant[variant.id] ?? 0) > 0);
    if (!isPurchasable) return [];

    return (variant.options ?? []).flatMap((optionValue) => {
      const title = optionValue?.option?.title?.trim();
      const value = optionValue?.value?.trim();
      return title && value ? [`${title}:${value}`] : [];
    });
  });
  return Array.from(new Set(flattened));
};


/**
 * Index each purchasable variant as one canonical, correlated option tuple.
 * JSON encoding avoids delimiter collisions in merchant-defined option values.
 */
exports.toVariantCombinations = function toVariantCombinations(
  variants,
  availabilityByVariant = {},
) {
  const combinations = (variants ?? []).flatMap((variant) => {
    if (!variant?.id) return [];
    const isPurchasable =
      variant.manage_inventory === false ||
      variant.allow_backorder === true ||
      (variant.manage_inventory === true &&
        (availabilityByVariant[variant.id] ?? 0) > 0);
    if (!isPurchasable) return [];

    const options = (variant.options ?? [])
      .map((optionValue) => {
        const title = optionValue?.option?.title?.trim();
        const value = optionValue?.value?.trim();
        return title && value ? [title, value] : null;
      })
      .filter((pair) => pair !== null)
      .sort(([titleA, valueA], [titleB, valueB]) =>
        titleA.localeCompare(titleB) || valueA.localeCompare(valueB)
      );

    return options.length ? [JSON.stringify(options)] : [];
  });

  return Array.from(new Set(combinations)).sort();
};
