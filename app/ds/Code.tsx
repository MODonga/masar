// Code, commands and their output are read left to right, even inside an Arabic page: the element
// itself carries dir="ltr" and unicode-bidi: plaintext, one line stays one line, and a long line
// scrolls sideways instead of wrapping into something that is not the program any more.
const CODEISH = /\b(GET|POST|PUT|PATCH|DELETE|HEAD)\s|HTTP\/\d|\bHost:|\bAccept:|curl |npm |npx |git |php |SELECT |\$ |=>|<\/?[a-z][a-z0-9]*>|^\s*[{}();]/i

export function isCode(text: string) {
  return text.includes('\n') || CODEISH.test(text)
}

export function Code({ text }: { text: string }) {
  // One line of the bank is one line here: a newline is the only separator. " | " is a column
  // separator in a lot of this product's recorded output ("pen | book | bag"), so it stays put.
  const lines = text.split('\n').map(l => l.replace(/\s+$/, ''))
  return <code className="m-codebox" dir="ltr">{lines.join('\n')}</code>
}
