# Maakt en.html uit index.html met de woordenlijst en.txt (regel NL, regel EN, lege regel)
import re
s=open('index.html').read()
P=[b.split('\n') for b in open('en.txt').read().strip('\n').split('\n\n')]
bad=[p for p in P if len(p)!=2];assert not bad,bad
miss=[]
for i,(a,b) in sorted(enumerate(P),key=lambda x:-len(x[1][0])):
    if a not in s:miss.append(a);continue
    s=s.replace(a,f'\x00{i}\x00')
if miss:print('NIET GEVONDEN:',*miss,sep='\n  ')
s=re.sub('\x00(\\d+)\x00',lambda m:P[int(m[1])][1],s)
a=s.index('<script>/* taal');b=s.index('</script>',a)
s=s[:a]+"<script>try{const l=localStorage.getItem('bidon.lang');if(self===top&&l&&l.includes('nl'))location.replace('./'+location.hash)}catch{}"+s[b:]
s=s.replace('hreflang="en" href="en.html"','hreflang="nl" href="./"').replace('/*L*/0','/*L*/1').replace('<html lang="nl">','<html lang="en">')
NL='<button class="flag" data-lang="nl" aria-label="Schakel naar Nederlands" title="Nederlands"><svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#fff" d="M0 0h36v36H0z"/><path fill="#AE1C28" d="M0 0h36v12H0z"/><path fill="#21468B" d="M0 24h36v12H0z"/></svg></button>'
s=re.sub(r'<button class="flag" data-lang="en".*?</button>',NL,s)
open('en.html','w').write(s);print(len(s))
import subprocess
j=s[s.rindex('<script>')+8:s.rindex('</script>')];open('/tmp/en.js','w').write(j);print(subprocess.run(['node','--check','/tmp/en.js'],capture_output=True,text=True).stderr[:600] or 'en ok')
