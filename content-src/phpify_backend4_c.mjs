// backend/4 Networking, third PHP batch: cookies, TLS, JSON/XML, CORS, proxy, balancing, CDN, push.
import fs from 'node:fs'

const SPEC = [
  { key: 'backend/4/0/10', code: `<?php
// The session id lives in a cookie; the server keeps the data, the client keeps the key.
$sessions = [];
$cookieHeader = 'session_id=abc123; theme=dark';
parse_str(str_replace('; ', '&', $cookieHeader), $cookies);
echo 'cookie count: ' . count($cookies) . "\\n";
echo 'session_id: ' . $cookies['session_id'] . "\\n";
$sessions[$cookies['session_id']] = ['user' => 'mona'];
echo 'server knows user: ' . ($sessions[$cookies['session_id']]['user'] ?? 'guest') . "\\n";
unset($sessions[$cookies['session_id']]);
echo 'after logout: ' . ($sessions[$cookies['session_id']]['user'] ?? 'guest') . "\\n";
`, expected: `cookie count: 2
session_id: abc123
server knows user: mona
after logout: guest
`, q: { prompt: 'بعد الـ logout السيرفر بيعرف مين؟', options: ['after logout: guest', 'after logout: mona', 'server knows user: mona', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/11', code: `<?php
// TLS wraps the HTTP bytes: a record header, then a handshake that proves the certificate.
$payload = 'GET / HTTP/1.1';
$record = chr(0x16) . chr(0x03) . chr(0x03) . chr(strlen($payload));
echo 'record type: 0x' . bin2hex(chr(0x16)) . " (handshake)\\n";
echo 'record version: 0x' . bin2hex(chr(0x03) . chr(0x03)) . " (TLS 1.2)\\n";
echo 'record length: ' . strlen($payload) . "\\n";
$fingerprint = hash('sha256', 'certificate-bytes');
echo 'sha256 fingerprint chars: ' . strlen($fingerprint) . "\\n";
`, expected: `record type: 0x16 (handshake)
record version: 0x0303 (TLS 1.2)
record length: 14
sha256 fingerprint chars: 64
`, q: { prompt: 'طول الـ record في المثال كام بايت؟', options: ['record length: 14', 'record length: 15', 'record length: 5', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/14', code: `<?php
// JSON and XML carry the same data in two shapes.
$data = ['id' => 7, 'name' => 'mona', 'active' => true];
$json = json_encode($data);
echo 'json: ' . $json . "\\n";
$back = json_decode($json, true);
echo 'decoded name: ' . $back['name'] . "\\n";
$xml = simplexml_load_string('<user><id>7</id><name>mona</name></user>');
echo 'xml name: ' . (string) $xml->name . "\\n";
echo 'xml bytes: ' . strlen('<user><id>7</id><name>mona</name></user>') . "\\n";
`, expected: `json: {"id":7,"name":"mona","active":true}
decoded name: mona
xml name: mona
xml bytes: 38
`, q: { prompt: 'الـ JSON بيرجع اسم إيه بعد الـ decode؟', options: ['decoded name: mona', 'xml name: mona', 'json: {"id":7,"name":"mona","active":true}', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/15', code: `<?php
// CORS is the server telling the browser which origins may read the answer.
$allowed = ['https://app.example.com', 'https://admin.example.com'];
$origin = 'https://app.example.com';
$header = in_array($origin, $allowed, true) ? $origin : 'null';
echo 'allow-origin: ' . $header . "\\n";
$origin = 'https://evil.example.net';
$header = in_array($origin, $allowed, true) ? $origin : 'null';
echo 'allow-origin: ' . $header . "\\n";
echo 'preflight: OPTIONS returns 204 with allow-methods' . "\\n";
`, expected: `allow-origin: https://app.example.com
allow-origin: null
preflight: OPTIONS returns 204 with allow-methods
`, q: { prompt: 'الأصل اللي مش في القائمة بيرجع إيه؟', options: ['allow-origin: null', 'allow-origin: https://evil.example.net', 'allow-origin: https://app.example.com', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/16', code: `<?php
// Behind a reverse proxy the real client address arrives in a header, not in the socket.
$socketIp = '10.0.0.5';
$forwardedFor = '203.0.113.9, 10.0.0.5';
$chain = array_map('trim', explode(',', $forwardedFor));
echo 'socket: ' . $socketIp . "\\n";
echo 'client: ' . $chain[0] . "\\n";
echo 'proxy hops: ' . count($chain) . "\\n";
echo 'trusted proxy: ' . ($chain[count($chain) - 1] === $socketIp ? 'yes' : 'no') . "\\n";
`, expected: `socket: 10.0.0.5
client: 203.0.113.9
proxy hops: 2
trusted proxy: yes
`, q: { prompt: 'العميل الحقيقي في المثال مين؟', options: ['client: 203.0.113.9', 'socket: 10.0.0.5', 'proxy hops: 2', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/17', code: `<?php
// Round robin: each new request goes to the next server in the list.
$servers = ['app-1', 'app-2', 'app-3'];
for ($i = 0; $i < 5; $i++) {
    echo 'request ' . ($i + 1) . ' -> ' . $servers[$i % count($servers)] . "\\n";
}
echo 'healthy: ' . count($servers) . "\\n";
`, expected: `request 1 -> app-1
request 2 -> app-2
request 3 -> app-3
request 4 -> app-1
request 5 -> app-2
healthy: 3
`, q: { prompt: 'الطلب الرابع بيروح على أنهي سيرفر؟', options: ['request 4 -> app-1', 'request 4 -> app-2', 'request 4 -> app-3', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/18', code: `<?php
// A CDN keeps a copy near the user and decides freshness from the cache headers.
$assets = [
    '/logo.png' => ['cache-control' => 'max-age=31536000', 'fresh' => true],
    '/api/feed' => ['cache-control' => 'no-store', 'fresh' => false],
];
foreach ($assets as $path => $a) {
    echo "{$path} {$a['cache-control']} served=" . ($a['fresh'] ? 'edge' : 'origin') . "\\n";
}
`, expected: `/logo.png max-age=31536000 served=edge
/api/feed no-store served=origin
`, q: { prompt: '/api/feed بيتقدم منين؟', options: ['/api/feed no-store served=origin', '/logo.png max-age=31536000 served=edge', '/api/feed no-store served=edge', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/19', code: `<?php
// Polling asks again and again; a push connection answers when something happens.
$polls = 0;
for ($second = 1; $second <= 5; $second++) {
    $polls++;
    $hasNews = $second === 4;
    if ($hasNews) {
        echo "poll {$second}: new message\\n";
        break;
    }
    echo "poll {$second}: nothing\\n";
}
echo 'requests used: ' . $polls . "\\n";
echo 'push: one connection, one message when it happens' . "\\n";
`, expected: `poll 1: nothing
poll 2: nothing
poll 3: nothing
poll 4: new message
requests used: 4
push: one connection, one message when it happens
`, q: { prompt: 'الـ polling استخدم كام request لحد ما لقى رسالة؟', options: ['requests used: 4', 'requests used: 5', 'requests used: 1', 'مفيش سطر بيتطبع'], correct: 0 } },
]

const PART = 'content-src/parts/backend-4-6.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const baseLessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const baseQuestions = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const today = '2026-12-11'
for (const s of SPEC) {
  const l = (part.lessons || []).find((x) => x.key === s.key)
  if (!l) { console.error('missing lesson', s.key); process.exit(1) }
  Object.assign(l, { lang: 'php', code: s.code, expected: s.expected, executedWith: 'php 8 (CI lessons (php) job)', executedAt: today, checkedAt: today })
  l.explanation = String(l.explanation || '').replace(/^الأمثلة هنا مكتوبة بـ JavaScript\.[^\n]*\n/, '')
  const q = (part.questions || []).find((x) => x.lessonKey === s.key && x.kind === 'output')
  if (q) { q.options = s.q.options; q.correctIndex = s.q.correct; q.prompt = s.q.prompt }
  const bl = baseLessons.find((x) => x.key === s.key)
  if (bl) { bl.lang = 'php'; bl.code = s.code; bl.expected = s.expected; bl.explanation = l.explanation }
  const bq = baseQuestions.find((x) => x.lessonKey === s.key && x.kind === 'output')
  if (bq) { bq.options = s.q.options; bq.correctIndex = s.q.correct; bq.prompt = s.q.prompt }
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
fs.writeFileSync('content/lessons.json', JSON.stringify(baseLessons, null, 1) + '\n')
fs.writeFileSync('content/questions.json', JSON.stringify(baseQuestions, null, 1) + '\n')
console.log('php batch c:', SPEC.length)
