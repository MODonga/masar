// Shared helpers for Unity Manual reading lessons: fetch a page, cut it down to its
// article body, and match quote anchors against the text the verifier will see.
export const manualUrl = (link) => `https://docs.unity3d.com/6000.0/Documentation/Manual/${link}.html`

export const plain = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(parseInt(d, 10)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/\s+/g, ' ').replace(/\s+([.,;:!?)\]])/g, '$1').trim()

export const fetchPage = async (url, tries = 3) => {
  let last = ''
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, {
      headers: {
        'user-agent': 'masar-verify/1.0 (+lesson check)',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'en-US,en;q=0.9',
        'cache-control': 'no-cache',
      },
    })
    if (res.status === 200) {
      const html = await res.text()
      const cut = html.indexOf('<article')
      const body = cut >= 0 ? html.slice(cut) : html
      const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)
      return { text: plain(body), title: h1 ? plain(h1[1]) : '', url: res.url }
    }
    last = 'status ' + res.status
    if (res.status !== 429 && res.status < 500) break
    await new Promise((r) => setTimeout(r, 2000))
  }
  throw new Error(`fetch failed ${last} ${url}`)
}

export const toRe = (s) => {
  let out = ''
  for (const ch of s) {
    // punctuation is matched with an optional space before it, and the character itself still
    // needs escaping when it is also a regex metacharacter (")" and "?" are both).
    if ('.,;:!?)'.includes(ch)) out += '\\s*' + ('\\^$*+?()[]{}|/'.includes(ch) ? '\\' + ch : ch)
    else if (ch === "'" || ch === '\u2019') out += "['\u2019]"
    else if ('\\^$*+?()[]{}|/'.includes(ch)) out += '\\' + ch
    else out += ch
  }
  return new RegExp(out)
}

export const matcher = (page) => {
  const find = (needle, from = 0) => {
    const exact = page.indexOf(needle, from)
    if (exact >= 0) return { at: exact, len: needle.length }
    const m = toRe(needle).exec(page.slice(from))
    return m ? { at: from + m.index, len: m[0].length } : null
  }
  return (a, b = a) => {
    const s = find(a)
    if (!s) throw new Error('ANCHOR MISSING ' + JSON.stringify(a))
    const e = find(b, s.at)
    if (!e) throw new Error('END MISSING ' + JSON.stringify(b))
    return page.slice(s.at, e.at + e.len)
  }
}

if (process.argv[2] === 'probe') {
  const chars = Number(process.argv[3] || 900)
  for (const link of process.argv.slice(4)) {
    const url = link.startsWith('http') ? link : manualUrl(link)
    try {
      const { text, title } = await fetchPage(url)
      console.log(`\n### ${link} :: ${title} :: ${text.length} chars`)
      console.log(text.slice(0, chars))
    } catch (e) {
      console.log(`\n### ${link} :: ERROR ${e.message}`)
    }
  }
}
