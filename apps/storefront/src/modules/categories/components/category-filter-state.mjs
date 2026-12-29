export const toggleFacetValue = (selected, facet, value) => {
  const values = selected[facet] || []
  const nextValues = values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value]
  return { ...selected, [facet]: nextValues }
}

export const clearFacetValues = () => ({})
