(()=>{
 const locales=window.DAILYLINE_LOCALES;
 const picker=document.getElementById('language');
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
  picker.value=language;picker.setAttribute('aria-label',d.ui[10]);
  document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=d.ui[Number(el.dataset.ui)]);
  const home=d.scenes['01-home'];const headline=document.getElementById('headline');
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
 picker.addEventListener('change',()=>{
  language=resolve(picker.value);try{localStorage.setItem('dailyline-site-language',language)}catch{}
  const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);render();
 });render();
})();
