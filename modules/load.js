export async function loadData(url, onChange) {
  onChange?.({ data: [], isLoading: true, error: null })

  let data = []
  let error = null
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    data = await response.json()
  } catch (err) {
    error = err
  }

  const result = { data, isLoading: false, error }
  onChange?.(result)
  return result
}
