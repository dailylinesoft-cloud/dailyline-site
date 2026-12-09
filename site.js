(()=>{
 const locales=window.DAILYLINE_LOCALES;
 function render(language){
  const d=locales[language];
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
 window.DailyLineLanguage.subscribe(render);
})();
