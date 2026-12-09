(()=>{
 const documents=window.DAILYLINE_LEGAL_DOCUMENTS;
 const article=document.getElementById('legal-document');
 window.DailyLineLanguage.subscribe(language=>{
  const content=documents[language];
  const fragment=document.createDocumentFragment();let list;
  for(const raw of content.split(/\r?\n/)){
   const text=raw.trim();if(!text||text==='---'){list=undefined;continue}
   if(/^[-*] /.test(text)){
    if(!list){list=document.createElement('ul');fragment.append(list)}
    const li=document.createElement('li');li.textContent=text.slice(2).trim();list.append(li);continue;
   }
   list=undefined;
   const heading=text.match(/^(#{1,3}) (.*)$/);
   const node=document.createElement(heading?'h'+heading[1].length:'p');
   node.textContent=heading?heading[2].trim():text;fragment.append(node);
  }
  article.replaceChildren(fragment);
  document.title=`${article.querySelector('h1').textContent} | DailyLine Soft`;
 });
})();
