// Arabic text that carries English technical terms gets reordered by the browser's bidi algorithm
// (a Latin word can jump to the other end of the line, and a final "." lands on the wrong side).
// Wrap every Latin run in FSI/PDI isolates and close the paragraph with an RLM so it reads in order.
const LATIN = /([A-Za-z][A-Za-z0-9._\-/+#]*(?: [A-Za-z0-9._\-/+#]+)*)/g
export function mixed(text: string): string {
  if (!text) return text
  return text.replace(LATIN, '\u2068$1\u2069') + '\u200F'
}

// A range written as "12–14" inside an Arabic line reads in the wrong order: the dash is a neutral
// character, so the pair follows the paragraph direction and a reader moving right to left meets the
// larger number first ("14–12"). Putting a word between the two numbers fixes the order in both
// directions, and each number keeps its own isolate so the digits themselves never flip.
const RANGE = /(\d+)\s*[–—−-]\s*(\d+)/
export function duration(text: string): string {
  if (!text) return text
  const m = text.match(RANGE)
  if (!m) return mixed(text)
  const lo = Math.min(Number(m[1]), Number(m[2]))
  const hi = Math.max(Number(m[1]), Number(m[2]))
  const unit = text.slice((m.index ?? 0) + m[0].length).trim()
  return `\u2068${lo}\u2069 إلى \u2068${hi}\u2069${unit ? ` ${unit}` : ''}\u200F`
}
