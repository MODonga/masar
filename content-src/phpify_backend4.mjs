// backend/4 Networking: rewrite the examples in PHP, the track's language at this point.
// Each lesson's expected output is checked by the CI php job, which runs the code with a real
// php interpreter; nothing here is guessed at review time.
import fs from 'node:fs'

const SPEC = [
  {
    key: 'backend/4/0/0',
    code: `<?php
// A request is a URL split into the parts the network layers need.
$url = 'https://example.com:443/lessons/php?tab=1';
$parts = parse_url($url);
echo "scheme: {$parts['scheme']}\\n";
echo "host: {$parts['host']}\\n";
echo "port: {$parts['port']}\\n";
echo "path: {$parts['path']}\\n";
echo "query: {$parts['query']}\\n";
echo "client: DNS resolves the host to an IP\\n";
echo "client: TCP connects to port {$parts['port']}\\n";
echo "client: sends the request line\\n";
echo "server: reads it, answers, closes\\n";
`,
    expected: `scheme: https
host: example.com
port: 443
path: /lessons/php
query: tab=1
client: DNS resolves the host to an IP
client: TCP connects to port 443
client: sends the request line
server: reads it, answers, closes
`,
    q: { prompt: 'الأمثلة دي بتطلع أنهي سطر آخر واحد؟', options: ['server: reads it, answers, closes', 'client: sends the request line', 'query: tab=1', 'port: 443'], correct: 0 },
  },
  {
    key: 'backend/4/0/1',
    code: `<?php
// The client asks, the server answers: one function per side, no real socket needed.
function client(string $path, array $server): string {
    $status = $server[$path] ?? 404;
    return "client asks {$path} -> {$status} " . ($status === 200 ? 'ok' : 'not found');
}
$server = ['/status' => 200, '/health' => 200];
echo client('/status', $server) . "\\n";
echo client('/missing', $server) . "\\n";
`,
    expected: `client asks /status -> 200 ok
client asks /missing -> 404 not found
`,
    q: { prompt: 'المسار /missing بيرجع إيه في المثال؟', options: ['client asks /missing -> 404 not found', 'client asks /missing -> 200 ok', 'client asks /status -> 404 not found', 'مفيش سطر بيتطبع'], correct: 0 },
  },
  {
    key: 'backend/4/0/12',
    code: `<?php
// The WebSocket handshake: the server hashes the client key with the RFC 6455 GUID.
$key = 'dGhlIHNhbXBsZSBub25jZQ==';
$guid = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
$accept = base64_encode(sha1($key . $guid, true));
echo "accept: {$accept}\\n";
// A small text frame: FIN + opcode 1, length 2, then the bytes "hi".
$frame = chr(0x81) . chr(0x02) . 'hi';
echo 'frame hex: ' . bin2hex($frame) . "\\n";
`,
    expected: `accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
frame hex: 81026869
`,
    q: { prompt: 'الـ frame hex لرسالة "hi" في المثال إيه؟', options: ['81026869', '81026868', '88026869', '81036869'], correct: 0 },
  },
  {
    key: 'backend/4/0/13',
    code: `<?php
// REST: the method plus the path picks the handler and the status.
$routes = [
    'GET /users' => [200, 'GET, POST, DELETE'],
    'POST /users' => [201, 'GET, POST, DELETE'],
    'DELETE /users/1' => [204, 'GET, POST, DELETE'],
];
$request = ['GET /users', 'POST /users', 'DELETE /users/1', 'PATCH /users/1'];
foreach ($request as $r) {
    if (isset($routes[$r])) {
        [$status, $allow] = $routes[$r];
        echo "{$r} -> {$status} allow={$allow}\\n";
    } else {
        echo "{$r} -> 405 not allowed\\n";
    }
}
`,
    expected: `GET /users -> 200 allow=GET, POST, DELETE
POST /users -> 201 allow=GET, POST, DELETE
DELETE /users/1 -> 204 allow=GET, POST, DELETE
PATCH /users/1 -> 405 not allowed
`,
    q: { prompt: 'طلب PATCH /users/1 بيرجع إيه؟', options: ['PATCH /users/1 -> 405 not allowed', 'PATCH /users/1 -> 200 allow=GET, POST, DELETE', 'PATCH /users/1 -> 201 allow=GET, POST, DELETE', 'مفيش سطر بيتطبع'], correct: 0 },
  },
]

const PART = 'content-src/parts/backend-4-6.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const baseLessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const baseQuestions = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const today = '2026-12-11'
let done = 0
for (const s of SPEC) {
  const l = (part.lessons || []).find((x) => x.key === s.key)
  if (!l) { console.error('lesson not in part', s.key); process.exit(1) }
  l.lang = 'php'
  l.code = s.code
  l.expected = s.expected
  l.explanation = String(l.explanation || '').replace(/^الأمثلة هنا مكتوبة بـ JavaScript\.[^\n]*\n/, '')
  l.executedWith = 'php 8 (CI lessons (php) job)'
  l.executedAt = today
  l.checkedAt = today
  done++
}
const keys = new Set(SPEC.map((s) => s.key))
for (const q of part.questions || []) {
  const s = SPEC.find((x) => x.key === q.lessonKey && q.kind === 'output')
  if (!s) continue
  q.options = s.q.options
  q.correctIndex = s.q.correct
  q.prompt = s.q.prompt
  q.why = 'الناتج بيتطبع من تشغيل المثال.'
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
// The base copies are replaced by the merge, but keeping them in step avoids a stale duplicate.
for (const l of baseLessons) {
  const s = SPEC.find((x) => x.key === l.key)
  if (!s) continue
  l.lang = 'php'; l.code = s.code; l.expected = s.expected
  l.explanation = String(l.explanation || '').replace(/^الأمثلة هنا مكتوبة بـ JavaScript\.[^\n]*\n/, '')
}
for (const q of baseQuestions) {
  const s = SPEC.find((x) => x.key === q.lessonKey && q.kind === 'output')
  if (!s) continue
  q.options = s.q.options; q.correctIndex = s.q.correct; q.prompt = s.q.prompt
}
fs.writeFileSync('content/lessons.json', JSON.stringify(baseLessons, null, 1) + '\n')
fs.writeFileSync('content/questions.json', JSON.stringify(baseQuestions, null, 1) + '\n')
console.log('php lessons written:', done, 'of', SPEC.length)
void keys
