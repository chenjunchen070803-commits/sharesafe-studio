# ShareSafe Studio

**Review sensitive text locally before sharing it.**

本地文本脱敏编辑器，支持中英文常见敏感格式、自定义敏感词、逐项复核与一致代号替换。无需账号或外部模型。

## Use it

1. Paste text or import a UTF-8 TXT, Markdown, CSV or log file (up to 5 MB).
2. Add literal custom terms, one per line, for names, organizations and project codes.
3. Scan, review each detected span and uncheck any text you intend to preserve.
4. Choose consistent tokens (`[EMAIL_1]`) or a uniform `[REDACTED]` placeholder.
5. Read the full preview; export TXT and an optional aggregate audit JSON.
6. Clear the session when finished. Nothing is automatically stored by the app.

## Detection model

Built-in patterns detect email addresses, mainland China mobile numbers, Chinese ID-shaped strings, IPv4 addresses and selected common secret prefixes. ID detection checks structure only, not checksum or actual issuance. IPv4 octets are checked for values 0–255. This does not detect IPv6, every token format, all phone formats, personal names or postal addresses.

Custom terms use exact, case-sensitive literal matching. Custom candidates take precedence over built-in patterns. Within a priority, longer overlaps win. Overlapping spans are resolved before replacement. Stable tokens are scoped to one preview; repeated equal type/value pairs share the same token. Offsets use JavaScript UTF-16 positions, preserving emoji and surrounding text.

Audit output has `version,mode,replacements,uniqueValues,byType`. The type counts represent **unique sensitive values**, not occurrences. No original strings or reversible mappings are exported. Tokens can still reveal repetition and category; this is not a formal anonymization guarantee.

## Engine API

```js
import {detect,redact} from './core.mjs';
const input='Contact demo@example.com';
const result=redact(input,detect(input));
console.log(result.text); // Contact [EMAIL_1]
```

## Limits and development

Plain text only: no OCR, PDF/DOCX rewriting, image metadata removal, encrypted vault, batch file processing or NLP inference. Exporting CSV as plain text does not validate spreadsheet formula safety. Review before sharing. Browser extensions and downloaded files remain outside the app boundary. Requires Node 22+ for development: `npm test`, `npm run build`, `npm start`. MIT licensed.
