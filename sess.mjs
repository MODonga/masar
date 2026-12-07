import { PhpNode } from 'php-wasm/PhpNode'
const php = new PhpNode()
let out = ''
php.addEventListener('output', e => { out += (e.detail ?? []).join('') })
const code = `<?php
declare(strict_types=1);
echo 'handler=', ini_get('session.save_handler'), "\\n";
$ok = @session_start();
var_dump($ok);
$_SESSION['user'] = 'm';
echo session_id() !== '' ? 'has id' : 'no id', "\\n";
echo session_status() === PHP_SESSION_ACTIVE ? 'active' : 'inactive', "\\n";
`
const exit = await php.run(code)
console.log('exit', exit); console.log(JSON.stringify(out))
