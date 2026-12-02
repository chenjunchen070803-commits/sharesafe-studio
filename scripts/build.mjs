import {mkdir,cp,writeFile} from 'node:fs/promises';
await mkdir('dist/sharesafe-studio',{recursive:true});
await cp('src','dist/sharesafe-studio',{recursive:true});
await cp('shared','dist/shared',{recursive:true});
await cp('template.html','dist/sharesafe-studio/index.html');
await cp('favicon.svg','dist/favicon.svg');
await cp('README.md','dist/README.md');
await writeFile('dist/index.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./sharesafe-studio/index.html"><title>sharesafe-studio</title><a href="./sharesafe-studio/index.html">Open sharesafe-studio</a></html>');
console.log('Built sharesafe-studio');
