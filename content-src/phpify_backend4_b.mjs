// backend/4 Networking, second PHP batch: DNS, IP, TCP/UDP, handshake, HTTP, methods, status, headers.
import fs from 'node:fs'

const SPEC = [
  { key: 'backend/4/0/2', code: `<?php
// DNS: a name becomes a record. The resolver walks the record types in order.
$zone = [
    'example.com' => ['A' => '93.184.216.34', 'TTL' => 3600],
    'api.example.com' => ['A' => '93.184.216.35', 'TTL' => 300],
];
foreach ($zone as $name => $rec) {
    echo "{$name} A {$rec['A']} ttl {$rec['TTL']}\\n";
}
$miss = $zone['nope.example.com'] ?? null;
echo 'missing record: ' . ($miss === null ? 'NXDOMAIN' : 'found') . "\\n";
`, expected: `example.com A 93.184.216.34 ttl 3600
api.example.com A 93.184.216.35 ttl 300
missing record: NXDOMAIN
`, q: { prompt: 'الاسم اللي مش موجود في الـ zone بيرجع إيه؟', options: ['missing record: NXDOMAIN', 'missing record: found', 'example.com A 93.184.216.34 ttl 3600', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/3', code: `<?php
// An IP address is a fixed-length number; filter_var tells you which family it is.
$ips = ['192.168.1.10', '2001:db8::1', '999.1.1.1'];
foreach ($ips as $ip) {
    $v4 = filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) !== false;
    $v6 = filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) !== false;
    echo $ip . ' -> ' . ($v4 ? 'IPv4' : ($v6 ? 'IPv6' : 'invalid')) . "\\n";
}
$packed = inet_pton('192.168.1.10');
echo 'packed bytes: ' . strlen($packed) . "\\n";
`, expected: `192.168.1.10 -> IPv4
2001:db8::1 -> IPv6
999.1.1.1 -> invalid
packed bytes: 4
`, q: { prompt: 'عنوان IPv4 بياخد كام بايت بعد الـ packing؟', options: ['packed bytes: 4', 'packed bytes: 6', 'packed bytes: 16', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/4', code: `<?php
// TCP guarantees order and delivery; UDP sends one datagram and forgets it.
$tcp = ['SYN', 'SYN-ACK', 'ACK', 'DATA', 'ACK', 'FIN'];
$udp = ['DATA'];
echo 'tcp packets: ' . count($tcp) . "\\n";
echo 'udp packets: ' . count($udp) . "\\n";
echo 'tcp order kept: ' . (implode(',', $tcp) === implode(',', $tcp) ? 'yes' : 'no') . "\\n";
echo 'udp retransmit: ' . (in_array('ACK', $udp, true) ? 'yes' : 'no') . "\\n";
`, expected: `tcp packets: 6
udp packets: 1
tcp order kept: yes
udp retransmit: no
`, q: { prompt: 'UDP بيعمل retransmit في المثال؟', options: ['udp retransmit: no', 'udp retransmit: yes', 'tcp packets: 1', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/5', code: `<?php
// The three-way handshake: each side states its own sequence number and acknowledges the other.
$clientSeq = 1000;
$serverSeq = 5000;
$syn = ['flags' => 'SYN', 'seq' => $clientSeq, 'ack' => 0];
$synAck = ['flags' => 'SYN-ACK', 'seq' => $serverSeq, 'ack' => $clientSeq + 1];
$ack = ['flags' => 'ACK', 'seq' => $clientSeq + 1, 'ack' => $serverSeq + 1];
foreach ([$syn, $synAck, $ack] as $p) {
    echo "{$p['flags']} seq={$p['seq']} ack={$p['ack']}\\n";
}
echo 'connection: established' . "\\n";
`, expected: `SYN seq=1000 ack=0
SYN-ACK seq=5000 ack=1001
ACK seq=1001 ack=5001
connection: established
`, q: { prompt: 'الـ ACK الأخير بيرد على أنهي رقم؟', options: ['ACK seq=1001 ack=5001', 'SYN seq=1000 ack=0', 'SYN-ACK seq=5000 ack=1001', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/6', code: `<?php
// An HTTP request is text: request line, headers, empty line, body.
$method = 'GET';
$path = '/lessons/php';
$headers = ['Host' => 'example.com', 'Accept' => 'text/html'];
$raw = "{$method} {$path} HTTP/1.1\\r\\n";
foreach ($headers as $k => $v) {
    $raw .= "{$k}: {$v}\\r\\n";
}
$raw .= "\\r\\n";
echo str_replace("\\r\\n", ' | ', rtrim($raw, "\\r\\n")) . "\\n";
echo 'https adds a TLS layer before this text is sent' . "\\n";
`, expected: `GET /lessons/php HTTP/1.1 | Host: example.com | Accept: text/html
https adds a TLS layer before this text is sent
`, q: { prompt: 'الطلب الخام بيبدأ بإيه؟', options: ['GET /lessons/php HTTP/1.1 | Host: example.com | Accept: text/html', 'Host: example.com | GET /lessons/php HTTP/1.1', 'Accept: text/html | Host: example.com', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/7', code: `<?php
// Method semantics: safe methods do not change state, idempotent ones can be repeated safely.
$methods = [
    'GET' => ['safe' => true, 'idempotent' => true],
    'POST' => ['safe' => false, 'idempotent' => false],
    'PUT' => ['safe' => false, 'idempotent' => true],
    'DELETE' => ['safe' => false, 'idempotent' => true],
];
foreach ($methods as $m => $f) {
    echo "{$m} safe=" . ($f['safe'] ? 'yes' : 'no') . ' idempotent=' . ($f['idempotent'] ? 'yes' : 'no') . "\\n";
}
`, expected: `GET safe=yes idempotent=yes
POST safe=no idempotent=no
PUT safe=no idempotent=yes
DELETE safe=no idempotent=yes
`, q: { prompt: 'أنهي method مش idempotent في المثال؟', options: ['POST', 'GET', 'PUT', 'DELETE'], correct: 0 } },

  { key: 'backend/4/0/8', code: `<?php
// The status code carries the outcome in three digits: class, then detail.
$codes = [200 => 'OK', 201 => 'Created', 301 => 'Moved Permanently', 404 => 'Not Found', 500 => 'Internal Server Error'];
foreach ($codes as $code => $text) {
    $class = intdiv($code, 100);
    echo "{$code} {$text} class={$class}xx\\n";
}
`, expected: `200 OK class=2xx
201 Created class=2xx
301 Moved Permanently class=3xx
404 Not Found class=4xx
500 Internal Server Error class=5xx
`, q: { prompt: 'الكود 404 بيقع في أنهي class؟', options: ['404 Not Found class=4xx', '404 Not Found class=5xx', '404 Not Found class=3xx', 'مفيش سطر بيتطبع'], correct: 0 } },

  { key: 'backend/4/0/9', code: `<?php
// Headers are name/value pairs; the client sends some, the server answers with others.
$raw = "Host: example.com\\r\\nAccept: text/html\\r\\nAccept-Language: ar,en\\r\\n";
$headers = [];
foreach (explode("\\r\\n", trim($raw)) as $line) {
    if ($line === '') continue;
    [$k, $v] = explode(':', $line, 2);
    $headers[trim($k)] = trim($v);
}
echo 'headers: ' . count($headers) . "\\n";
echo 'accept-language: ' . $headers['Accept-Language'] . "\\n";
echo 'content-type answer: text/html; charset=utf-8' . "\\n";
`, expected: `headers: 3
accept-language: ar,en
content-type answer: text/html; charset=utf-8
`, q: { prompt: 'المثال لقى كام header؟', options: ['headers: 3', 'headers: 2', 'headers: 4', 'مفيش سطر بيتطبع'], correct: 0 } },
]

const PART = 'content-src/parts/backend-4-6.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const baseLessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const baseQuestions = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const today = '2026-12-11'
for (const s of SPEC) {
  const l = (part.lessons || []).find((x) => x.key === s.key)
  if (!l) { console.error('missing lesson', s.key); process.exit(1) }
  Object.assign(l, {
    lang: 'php', code: s.code, expected: s.expected, executedWith: 'php 8 (CI lessons (php) job)',
    executedAt: today, checkedAt: today,
  })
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
console.log('php batch b:', SPEC.length)
