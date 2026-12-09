# -*- coding: utf-8 -*-
"""Copy app legal documents verbatim: python3 scripts/sync-app-legal.py APP_REPO."""
import hashlib
import html
import json
from pathlib import Path
import sys

root=Path(__file__).resolve().parent.parent
app=Path(sys.argv[1]).resolve()
suffixes={'ko':'','en':'_en','fr':'_fr','de':'_de','es':'_es','it':'_it','ja':'_ja','pt':'_pt','pt-BR':'_pt_BR','vi':'_vi','zh-Hans':'_zh_Hans','zh-Hant':'_zh_Hant'}
manifest={'source':'Daily Line Diary bundled Markdown documents','documents':{}}

def fallback(markdown):
    parts=[];in_list=False
    for line in markdown.splitlines():
        text=line.strip()
        if not text or text=='---':
            if in_list:parts.append('</ul>');in_list=False
            continue
        if text.startswith(('- ','* ')):
            if not in_list:parts.append('<ul>');in_list=True
            parts.append('<li>'+html.escape(text[2:].strip())+'</li>');continue
        if in_list:parts.append('</ul>');in_list=False
        level=len(text)-len(text.lstrip('#'))
        if 1<=level<=3 and text[level:level+1]==' ':tag='h'+str(level);text=text[level:].strip()
        else:tag='p'
        parts.append('<'+tag+'>'+html.escape(text)+'</'+tag+'>')
    if in_list:parts.append('</ul>')
    return '\n'.join(parts)

for page,base in [('privacy','PRIVACY_POLICY'),('terms','TERMS_OF_USE')]:
    docs={}
    for locale,suffix in suffixes.items():
        filename=base+suffix+'.md';raw=(app/filename).read_bytes();text=raw.decode('utf-8')
        assert text.startswith('# ') and len(text)>1000,filename
        docs[locale]=text
        manifest['documents'][filename]={'locale':locale,'page':page,'sha256':hashlib.sha256(raw).hexdigest()}
    (root/(page+'-documents.js')).write_text('window.DAILYLINE_LEGAL_DOCUMENTS = '+json.dumps(docs,ensure_ascii=False)+';\n',encoding='utf-8')
    title=docs['en'].splitlines()[0][2:]
    other='terms' if page=='privacy' else 'privacy';otherkey='6' if page=='privacy' else '5'
    pagehtml='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f6f3ed"><title>'''+html.escape(title)+''' | DailyLine Soft</title><link rel="icon" type="image/svg+xml" href="assets/favicon-rounded-20261209.svg"><link rel="stylesheet" href="style.css?v=20261210-legal"></head>
<body class="legal-page"><header><a class="brand" href="index.html" data-language-link aria-label="DailyLine Soft">DailyLine <span>Soft</span></a><nav aria-label="DailyLine Soft"><a href="index.html#experience" data-language-link data-ui="1">The experience</a><a href="'''+other+'''.html" data-language-link data-ui="'''+otherkey+'''">'''+('Terms of use' if page=='privacy' else 'Privacy policy')+'''</a></nav><div class="language-picker"><button id="language" class="language-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="language-options"><span id="language-name">English</span><span class="language-chevron" aria-hidden="true"></span></button><div id="language-options" class="language-options" role="listbox" aria-label="Choose language" hidden></div></div></header>
<main class="legal-main"><article id="legal-document" class="legal-document">'''+fallback(docs['en'])+'''</article></main><footer><div><a class="brand" href="index.html" data-language-link>DailyLine <span>Soft</span></a><p data-ui="8">Small apps. Meaningful everyday moments.</p></div><div class="footer-links"><a href="privacy.html" data-language-link data-ui="5">Privacy policy</a><a href="terms.html" data-language-link data-ui="6">Terms of use</a><a href="mailto:contact@dailylinesoft.com" data-ui="7">Contact ↗</a><small>© 2026 DailyLine Soft</small></div></footer>
<script src="locales.js?v=20261210-legal"></script><script src="'''+page+'''-documents.js?v=20261210-legal"></script><script src="language.js?v=20261210-legal"></script><script src="legal.js?v=20261210-legal"></script></body></html>'''
    (root/(page+'.html')).write_text(pagehtml,encoding='utf-8')
(root/'legal-source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Synced 24 source-identical documents across 12 locale variants.')
