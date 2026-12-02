import test from 'node:test';import assert from 'node:assert/strict';
import {detect,redact} from '../src/core.mjs';
test('PII: repeated email uses stable token; audit has no originals',()=>{const s='a@example.com and a@example.com';const r=redact(s,detect(s));assert.equal(r.text,'[EMAIL_1] and [EMAIL_1]');assert.equal(r.audit.uniqueValues,1);assert.ok(!JSON.stringify(r.audit).includes('example'));});
test('PII: valid IPv4 bounds, phone and example secret',()=>{assert.deepEqual(detect('999.2.3.4 192.168.1.1 13800138000 sk-EXAMPLE00000000000000').map(h=>h.type),['IP','PHONE','SECRET']);});
test('PII: custom overlapping phrase takes priority without double substitution',()=>{const s='Person a@example.com';const h=detect(s,['Person a@example.com','a@example.com']);assert.equal(h.length,1);assert.equal(redact(s,h).text,'[CUSTOM_1]');});
test('PII: emoji offsets preserve untouched text and literal metacharacters',()=>{const s='😀 user@example.com a+b';assert.equal(redact(s,detect(s,['a+b'])).text,'😀 [EMAIL_1] [CUSTOM_1]');});
test('PII: unchecked hits preserve original; mask does not reveal length',()=>{const s='x@example.com 13800138000';const h=detect(s);assert.equal(redact(s,[h[1]],'mask').text,'x@example.com [REDACTED]');});
test('PII: stale and overlapping results rejected',()=>{const h=detect('x@example.com');assert.throws(()=>redact('y@example.com',h));assert.throws(()=>redact('x@example.com',[...h,...h]));});
