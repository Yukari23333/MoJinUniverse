import fs from 'node:fs';
import {terminalWidths} from '../src/origin-widths.mjs';

const card=JSON.parse(fs.readFileSync('cards/0.34.0/MoJinUniverse-0.34.0-inline.json'));
const terminal=card.data.extensions.tavern_helper.scripts.find(s=>s.name==='MJU · 观测终端');
terminal.content=terminalWidths(terminal.content);
new Function(terminal.content);
card.data.name+=' · 状态栏测试';
const dir='local-output/message-fix/';
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+'MoJinUniverse-0340-status.json',JSON.stringify(card)+'\n');
fs.writeFileSync(dir+'mock-host.html','<!doctype html><meta charset="utf-8"><body></body>');
