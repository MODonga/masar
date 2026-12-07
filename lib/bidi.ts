// Arabic text that carries English technical terms gets reordered by the browser's bidi algorithm
// (a Latin word can jump to the other end of the line, and a final "." lands on the wrong side).
// Wrap every Latin run in FSI/PDI isolates and close the paragraph with an RLM so it reads in order.
const LATIN = /([A-Za-z][A-Za-z0-9._\-/+#]*(?: [A-Za-z0-9._\-/+#]+)*)/g
export function mixed(text: string): string {
  if (!text) return text
  return text.replace(LATIN, '\u2068$1\u2069') + '\u200F'
}
