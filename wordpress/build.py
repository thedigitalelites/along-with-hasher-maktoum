import re, json, sys, pathlib
R = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(exist_ok=True)
PAGES = {'index':('Home','home'),'packages':('Packages','packages'),'book':('Book Now','book'),
 'contact':('Contact','contact'),'privacy-policy':('Privacy Policy','privacy-policy'),
 'sheikh-zayed-grand-mosque':('Sheikh Zayed Grand Mosque','sheikh-zayed-grand-mosque'),
 'qasr-al-watan':('Qasr Al Watan','qasr-al-watan'),'founders-memorial':("The Founder's Memorial",'founders-memorial')}
MEDIA_RE = re.compile(r'(?:\./)?((?:[A-Za-z0-9_-]|%20)+\.(?:jpg|jpeg|webp|png|mp4))')
media=set()
def fix_media(s):
    def rep(m):
        name = m.group(1).replace('%20',' ')
        if (R/name).exists(): media.add(name); return '{{MEDIA:%s}}'%name
        return m.group(0)
    return MEDIA_RE.sub(rep, s)
def fix_links(s):
    def rep(m):
        page, rest = m.group(2), m.group(3) or ''
        slug = PAGES[page][1]
        url = '{{SITE}}/' if page=='index' else '{{SITE}}/%s/'%slug
        return m.group(1)+url+rest
    return re.sub(r'(href=")(%s)\.html([?#][^"]*)?'%'|'.join(map(re.escape,PAGES)), lambda m: rep(m)+'', s)
def asset(n): return (R/'assets'/n).read_text()
css = asset('site.v5.css')
sitejs = fix_media(asset('site.v5.js'))
out={}
for p,(title,slug) in PAGES.items():
    h=(R/f'{p}.html').read_text()
    head=h.split('<body',1)[0]
    theme_js=re.search(r'<script>(.*?)</script>',head,re.S).group(1)
    desc=re.search(r'<meta name="description" content="([^"]*)"',head)
    body_tag=re.search(r'<body([^>]*)>',h).group(1)
    attrs=dict(re.findall(r'([\w-]+)="([^"]*)"',body_tag))
    body=h.split('<body',1)[1].split('>',1)[1].rsplit('</body>',1)[0]
    body=re.sub(r'<script src="\./assets/[^"]+"></script>','',body)
    local=re.findall(r'<script src="\./assets/([^"]+)"></script>',h)
    body=fix_links(fix_media(body))
    js=''.join('<script>\n%s\n</script>\n'%(sitejs if n=='site.v5.js' else fix_media(asset(n))) for n in local)
    battrs=';'.join("document.body.setAttribute(%s,%s)"%(json.dumps(k),json.dumps(v)) for k,v in attrs.items())
    html=f'''<!-- wp:html -->
<script>{theme_js}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Antonio:wght@500;600;700&family=Sora:wght@100;300;400;500;700&family=Yellowtail&family=Tajawal:wght@300;400;500;700;800&display=swap" rel="stylesheet">
<style>
{css}
{{{{CHROME_CSS}}}}
</style>
<script>{battrs}</script>
{body.strip()}
{js}<!-- /wp:html -->'''
    # scripts must stay in order: put CDN libs before local
    html=html.replace(js,'')
    cdn=re.findall(r'<script src="https://[^"]+"></script>',html)
    for c in cdn: html=html.replace(c,'')
    html=html.replace('<!-- /wp:html -->',''.join(c+'\n' for c in cdn)+js+'<!-- /wp:html -->')
    (OUT/f'{slug}.html').write_text(html)
    out[slug]={'title':title,'file':f'{slug}.html','desc':desc.group(1) if desc else ''}
(OUT/'pages.json').write_text(json.dumps(out,indent=1))
(OUT/'media.json').write_text(json.dumps(sorted(media)))
print(sorted(media)); print({k:len((OUT/v['file']).read_text()) for k,v in out.items()})
