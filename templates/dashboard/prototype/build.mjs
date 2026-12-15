import fs from 'node:fs/promises';
import {renderNewsletter} from '../render-newsletter.mjs';
import {createDemo,newsletterData} from './model.mjs';
const here=new URL('./',import.meta.url);
const read=file=>fs.readFile(new URL(file,here),'utf8');
const [renderer,issues,buildings,deleteLog,model,client,styles,reference,design]=await Promise.all([
  read('../render-newsletter.mjs'),read('../issue-types.mjs'),read('../building-summary.mjs'),
  read('../newsletter-delete-log.mjs'),
  read('model.mjs'),read('client.js'),read('prototype.css'),read('../projectDashboard.html'),read('../newsletter-design.css'),
]);
// Bundle the SAME approved renderer for in-browser rerenders; never maintain a second newsletter layout.
const start=renderer.indexOf('const esc =');
const end=renderer.search(/\/\*\*\r?\n \* A browser-only selector/);
if(start<0||end<start)throw new Error('Renderer boundaries changed; review the prototype bundle.');
const constants=`const css=${JSON.stringify(reference.match(/<style>([\s\S]*?)<\/style>/)[1])};\nconst font=${JSON.stringify(reference.match(/<link[^>]+fonts.googleapis.com[^>]+>/)[0].replace('400;500;600&','400;500;600;700&'))};\nconst design=${JSON.stringify(design)};\n`;
const strip=code=>code.replace(/^export /gm,'');
const code=`(()=>{\n'use strict';\n${strip(issues)}\n${strip(buildings)}\n${strip(deleteLog)}\n${constants}\n${strip(renderer.slice(start,end))}\n${strip(model)}\n${client}\n})();`;
let html=renderNewsletter(newsletterData(createDemo()));
html=html.replace(/<script>[\s\S]*?<\/script>/,'').replace(/<title>.*?<\/title>/,'<title>Manager workspace · Interactive demo</title>');
html=html.replace('</head>',`<style>${styles}</style></head>`);
html=html.replace(/<body>[\s\S]*<\/body>/,`<body><div id="workspace"></div><noscript>This interactive demo needs JavaScript. No Outlook mailbox is connected.</noscript><script>${code.replace(/<\/script/gi,'<\\/script')}</script></body>`);
await fs.mkdir(new URL('dist/',here),{recursive:true});
await fs.writeFile(new URL('dist/index.html',here),html);
console.log('Built fictional interactive prototype: templates/dashboard/prototype/dist/index.html');
