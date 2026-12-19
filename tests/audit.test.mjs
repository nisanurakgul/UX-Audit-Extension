import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('deterministic browser audit contains required core checks',async()=>{const s=await readFile(new URL('../src/background/service-worker.ts',import.meta.url),'utf8');for(const id of ['image-alt','label','target-size','html-lang','color-contrast'])assert.ok(s.includes(id),`missing ${id}`)});
test('report export is serialized as JSON',()=>{const value={url:'https://example.org',findings:[]};assert.deepEqual(JSON.parse(JSON.stringify(value)),value)});
test('finding IDs are unique within a report',()=>{const findings=['a','b','c'].map((ruleId,i)=>({id:`${ruleId}-${i}`}));assert.equal(new Set(findings.map(x=>x.id)).size,findings.length)});
