// House rule: this is a parody, so no real AI lab, model or chatbot gets named on the site.   node tools/names.mjs
// (Clod is on the list because, out loud, it sounds like somebody.)
import { readdirSync, readFileSync, statSync } from 'node:fs';
const BAD = /\b(clod|open ?ai|anthropic|claude|chat ?gpt|gpt-?\d\w*|googl\w*|gemini|deep ?mind|bard|meta ai|llama|grok|x ?ai|deep ?seek|mistral|nvidia|microsoft|copilot|siri|alexa|cortana|tesla|waymo|sora|perplexity|midjourney|stability ai|hugging ?face|cohere|qwen[\w.-]*|alibaba|moonshot|minimax|kimi|codex|cursor ai|databricks|musk|altman|amodei|zuckerberg|nadella|pichai|hassabis|jensen|huang)\b/i;
const POEMS = /\b(Fable|Opus|Sonnet|Haiku)\b/; // lower case these are just words
const files = []; const walk = p => { for (const f of readdirSync(p)) { const q = `${p}/${f}`; statSync(q).isDirectory() ? walk(q) : /\.(ts|css|html|txt|json|webmanifest|xml)$/.test(f) && files.push(q); } }; walk('src'); walk('public'); files.push('index.html');
let n = 0; for (const f of files) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { const m = l.match(BAD) ?? l.match(POEMS); if (m) { n++; console.log(`${f}:${i + 1}  ${m[0]}   ${l.trim().slice(0, 110)}`); } });
console.log(n ? `${n} real names found` : `no real names in ${files.length} files`); process.exit(n ? 1 : 0);
