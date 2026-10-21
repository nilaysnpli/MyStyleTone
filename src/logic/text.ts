// Metnin sadece ilk harfini büyütür, gerisine dokunmaz: "açık mavi" → "Açık mavi".
// Türkçe kurala göre: "i" → "İ" (normal toUpperCase "I" yapardı).
export function capitalizeFirst(text: string): string {
  const trimmed = text.trim()
  if (trimmed === '') return ''
  return trimmed.charAt(0).toLocaleUpperCase('tr') + trimmed.slice(1)
}
