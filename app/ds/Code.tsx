// Code, commands and their output are read left to right, even inside an Arabic page: the element
// itself carries dir="ltr" and unicode-bidi: plaintext, one line stays one line, and a long line
// scrolls sideways instead of wrapping into something that is not the program any more.
const CODEISH = /\b(GET|POST|PUT|PATCH|DELETE|HEAD)\s|HTTP\/\d|\bHost:|\bAccept:|curl |npm |npx |git |php |SELECT |\$ |=>|<\/?[a-z][a-z0-9]*>|^\s*[{}();]/i

export function isCode(text: string) {
  return text.includes(' | ') || text.includes('\n') || CODEISH.test(text)
}

export function Code({ text }: { text: string }) {
  // The station banks separate the lines of a header block with " | "; a real newline is a line too.
  const lines = text.split(/\s\|\s|\n/).map(l => l.trim()).filter(Boolean)
  return <code className="m-codebox" dir="ltr">{lines.join('\n')}</code>
}
