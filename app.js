
const storageKey='smartramadan_chats_v1';
const convList=document.getElementById('conversations');
const messagesEl=document.getElementById('messages');
const inputEl=document.getElementById('input');
let data=JSON.parse(localStorage.getItem(storageKey)||'null')||{conversations:[],active:null};
function save(){localStorage.setItem(storageKey,JSON.stringify(data));document.getElementById('status').textContent='Saved'}
function formatTime(d){const hh=d.getHours().toString().padStart(2,'0');const mm=d.getMinutes().toString().padStart(2,'0');return hh+':'+mm}
function renderConversations(){convList.innerHTML='';data.conversations.forEach((c,idx)=>{const el=document.createElement('div');el.className='conv-item'+(data.active===idx?' active':'');el.tabIndex=0;el.innerHTML=`<div><div class="conv-title">${c.title||'Conversation '+(idx+1)}</div><div class="conv-sub">${c.messages.length} messages • ${c.last?c.last:''}</div></div>`;el.addEventListener('click',()=>{data.active=idx;render();save()});convList.appendChild(el)});if(data.conversations.length===0){createConversation()} }
function createConversation(){const conv={title:'New Chat',messages:[],last:''};data.conversations.unshift(conv);data.active=0;save();render();}
function clearConversations(){data={conversations:[],active:null};localStorage.removeItem(storageKey);renderConversations();messagesEl.innerHTML='';document.getElementById('status').textContent='Cleared'}
function render(){renderConversations();messagesEl.innerHTML='';const active=data.conversations[data.active];if(!active)return;active.messages.forEach(msg=>{appendMessageToDOM(msg,false)});messagesEl.scrollTop=messagesEl.scrollHeight}
function appendMessageToDOM(msg,saveAfter=true){const row=document.createElement('div');row.className='row '+(msg.role==='user'?'user':'bot');const bubble=document.createElement('div');bubble.className='bubble '+(msg.role==='user'?'user':'bot');bubble.innerHTML=`<div>${escapeHtml(msg.text)}</div><div class="meta-line"><div>${msg.role==='user'?'You':'Assistant'}</div><div>${msg.time||''}</div></div>`;row.appendChild(bubble);messagesEl.appendChild(row);messagesEl.scrollTop=messagesEl.scrollHeight;if(saveAfter){data.conversations[data.active].messages.push(msg);data.conversations[data.active].last=msg.time;save()}}
function escapeHtml(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function botThinking(){const row=document.createElement('div');row.className='row';row.id='typingRow';const bubble=document.createElement('div');bubble.className='bubble bot';bubble.innerHTML=`<div class="typing"><span></span><span></span><span></span></div><div class="meta-line"><div>Assistant</div><div>${formatTime(new Date())}</div></div>`;row.appendChild(bubble);messagesEl.appendChild(row);messagesEl.scrollTop=messagesEl.scrollHeight}
function removeThinking(){const r=document.getElementById('typingRow');if(r)r.remove()}
function generateBotReply(text){const t=text.toLowerCase();if(t.includes('time'))return 'Local time is '+formatTime(new Date());if(t.includes('iftar'))return 'Iftar is at Maghrib. For exact time tell me your city or say "city: Karachi"';if(t.includes('prayer')||t.includes('sehri')||t.includes('fajr'))return 'Tell me your city and I will provide prayer times for today.';if(t.includes('ramadan'))return 'Ramadan Mubarak! Try asking for tips, recipes, or prayer times.';return "I heard: '"+text+"' — I can help with prayer times, iftar, or simple tips."
}
function sendMessage(){const text=inputEl.value.trim();if(!text)return;const msg={role:'user',text:text,time:formatTime(new Date())};appendMessageToDOM(msg);inputEl.value='';inputEl.style.height='auto';botThinking();setTimeout(()=>{removeThinking();const reply=generateBotReply(text);const botMsg={role:'assistant',text:reply,time:formatTime(new Date())};appendMessageToDOM(botMsg);data.conversations[data.active].last=botMsg.time;save()},800+Math.random()*900)}
inputEl.addEventListener('input',(e)=>{inputEl.style.height='auto';inputEl.style.height=Math.min(160,inputEl.scrollHeight)+'px'});
inputEl.addEventListener('keydown',(e)=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage()}});
document.getElementById('sendBtn').addEventListener('click',sendMessage);
document.getElementById('newConv').addEventListener('click',createConversation);
document.getElementById('clearBtn').addEventListener('click',clearConversations);
document.getElementById('exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,0,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='chats.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)});
document.getElementById('saveBtn').addEventListener('click',()=>{save();alert('Conversation saved locally')});
Array.from(document.getElementById('quickReplies').querySelectorAll('button')).forEach(b=>{b.addEventListener('click',()=>{inputEl.value=b.textContent;inputEl.focus()})});
render();
