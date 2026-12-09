(()=>{
 const locales=window.DAILYLINE_LOCALES;
 const picker=document.getElementById('language');
 const list=document.getElementById('language-options');
 const name=document.getElementById('language-name');
 function resolve(value){
  if(locales[value])return value;
  const lower=(value||'').toLowerCase();
  if(lower.startsWith('zh'))return /hant|tw|hk|mo/.test(lower)?'zh-Hant':'zh-Hans';
  if(lower.startsWith('pt-br'))return 'pt-BR';
  return locales[lower.split('-')[0]]?lower.split('-')[0]:'en';
 }
 let stored;try{stored=localStorage.getItem('dailyline-site-language')}catch{}
 const requested=new URLSearchParams(location.search).get('lang');
 let language=resolve(requested||stored||navigator.language);
 function render(){
  const d=locales[language];
  document.documentElement.lang=language==='pt'?'pt-PT':language;
  name.textContent=d.ui[0];picker.setAttribute('aria-label',d.ui[10]+': '+d.ui[0]);list.setAttribute('aria-label',d.ui[10]);
  list.querySelectorAll('[role=option]').forEach(option=>option.setAttribute('aria-selected',String(option.dataset.locale===language)));
  document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=d.ui[Number(el.dataset.ui)]);
  const home=d.hero;const headline=document.getElementById('headline');
  headline.replaceChildren(document.createTextNode(home[0]),document.createElement('br'));
  const emphasis=document.createElement('em');emphasis.textContent=home[1];headline.append(emphasis);
  document.getElementById('intro').textContent=d.short;
  document.querySelectorAll('[data-screen]').forEach(el=>{
   const scene=el.dataset.screen;
   el.src=`assets/current-${language}-${scene}.png`;
   el.alt=`Daily Line Diary · ${d.scenes[scene][3]}`;
  });
  document.querySelectorAll('[data-scene]').forEach(el=>{
   const key=el.dataset.scene;const scene=d.scenes[key];
   el.querySelector('.number').textContent=scene[3];
   el.querySelector('h3').textContent=scene[0]+' '+scene[1];
   el.querySelector('p').textContent=scene[2];
   const note=el.querySelector('.scene-note');note.textContent=d.notes[key]||'';note.hidden=!note.textContent;
  });
  const details=document.getElementById('product-details');details.replaceChildren();
  d.paragraphs.slice(1,-1).forEach(text=>{
   const section=document.createElement('div');section.className='detail-block';
   const lines=text.split('\n');
   if(lines.length>1){const title=document.createElement('h3');title.textContent=lines.shift();section.append(title)}
   const body=document.createElement('p');body.textContent=lines.join('\n');section.append(body);details.append(section);
  });
  document.getElementById('closing-line').textContent=d.paragraphs.at(-1);
  document.title=`DailyLine Soft | Daily Line Diary — ${d.ui[9]}`;
  document.querySelector('meta[name="description"]').content=d.short;
 }
 function choose(tag){
  language=resolve(tag);try{localStorage.setItem('dailyline-site-language',language)}catch{}
  const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);render();close(true);
 }
 function close(restoreFocus=false){list.hidden=true;picker.setAttribute('aria-expanded','false');if(restoreFocus)picker.focus()}
 function open(edge){list.hidden=false;picker.setAttribute('aria-expanded','true');const options=Array.from(list.children);const target=edge==='first'?options[0]:edge==='last'?options.at(-1):options.find(o=>o.dataset.locale===language);target.focus()}
 for(const [tag,d] of Object.entries(locales)){
  const option=document.createElement('button');option.type='button';option.setAttribute('role','option');option.tabIndex=-1;option.dataset.locale=tag;
  const label=document.createElement('span');label.textContent=d.ui[0];const check=document.createElement('span');check.className='language-check';check.setAttribute('aria-hidden','true');check.textContent='✓';option.append(label,check);
  option.addEventListener('click',()=>choose(tag));list.append(option);
 }
 picker.addEventListener('click',()=>list.hidden?open():close());
 picker.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();open(event.key==='ArrowUp'?'last':undefined)}});
 list.addEventListener('keydown',event=>{
  const options=Array.from(list.children);const index=options.indexOf(document.activeElement);
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;options[next].focus()}
  else if(event.key==='Escape'){event.preventDefault();close(true)}
  else if(event.key==='Tab')close();
  else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey){const match=options.find((o,i)=>i>index&&o.textContent.toLowerCase().startsWith(event.key.toLowerCase()))||options.find(o=>o.textContent.toLowerCase().startsWith(event.key.toLowerCase()));if(match){event.preventDefault();match.focus()}}
 });
 document.addEventListener('click',event=>{if(!picker.parentElement.contains(event.target))close()});
 document.addEventListener('focusin',event=>{if(!picker.parentElement.contains(event.target))close()});
 render();
})();
