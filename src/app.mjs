import {detect,redact} from './core.mjs';
import {$,esc,mount,notice,action,readText,download,empty} from '../shared/ui.mjs';
mount({name:'ShareSafe Studio',slug:'sharesafe-studio',kicker:'PRIVATE BY DESIGN / 分享前复核',title:'分享信息，留下隐私。',description:'在本地扫描文本，逐项决定替换内容。同一敏感值使用一致代号，保留上下文的可读性。原文不自动保存。',body:`
<div class="toolbar"><button id="demo">载入虚构示例</button><button id="clear" class="danger">清空当前会话</button><span class="muted">支持邮箱、中国大陆手机号、身份证格式、IPv4、部分密钥格式和自定义词</span></div>
<div class="grid"><section class="panel"><div class="panelhead"><div><h2>原始文本</h2><p>粘贴内容，或导入 TXT / Markdown</p></div><span class="tag">SOURCE</span></div><label for="file">导入文本（上限 5 MB）</label><input id="file" type="file" accept=".txt,.md,.csv,.log"><label for="source">需要处理的内容</label><textarea id="source" rows="14" placeholder="输入需要分享的文本…"></textarea><label for="custom">自定义敏感词（每行一个，精确匹配）</label><textarea id="custom" rows="3" placeholder="姓名、公司名、项目代号"></textarea><div class="toolbar"><button id="scan" class="primary">扫描敏感片段</button><span id="count" class="muted">等待扫描</span></div></section>
<section class="panel"><div class="panelhead"><div><h2>脱敏预览</h2><p>仅替换被选中的片段</p></div><span class="tag">PREVIEW</span></div><label for="mode">替换方式</label><select id="mode"><option value="token">一致代号 [EMAIL_1]</option><option value="mask">统一占位 [REDACTED]</option></select><label>输出内容</label><div id="preview" class="output">扫描后在这里预览脱敏结果。</div><div class="toolbar"><button id="export" class="primary" disabled>导出脱敏文本</button><button id="audit" disabled>导出处理摘要</button></div><p class="hint">摘要仅包含数量与类型，不包含原文或映射。自动规则可能漏检姓名、地址、陌生密钥格式；导出前请通读结果。</p></section>
<section class="panel wide"><div class="panelhead"><div><h2>逐项复核</h2><p>取消勾选表示保留原文。修改输入后，旧扫描结果会失效。</p></div><div class="toolbar"><button id="all">全部选择</button><button id="none">全部取消</button></div></div><div id="hits">${empty('尚未扫描')}</div></section></div>`});
let hits=[],selected=new Set(),result=null;
function invalidate(){hits=[];selected.clear();result=null;$('hits').innerHTML=empty('输入已变化，请重新扫描');$('preview').textContent='等待重新扫描';$('count').textContent='等待扫描';$('export').disabled=$('audit').disabled=true;}
function preview(){result=redact($('source').value,hits.filter(h=>selected.has(h.id)),$('mode').value);$('preview').textContent=result.text;$('export').disabled=$('audit').disabled=false;$('count').textContent=`${hits.length} 个片段 / ${selected.size} 个已选`;}
function render(){
  $('hits').innerHTML=hits.length?hits.map(h=>`<div class="checkrow"><input type="checkbox" id="${h.id}" ${selected.has(h.id)?'checked':''}><label for="${h.id}"><span class="badge">${h.type}</span> ${esc(h.value)} <span class="muted"> · 第 ${$('source').value.slice(0,h.start).split('\n').length} 行</span></label></div>`).join(''):empty('没有命中当前规则。仍需人工检查姓名、地址和其他敏感信息。');
  for(const h of hits) $(h.id).onchange=()=>{$(h.id).checked?selected.add(h.id):selected.delete(h.id);preview();};preview();
}
['source','custom'].forEach(id=>$(id).oninput=invalidate);
$('mode').onchange=()=>{if(result)preview();};
$('file').onchange=action(async()=>{$('source').value=await readText($('file').files[0]);invalidate();notice('已在本地读取文件');});
$('scan').onclick=action(()=>{if(!$('source').value.trim())throw Error('请先输入文本');hits=detect($('source').value,$('custom').value.split('\n'));selected=new Set(hits.map(h=>h.id));render();notice(`扫描完成，找到 ${hits.length} 个候选片段。请复核后导出。`);});
$('all').onclick=()=>{if(result){selected=new Set(hits.map(h=>h.id));render();}};
$('none').onclick=()=>{if(result){selected.clear();render();}};
$('export').onclick=()=>{if(result)download('redacted.txt',result.text,'text/plain;charset=utf-8');};
$('audit').onclick=()=>{if(result)download('redaction-summary.json',JSON.stringify(result.audit,null,2));};
$('clear').onclick=()=>{$('source').value=$('custom').value=$('file').value='';invalidate();notice('当前会话已清空；已下载文件不受影响');};
$('demo').onclick=()=>{$('source').value='【虚构测试记录，请勿联系】\n项目：星河测试计划\n联系人：测试员甲\n邮箱：demo@example.com\n联系电话：13800138000\n内部地址：192.168.10.24\n备用邮箱：demo@example.com\n示例密钥：sk-EXAMPLE000000000000000000\n请将报告发给测试员甲，保留实验参数 0.85 和样本量 120。';$('custom').value='测试员甲\n星河测试计划';invalidate();$('scan').click();};
