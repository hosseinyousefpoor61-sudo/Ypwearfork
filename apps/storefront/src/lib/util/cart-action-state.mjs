export const isAddToCartDisabled = ({
  isAvailable,
  hasVariant,
  isValidVariant,
  isDisabled,
  isAdding,
}) =>
  !isAvailable ||
  !hasVariant ||
  !isValidVariant ||
  isDisabled ||
  isAdding
