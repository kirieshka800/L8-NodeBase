const collator = new Intl.Collator('ru')

export function sortStrings(items, field) {
  function key(item) {
    const text = field ? item[field] : item
    return text.replace(/\s+/g, '')
  }

  return [...items].sort((a, b) => collator.compare(key(a), key(b)))
}
