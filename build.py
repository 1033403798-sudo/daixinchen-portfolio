
import json,re,os
O='/Users/daixinchen/WorkBuddy/2026-12-29-18-25-29/site-one'
A='/Users/daixinchen/WorkBuddy/2026-12-29-18-25-29/site-axon'
os.chdir(O)
w=open(A+'/works.src.html').read()
body=w[w.index('<!-- WORKS INDEX -->'):w.index('</main>')]
body=body.replace('<section class="sec" id="works">','<section class="sec intro" id="works" data-tint="#2B3FA8,#5B7CFF">',1)
CH=[
 ('WORK 01','ch1','INSPECTOR','01','作品 01 · 评测工具','AI 音频质量检测系统','26 项信号指标、5 个本地模型，每条结论都能追溯到数值和时间点','assets/shots/overview.jpg','object-position:0 0','#1E5BFF,#3FD3FF','inspector'),
 ('WORK 02','ch2','TINGTING','02','作品 02 · 评测工具','评测备注助手「听听」','两三个字的口语听感，写成可以直接提交的规范评语','assets/img/tingting-avatar.jpg','object-fit:contain;background:#2FA27A','#0F8F6A,#3FD3A0','tingting'),
 ('WORK 03','ch3','SOUNDS','03','作品 03 · AI 创作','三首 AI 音乐','可以直接试听，也接受我自己工具的检查','assets/img/cover-neon.jpg','object-position:50% 30%','#7A3DFF,#FF6FB5','music'),
 ('WORK 04','ch4','FRAMES','04','作品 04 · AI 创作','两部 AI 短片','Midjourney 定调，导演切镜 Skill 出分镜，逐镜生成','assets/img/shot-747-6.jpg','object-position:50% 40%','#C9772E,#E8C38A','film'),
]
for mark,cid,word,no,k,t,s,img,st,tint,sid in CH:
    cover=('<section class="chap" id="%s" data-tint="%s" data-no="%s" data-t="%s">\n'
      '  <div class="chap-in">\n'
      '    <div class="chap-word" aria-hidden="true">%s</div>\n'
      '    <div class="orb" aria-hidden="true"><img src="%s" alt="" style="%s"><img class="glass" src="assets/hero/glass.png" alt=""></div>\n'
      '    <div class="chap-tx"><div class="chap-no">%s</div><p class="chap-k">%s</p><h2 class="chap-t">%s</h2><p class="chap-s">%s</p></div>\n'
      '    <div class="chap-hint" aria-hidden="true">继续下滑</div>\n'
      '  </div>\n</section>\n\n') % (cid,tint,no,t,word,img,st,no,k,t,s)
    m='<!-- %s -->'%mark
    assert m in body
    body=body.replace(m,cover+m,1)
    body=body.replace('class="wcard rv" href="#%s"'%sid,'class="wcard rv" href="#%s"'%cid,1)
    body=body.replace('<section class="wk" id="%s">'%sid,'<section class="wk" id="%s" data-tint="%s" data-no="%s" data-t="%s">'%(sid,tint,no,t),1)
# FAQ section removed at the user's request
fa=body.index('<!-- FAQ -->');fb=body.index('<!-- FINAL CTA -->')
body=body[:fa]+body[fb:]
assert 'id="faq"' not in body
body=body.replace('<section class="final">','<section class="final" data-tint="#2B3FA8,#FF8A3D" data-no="05" data-t="谢谢">',1)
assert 'privacy.html' not in body and 'index.html' not in body, 'link'
t=open('one.src.html').read().replace('{{WORKS_BODY}}',body)
def svg(n):
    s=open('assets/icons/%s.svg'%n).read().strip()
    return s.replace('<svg ','<svg class="ico" aria-hidden="true" ',1)
t=re.sub(r'\{\{i:([a-z\-]+)\}\}',lambda m:svg(m.group(1)),t)
t=re.sub(r'\{\{raw:([a-z\-]+)\}\}',lambda m:svg(m.group(1)).replace("'","\\'"),t)
p=json.dumps(json.load(open('assets/peaks.json')),separators=(',',':'))
a=json.load(open('assets/analysis.json'))
dur={'still':225.2,'neon':212.2,'merlot':169.3}
for k in a:
    a[k].pop('sugg',None);a[k].pop('aspects',None);a[k]['dur_total']=dur[k]
t=t.replace('{{PEAKS}}',p).replace('{{ANALYSIS}}',json.dumps(a,ensure_ascii=False,separators=(',',':')))
assert '{{' not in t, re.findall(r'\{\{[^}]*\}\}',t)[:5]
open('index.html','w').write(t)
print('built',len(t))
