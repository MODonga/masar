// Rewrite the quotes of the five batch-14 lessons from the page text as the verifier actually sees it.
// Inline <code> elements leave a space before the following punctuation ("flexbox , style ,"), so a
// quote copied from rendered prose fails. Each quote is given as (start anchor, end anchor) and the
// exact page substring is extracted, so the stored quote is literally what the leg will compare.
import fs from 'node:fs'

const pages = {
  'mobile/1/0/7': 'https://reactnative.dev/docs/environment-setup',
  'mobile/1/0/8': 'https://docs.expo.dev/get-started/create-a-project/',
  'mobile/3/0/0': 'https://reactnative.dev/docs/view',
  'mobile/10/0/3': 'https://reactnative.dev/docs/testing-overview',
  'mobile/11/0/3': 'https://firebase.google.com/docs/cloud-messaging',
}
const anchors = {
  'mobile/1/0/7': [
    [['We believe that the best way to experience', 'build production ready apps.']],
    [['Most apps need these core features.', 'from the start of your app.'],
     ['This takes real work, both when starting your app', 'later when maintaining it.']],
    [['Expo is a production-grade', 'and much more.'],
     ['The Expo team works in close collaboration', 'the Expo SDK.']],
    [['If your app has unusual constraints', 'using Android Studio, Xcode.']],
    [['To create a new Expo project', 'in your terminal:']],
    [['The team at Expo also provides Expo Application Services', 'in each step of the development process.']],
  ],
  'mobile/1/0/8': [
    [['Expo is a React Native framework that makes', 'and much more.']],
    [['Node.js (LTS)', 'and Linux are supported.']],
    [['We recommend starting with the default project', 'help you get started.']],
    [['You can choose a different template', 'the --template option .'],
     ['Instead of the default project', 'or a camera screen.']],
    [['Learn how to create a new Expo project.', 'Learn how to create a new Expo project.']],
  ],
  'mobile/3/0/0': [
    [['The most fundamental component for building a UI', 'accessibility controls.']],
    [['View maps directly to the native view equivalent', 'is running on']],
    [['View is designed to be nested inside other views', 'children of any type.']],
    [['are designed to be used with StyleSheet', 'inline styles are also supported.']],
    [['For View responder props', 'form of PressEvent .']],
  ],
  'mobile/10/0/3': [
    [['In end-to-end (E2E) tests', 'from the user perspective.']],
    [['This is done by building your app', 'running the tests against it.']],
    [['In E2E tests, you no longer think about', 'or any business logic.']],
    [['E2E testing libraries allow you to find', 'same way a real user would.']],
    [['they are more prone to flakiness', 'they are more prone to flakiness'],
     ['Try to cover the vital parts', 'payments, etc.']],
    [['There are several E2E testing tools available', 'There are several E2E testing tools available'],
     ['Another popular library in the space', 'Appium or Maestro .']],
  ],
  'mobile/11/0/3': [
    [['Firebase Cloud Messaging ( FCM ) is a cross-platform', 'reliably send messages.'],
     ['Using FCM , you can notify', 'available to sync.']],
    [['Send notification messages that are displayed', 'in your application code.']],
    [['to single devices', 'subscribed to topics.']],
    [['For use cases such as instant messaging', '4096 bytes to a client app.']],
    [['An FCM implementation includes two main components', 'for sending and receiving'],
     ['A trusted environment such as Cloud Functions', 'and send messages.']],
    [['You can send messages using the Firebase Admin SDK', 'FCM server protocol .']],
  ],
}
const plain = html => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(parseInt(d, 10)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/\s+/g, ' ').trim()

const PART = 'content-src/parts/mobile-reading.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
let bad = 0
for (const [key, url] of Object.entries(pages)) {
  const res = await fetch(url, { headers: { 'user-agent': 'masar-verify/1.0 (+lesson check)' } })
  const page = plain(await res.text())
  const lesson = part.lessons.find(l => l.key === key)
  if (!lesson) { console.log('no lesson', key); bad++; continue }
  if (lesson.sections.length !== anchors[key].length) { console.log('section count differs', key); bad++; continue }
  lesson.sections = lesson.sections.map((sec, i) => {
    const quotes = anchors[key][i].map(([a, b]) => {
      const s = page.indexOf(a)
      if (s < 0) { console.log('anchor missing', key, JSON.stringify(a)); bad++; return null }
      const e = page.indexOf(b, s)
      if (e < 0) { console.log('end missing', key, JSON.stringify(b)); bad++; return null }
      return page.slice(s, e + b.length)
    })
    if (quotes.some(q => q === null)) return sec
    return { ...sec, quotes }
  })
  console.log('==', key)
  for (const sec of lesson.sections) for (const q of sec.quotes) console.log('   ', JSON.stringify(q))
}
if (bad) { console.log('BAD', bad); process.exit(1) }
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
console.log('wrote', PART)
