# Setup for a content agent (5 minutes)

You write exactly one file: `parts/<your-name>.json`. You never touch platform code.

## 1. Install the two runtimes the verify script needs
```bash
mkdir -p ~/masar-verify && cd ~/masar-verify
npm init -y >/dev/null
npm i php-wasm@0.2.0 @electric-sql/pglite@0.6.1
```
- `php-wasm` runs PHP 8.4.1 in WebAssembly (no PHP needed on the machine).
- `@electric-sql/pglite` runs a real PostgreSQL 19 in WebAssembly (no database server needed).

## 2. Put the verify script next to it
Copy `verify_part.mjs` into `~/masar-verify/`.

## 3. Write your part file
Start from `parts-example.json`, keep the same shape, save as `~/masar-verify/parts/your-name.json`.

## 4. Run
```bash
cd ~/masar-verify
node verify_part.mjs parts/your-name.json            # checks everything, fails loudly
node verify_part.mjs parts/your-name.json --write    # fills empty "expected" with the real output
```
`--write` runs every example for real and writes the output into your part file. Never type an output by hand.
The script also checks every question: 4 unique options, one correct answer, and for `kind: "output"` the correct option must equal the lesson's recorded output exactly.

## 5. Send the file back
Attach `parts/your-name.json` to your report. Counts only, no adjectives:
sources fetched, topics added, lessons executed, questions checked, and what is still empty.
