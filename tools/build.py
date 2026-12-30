#!/usr/bin/env python3
"""Builds the bright & clean mysortify site: index.html + 5 service pages.
SEO tags (title, description, canonical, og, JSON-LD) are carried over from the
previous version of each page in git, so search listings stay the same."""
import re, json, subprocess, math, random, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def old(path):
    return subprocess.run(['git', 'show', 'c93435a:' + path], capture_output=True, text=True).stdout

def seo_head(src):
    keep = []
    for pat in [r'<title>.*?</title>', r'<meta name="description"[^>]*>', r'<link rel="canonical"[^>]*>',
                r'<meta property="og:[^>]*>', r'<meta name="twitter:[^>]*>', r'<script type="application/ld\+json">.*?</script>']:
        keep += re.findall(pat, src, re.S)
    # new picture = bump the number, or WhatsApp and LinkedIn keep showing the old one
    return '\n'.join(keep).replace('/og.png"', '/og.png?v=2"')

CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data: blob: https://*.razorpay.com; font-src 'self'; connect-src 'self' https://*.razorpay.com https://ahxhvjnllkckxvipyjgy.supabase.co; "
       "frame-src https://*.razorpay.com; form-action 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests")

I = {  # small stroke icons
 'check': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.6"/></svg>',
 'arrow': '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 'wa': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3a8.2 8.2 0 1 1 6.9 3.8zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
 'mail': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
 'menu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>',
 'up': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>',
 'info': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
 'cv': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg>',
 'table': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 10v10"/></svg>',
 'chart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/></svg>',
 'globe': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
 'user': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
 'tag': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
 'lock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 'refund': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/><path d="M12 8v4l3 2"/></svg>',
}
MARK = '<svg class="mk" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="24" fill="#0b132b"/><path d="M24 33h48M33 48h30M42 63h12" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>'

def threads(seed=4, w=1160, h=120, n=11):
    """messy curves on the left that settle into neat parallel lines on the right"""
    rnd = random.Random(seed); out = []
    cols = ['#d9d5cb'] * n; cols[2] = cols[7] = '#e5484d'; cols[4] = '#3d6df2'
    for i in range(n):
        y_end = h / 2 - (n - 1) * 3.2 + i * 6.4
        pts = [(0, rnd.uniform(10, h - 10))]
        for k in range(1, 5):
            pts.append((k * 110, rnd.uniform(8, h - 8)))
        d = f'M{pts[0][0]:.0f},{pts[0][1]:.1f}'
        for k in range(1, len(pts)):
            x0, y0 = pts[k - 1]; x1, y1 = pts[k]
            d += f' C{x0 + 55:.0f},{y0:.1f} {x1 - 55:.0f},{y1:.1f} {x1:.0f},{y1:.1f}'
        x0, y0 = pts[-1]
        d += f' C{x0 + 140:.0f},{y0:.1f} {x0 + 140:.0f},{y_end:.1f} {x0 + 280:.0f},{y_end:.1f} L{w},{y_end:.1f}'
        out.append(f'<path pathLength="1" d="{d}" stroke="{cols[i]}" opacity="{0.9 if cols[i] != "#d9d5cb" else 1}"/>')
    return f'<svg class="threads" viewBox="0 0 {w} {h}" preserveAspectRatio="none" aria-hidden="true">{"".join(out)}</svg>'

GL='#%&$@*/<>[]{}=+01'
INTRO_HTML='<div class="intro" aria-hidden="true"><div class="w hname">mysortify</div></div>'
NAV = [('/#services', 'Services & prices'), ('/#how', 'How it works'), ('/#faq', 'FAQ'), ('/#order', 'Order')]
def header():
    links = ''.join(f'<a href="{h}">{t}</a>' for h, t in NAV[:3])
    mlinks = ''.join(f'<a href="{h}">{t}<span aria-hidden="true">→</span></a>' for h, t in NAV) + '<a href="#" data-wa target="_blank" rel="noopener">WhatsApp us<span aria-hidden="true">→</span></a>'
    return f'''<header class="top" id="top"><div class="wrap nav">
  <a class="brand" href="/" aria-label="mysortify home">{MARK}mysortify</a>
  <nav class="links" aria-label="Main">{links}</nav>
  <div class="act"><a class="icon-btn wa-top" href="#" data-wa target="_blank" rel="noopener" aria-label="Chat on WhatsApp">{I['wa']}</a><a class="btn p sm" href="/#order">Get started</a><button class="icon-btn menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mnav">{I['menu']}</button></div>
</div><nav class="mnav" id="mnav" aria-label="Mobile">{mlinks}</nav></header>'''

LEGAL = {
 'Terms of service': ['Services: data work, websites, automation, CVs and LinkedIn profiles.', 'Prices shown are base prices. If your work needs more, we tell you before starting.', 'You pay the full price when you place your order. If your work needs more, we tell you before starting and you pay the difference only if you agree.', 'The number of revision rounds is shown for each service.', 'Websites: the domain name, hosting, business email, paid themes or plugins, stock photos and payment gateway fees are not included in our price. They are bought in your name and paid at actual cost, and prices vary by provider.', 'You confirm you have the right to share your files. Keep your own copy.', 'We work from the details you give us. We cannot promise jobs, interviews or sales.', 'Indian law applies.'],
 'Refunds & cancellation': ['Cancel before work starts: full refund.', 'Cancel after work starts: we refund your payment minus the share of work already done.', 'If the delivery does not match what we agreed and we cannot fix it, we refund what you paid.', 'Approved refunds are sent by UPI within 7 working days.'],
 'Privacy policy': ['We collect your name, number, message and file only to do your work and contact you.', 'Your file may be processed with AI tools. Our website host and messaging services process what you send.', 'We do not sell your details or share your work with other customers.', 'We delete your file within 7 days of delivery, or sooner if you ask.', 'Questions or deletion requests: use the Email link on this site.'],
}
def footer():
    legal = ''.join(f'<details id="{["terms","refunds","privacy"][i]}"><summary>{html.escape(k)}</summary><ul>' + ''.join(f'<li>{html.escape(x)}</li>' for x in v) + '</ul></details>' for i, (k, v) in enumerate(LEGAL.items()))
    return f'''<footer><div class="wrap">
  <div class="foot">
    <div><a class="brand" href="/">{MARK}mysortify</a><p>CV writing, data clean-up, Excel and Power BI dashboards, and website design for small businesses and job seekers in India.</p></div>
    <div><h4>Services</h4><a href="/cv-writing/">CV writing</a><a href="/linkedin-profile/">LinkedIn profile</a><a href="/excel-data-cleaning/">Data cleaning</a><a href="/excel-dashboard/">Excel dashboards</a><a href="/website-design/">Website design</a></div>
    <div><h4>Help</h4><a href="/#how">How it works</a><a href="/#services">Prices</a><a href="/#faq">FAQ</a><a href="/#pay" data-paylink>Pay a confirmed quote</a><a href="/account/">Your orders</a></div>
    <div><h4>Contact</h4><a href="#" data-wa target="_blank" rel="noopener">WhatsApp</a><a href="#" data-mail>Email</a><span class="fl">Replies the same day</span></div>
  </div>
  <div class="legal">{legal}</div>
  <div class="copy"><span>© <span data-year>2026</span> mysortify</span><span>Fixed prices · Files deleted within 7 days</span></div>
</div></footer>
<a class="fab" href="#" data-wa target="_blank" rel="noopener" aria-label="Chat on WhatsApp">{I['wa']}</a>'''

def page(head_seo, body, extra_head='', scripts='', home=False):
    BODYCLS=' class="home"' if home else ''
    return f'''<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#070708">
<link rel="icon" href="/favicon.png" sizes="192x192" type="image/png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=V">
<script>try{{if(!sessionStorage.getItem('ms-i')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.hash&&!/[?&](order|sent)=/.test(location.search))document.documentElement.classList.add('is-intro')}}catch(e){{}}</script>
{head_seo}
{extra_head}
<script>(function(){{var n=new Date(Date.now()+198e5),m=n.getUTCMonth(),d=n.getUTCDate();if(m==11&&d>=15)document.documentElement.classList.add('xmas')}})()</script>
</head>
<body{BODYCLS}>
{INTRO_HTML}
{header()}
<main>
{body}
</main>
{footer()}
<script src="/site.js?v=V" defer></script>
{scripts}
</body>
</html>
'''

# ---------------- services data (single source) ----------------
DESC = {
 'cv': "We rewrite your CV around the job you are applying for, not just tidy up the old one. You send your current CV or your details and a job link; we turn your duties into clear results, put your strongest skills and projects first, and use a plain one-column layout that job portals and applicant tracking systems read correctly. You get a PDF, a Word file if you ask, and one round of changes.",
 'li': "We write your headline, About section and experience so a recruiter understands in seconds what you do and what you want next. The wording uses the skills and job titles people actually search for, and matches your CV. We send you the text and short tips for your photo, banner and links, and you paste it in yourself, so we never need your LinkedIn password.",
 'cvli': "Your CV and LinkedIn profile written together, so both tell the same story with the same skills, titles and results. This is the best choice if you are actively applying, because recruiters often check both. It costs ₹99 less than ordering them separately and is usually ready in about two days, with one round of changes on each.",
 'reg': "Send clear photos or scans of your handwritten or printed register pages, such as sales, stock, patients or attendance, and we type them into a clean Excel sheet. Every column gets a proper format for dates, amounts and names, so you can sort, filter and total straight away. Your pages are used only for this job and deleted after delivery.",
 'clean': "We fix the things that make a sheet hard to trust: duplicate rows, dates written in different ways, extra spaces, mixed spellings of the same name, and blank cells. If you have several files, we merge them into one. Your original stays untouched and you receive a cleaned copy, with a short note of what was changed.",
 'track': "A ready-to-use Excel sheet for the numbers you track every day, such as sales, stock, payments or dues. It is set up with tidy columns, dropdowns and formulas, so entries stay consistent and totals work out themselves. Simple enough for anyone in your shop or office to fill in without training.",
 'month': "Send your sheet or exports each month and we return a short, clear summary: totals, changes from last month, top items and anything unusual worth a look. The first report is usually ready in a day. It is a monthly service that you can stop whenever you like.",
 'dash': "We turn your sales, stock or payment data into one Excel screen with the numbers that matter, such as monthly sales, top products, stock left or pending dues. Charts and totals run on formulas, so when you add new rows the dashboard updates by itself. We clean the data first so the totals can be trusted, and it works in normal Excel with nothing extra to install.",
 'pbi': "An interactive Power BI report with filters by month, product, branch or person, so you can explore your numbers instead of reading one fixed view. Good for owners and teams who want to share one report and look at the business from different angles. We connect it to your Excel or CSV data and show you how to refresh it.",
 'auto': "We connect the tools you already use, such as Google Forms, Sheets, Gmail and WhatsApp, so repetitive work happens on its own. For example, a booking form that adds a row to your sheet and sends a reminder the day before. You tell us the task you keep repeating, and we build and test a workflow that runs every day without you.",
 'one': "A single, well-designed page that tells visitors who you are, what you offer, your prices or timings, and how to reach you. It looks sharp on phones, tablets and desktops, loads fast, and includes a contact or enquiry button. Ideal for clinics, salons, shops, tutors and freelancers. One round of changes is included.",
 'web': "A complete website with several pages, such as Home, Services, About, Gallery and Contact, designed around your brand. It includes basic search setup so Google can understand your pages, a contact form, and two rounds of changes. We help you choose and connect your domain and hosting, which are bought separately at actual cost.",
}

CATS = [
 ('career', 'Career', 'CVs and LinkedIn profiles', 'cv', '#e5ebf2', '#3a506b', [
   ('cv', 'Resume / CV writing', 'ATS-friendly, matched to the job', 349, 1, '/cv-writing/'),
   ('li', 'LinkedIn profile', 'Headline, About and experience', 449, 2, '/linkedin-profile/'),
   ('cvli', 'CV + LinkedIn', 'Both together, saves ₹99', 699, 2, '/cv-writing/')]),
 ('data', 'Data clean-up', 'Messy sheets and registers', 'table', '#e8f6ef', '#1f9d63', [
   ('reg', 'Register to Excel', 'Handwritten pages to Excel', 299, 2, '/excel-data-cleaning/'),
   ('clean', 'Excel data cleaning', 'Duplicates, dates, blanks', 349, 1, '/excel-data-cleaning/'),
   ('track', 'Business tracker', 'Sales, stock, payments', 799, 2, '/excel-data-cleaning/'),
   ('month', 'Monthly summary', 'First report in a day', 599, 1, '/excel-dashboard/')]),
 ('dash', 'Dashboards', 'Your numbers on one screen', 'chart', '#edf2fe', '#3d6df2', [
   ('dash', 'Excel dashboard', 'Charts and KPIs that update', 799, 2, '/excel-dashboard/'),
   ('pbi', 'Power BI report', 'Filters and sharing', 1499, 2, '/excel-dashboard/')]),
 ('web', 'Websites & automation', 'Get found, stop repeating tasks', 'globe', '#fdf3e2', '#b9770e', [
   ('auto', 'Workflow automation', 'Sheets, forms, email', 1499, 3, '/website-design/'),
   ('one', 'One-page website', 'Phone, tablet and desktop', 2999, 3, '/website-design/'),
   ('web', 'Business website', 'Multi-page, 2 rounds of changes', 5999, 5, '/website-design/')]),
]
ALL = [i for c in CATS for i in c[6]]
inr = lambda n: '₹' + f'{n:,}'.replace(',', '_').replace('_', ',') if n < 100000 else str(n)
def days(d): return f'{d} day' if d == 1 else f'{d} days'
def price(i): return inr(i[3]) + ('/mo' if i[0] == 'month' else '')

def services_html():
    cards = []
    for cid, name, sub, ic, bg, fg, items in CATS:
        rows = ''.join(f'<div class="item"><div><b>{n}</b><small>{d}</small></div><span class="dd">{days(dd)}</span><span class="pp">{price((k,n,d,p))}</span></div>' for k, n, d, p, dd, u in items)
        first = items[0]
        cards.append(f'''<article class="svc" id="s-{cid}"><div class="svc-top"><div class="svc-ic" >{I[ic]}</div><div><h3>{name}</h3><small>{sub}</small></div></div>
<div class="items">{rows}</div>
{'<p class="xn">Domain, hosting, business email and any paid themes, plugins or photos are extra, paid at actual cost. Prices vary by provider.</p>' if cid=='web' else ''}
<div class="svc-f"><a class="btn d sm" href="/?order={first[0]}#order">Order now</a><button type="button" class="btn s sm" data-det="{cid}">Details</button></div>
<template id="det-{cid}"><div class="dt-h"><div class="svc-ic" >{I[ic]}</div><div><b>{name}</b><span>{sub}</span></div></div>{''.join(f'<section class="dt-i"><div class="dt-t"><h3>{n}</h3><span>{price((k,n,d,p))} · {days(dd)}</span></div><p>{DESC[k]}</p><a class="btn d sm" href="/?order={k}#order">Order this</a></section>' for k, n, d, p, dd, u in items)}<a class="dt-full" href="{first[5]}">See the full {name.lower()} page →</a></template></article>''')
    return '\n'.join(cards)

STEPS = [('Choose and add your file', 'Pick a service and upload your file or a Drive link. Takes a minute.', 'about 1 minute'),
         ('See the full price', 'The price is shown before you pay. If your job needs more, we ask first.', 'before you pay'),
         ('Pay securely', 'UPI, cards or net banking. Full refund if you cancel before we start.', 'secure'),
         ('Get your work', 'Delivered on WhatsApp or email, with a round of changes included.', 'usually 1–2 days')]
def steps_html():
    return '<div class="steps">' + ''.join(f'<div class="step"><div class="n">{i+1}</div><h3>{t}</h3><p>{d}</p><span class="tm">{m}</span></div>' for i, (t, d, m) in enumerate(STEPS)) + '</div>'

def faq_html(qa):
    return '<div class="faq">' + ''.join(f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in qa) + '</div>'

def faq_from_ld(src):
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', src, re.S):
        try: j = json.loads(m)
        except Exception: continue
        if j.get('@type') == 'FAQPage':
            return [(e['name'], e['acceptedAnswer']['text']) for e in j['mainEntity']]
    return []

def band(title, sub, order='/#order'):
    return f'''<section class="sec tight"><div class="wrap"><div class="band">
<div><h2>{title}</h2><p>{sub}</p></div>
<div class="cta"><a class="btn p" href="{order}">Start an order {I['arrow']}</a><a class="btn s" href="#" data-wa target="_blank" rel="noopener">{I['wa']}WhatsApp us</a></div>

</div></div></section>'''

# ---------------- home ----------------
def build_home():
    src = old('index.html')
    faq = faq_from_ld(src)
    os_js = json.dumps([[k, n, p, dd] for k, n, d, p, dd, u in ALL], ensure_ascii=False)
    body = f'''
<section class="dhero" id="hero"><canvas class="xsnow" aria-hidden="true"></canvas><div class="wrap dh-in">
  <div class="hname" aria-hidden="true">mysortify<svg class="xhat" viewBox="0 0 120 92" aria-hidden="true"><defs><linearGradient id="xh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2394a"/><stop offset="1" stop-color="#8d1a2b"/></linearGradient><linearGradient id="xf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f4f8"/><stop offset="1" stop-color="#b9c7d8"/></linearGradient></defs><path d="M14 68C18 38 34 9 60 7c24-2 41 15 46 40-9-9-18-12-25-9 4 9 6 19 6 30z" fill="url(#xh)"/><path d="M60 7c24-2 41 15 46 40-9-9-18-12-25-9-3-9-10-17-21-31z" fill="#6f1221" opacity=".45"/><rect x="5" y="62" width="91" height="22" rx="11" fill="url(#xf)"/><circle cx="107" cy="53" r="11" fill="url(#xf)"/></svg></div>
  <nav class="kits" aria-label="Services">
    <a class="kt k1" href="#s-career"><svg viewBox="0 0 160 104" aria-hidden="true"><rect x="42" y="14" width="76" height="96" rx="5" fill="#dde3ea"/><rect x="51" y="24" width="34" height="6" rx="2" fill="#0b132b"/><rect x="51" y="34" width="22" height="3" rx="2" fill="#4a6382"/><rect x="51" y="45" width="58" height="3" rx="2" fill="#a9b8c9"/><rect x="51" y="52" width="50" height="3" rx="2" fill="#a9b8c9"/><rect x="51" y="68" width="58" height="3" rx="2" fill="#a9b8c9"/><rect x="51" y="75" width="44" height="3" rx="2" fill="#a9b8c9"/><rect x="51" y="91" width="58" height="3" rx="2" fill="#a9b8c9"/><rect x="51" y="61" width="18" height="3" rx="2" fill="#4a6382"/><rect x="51" y="84" width="18" height="3" rx="2" fill="#4a6382"/></svg><b>CVs &amp; LinkedIn</b><span>from ₹349</span></a>
    <a class="kt k2" href="#s-data"><svg viewBox="0 0 160 104" aria-hidden="true"><rect x="22" y="18" width="116" height="74" rx="6" fill="#1d2a42"/><path d="M22 24a6 6 0 0 1 6-6h104a6 6 0 0 1 6 6v10H22z" fill="#9fb7d4"/><rect x="30" y="42" width="30" height="4" rx="2" fill="#dde3ea"/><rect x="72" y="42" width="22" height="4" rx="2" fill="#4a6382"/><rect x="106" y="42" width="24" height="4" rx="2" fill="#4a6382"/><rect x="30" y="55" width="30" height="4" rx="2" fill="#dde3ea"/><rect x="72" y="55" width="22" height="4" rx="2" fill="#4a6382"/><rect x="106" y="55" width="24" height="4" rx="2" fill="#4a6382"/><rect x="30" y="68" width="30" height="4" rx="2" fill="#dde3ea"/><rect x="72" y="68" width="22" height="4" rx="2" fill="#4a6382"/><rect x="106" y="68" width="24" height="4" rx="2" fill="#4a6382"/><rect x="30" y="81" width="30" height="4" rx="2" fill="#dde3ea"/><rect x="72" y="81" width="22" height="4" rx="2" fill="#4a6382"/><rect x="106" y="81" width="24" height="4" rx="2" fill="#4a6382"/><path d="M22 50h116" stroke="#33455f"/><path d="M22 63h116" stroke="#33455f"/><path d="M22 76h116" stroke="#33455f"/></svg><b>Data clean-up</b><span>from ₹299</span></a>
    <a class="kt k3" href="#s-dash"><svg viewBox="0 0 160 104" aria-hidden="true"><rect x="24" y="70" width="12" height="22" rx="3" fill="#4a6382"/><rect x="43" y="58" width="12" height="34" rx="3" fill="#4a6382"/><rect x="62" y="64" width="12" height="28" rx="3" fill="#4a6382"/><rect x="81" y="46" width="12" height="46" rx="3" fill="#4a6382"/><rect x="100" y="38" width="12" height="54" rx="3" fill="#4a6382"/><rect x="119" y="22" width="12" height="70" rx="3" fill="#dde3ea"/><path d="M30 62L49 50L68 55L87 36L106 28L125 13" fill="none" stroke="#9fb7d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="125" cy="13" r="4" fill="#dde3ea"/></svg><b>Dashboards</b><span>from ₹799</span></a>
    <a class="kt k4" href="#s-web"><svg viewBox="0 0 160 104" aria-hidden="true"><rect x="20" y="16" width="120" height="86" rx="7" fill="#1d2a42"/><circle cx="29" cy="25" r="2.2" fill="#9fb7d4"/><circle cx="37" cy="25" r="2.2" fill="#9fb7d4"/><circle cx="45" cy="25" r="2.2" fill="#9fb7d4"/><rect x="56" y="22" width="74" height="6" rx="3" fill="#33455f"/><rect x="20" y="34" width="120" height="34" rx="0" fill="#4a6382"/><rect x="30" y="42" width="46" height="6" rx="2" fill="#dde3ea"/><rect x="30" y="53" width="26" height="8" rx="4" fill="#0b132b"/><rect x="30" y="75" width="30" height="18" rx="3" fill="#33455f"/><rect x="65" y="75" width="30" height="18" rx="3" fill="#33455f"/><rect x="100" y="75" width="30" height="18" rx="3" fill="#33455f"/></svg><b>Websites</b><span>from ₹2,999</span></a>
  </nav>
  <div class="dsub"><h1>The messy work, <em>sorted.</em></h1>
    <p>CVs, clean Excel data, dashboards and websites for job seekers and small businesses. You see the price before you pay, and most jobs are ready in one or two days.</p>
    <div class="dcta"><a class="dbtn w" href="#services">Start an order {I['arrow']}</a><a class="dbtn o" href="#work">See sample work</a></div></div>
  <div class="dcred"><span><b>mysortify</b>India</span><span>Replies the same day</span></div>
</div></section>

<section class="sec alt" id="services"><div class="wrap">
  <div class="head"><span class="kick">Services &amp; prices</span><h2>Pick what you need. <em>The price is right there.</em></h2><p class="lead">Starting prices for every job. Your final price depends on file size and how much work is needed, and you approve it before anything begins. Tap what you need, then press Order now.</p></div>
  <div class="svc-g">{services_html()}</div>
  <p class="note">One round of changes included (two for a business website). Not sure which one? <a href="#" data-wa target="_blank" rel="noopener" style="color:var(--red-d);font-weight:600">Ask on WhatsApp</a>.</p>
</div></section>

<section class="sec tight" id="work"><div class="wrap" data-carousel>
  <div class="cr-head"><div class="head"><span class="kick">Sample work</span><h2>See what you <em>get.</em></h2><p class="lead">Examples of each service. Swipe sideways to see them all, and tap a sample to order it.</p></div>
    <div class="cr-nav"><button type="button" data-prev aria-label="Previous sample"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" data-next aria-label="Next sample"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div></div>
  <div class="cr-wrap"><div class="cr-track peek" role="region" aria-label="Sample work, scrolls sideways" tabindex="0">
    <article class="wk"><div class="wk-m m-cv" aria-hidden="true"><div class="cvp"><b>Priya Sharma</b><span>Data Analyst · Bengaluru · priya@mail.com</span><div class="sx">Summary</div><i style="width:96%"></i><i style="width:78%"></i><div class="sx">Experience</div><div class="rw">Analyst, Retail Co.<em>2023–26</em></div><i style="width:92%"></i><i style="width:70%"></i><div class="rw">Intern, FinServe<em>2022</em></div><i style="width:84%"></i><div class="sx">Skills</div><div class="ch"><span>SQL</span><span>Power BI</span><span>Excel</span><span>Python</span></div></div><div class="ats">ATS score<b>92</b></div></div>
      <div class="wk-c"><span class="tg" style="color:var(--red-d)">CV writing</span><h3>A CV that gets read</h3><p>Built around your results and matched to the role you want, in a clean format job portals read correctly.</p><div class="wf"><span>from ₹349</span><a href="/?order=cv#order">Order this →</a></div></div></article>
    <article class="wk"><div class="wk-m m-li" aria-hidden="true"><div class="lip"><div class="bn"></div><div class="av">PS</div><div class="bd"><b>Priya Sharma</b><div class="hl">Data Analyst | SQL · Power BI · Excel | Turning messy data into clear decisions</div><div class="mt">Bengaluru · 500+ connections</div><span class="ow">● Open to work</span><i style="width:94%"></i><i style="width:76%"></i></div></div></div>
      <div class="wk-c"><span class="tg" style="color:var(--blue)">LinkedIn profile</span><h3>A profile recruiters understand</h3><p>A headline, About and experience that position you for the roles you want, using the words recruiters search for.</p><div class="wf"><span>from ₹449</span><a href="/?order=li#order">Order this →</a></div></div></article>
    <article class="wk"><div class="wk-m m-dash" aria-hidden="true"><div class="dbp"><div class="kp"><div><small>Sales</small><b>₹4.8L</b> <em>▲12%</em></div><div><small>Bills</small><b>1,284</b> <em>▲8%</em></div><div><small>Margin</small><b>32%</b></div></div>
      <svg viewBox="0 0 270 120"><g fill="#b9c9dd"><rect x="8" y="62" width="22" height="48" rx="4"/><rect x="40" y="48" width="22" height="62" rx="4"/><rect x="72" y="56" width="22" height="54" rx="4"/><rect x="104" y="36" width="22" height="74" rx="4"/><rect x="136" y="44" width="22" height="66" rx="4"/><rect x="168" y="26" width="22" height="84" rx="4"/><rect x="200" y="32" width="22" height="78" rx="4"/></g><rect x="232" y="12" width="22" height="98" rx="4" fill="#0b132b"/><path d="M19 70 L51 58 L83 62 L115 44 L147 50 L179 32 L211 36 L243 18" fill="none" stroke="#0b132b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><line x1="0" y1="110.5" x2="270" y2="110.5" stroke="#e4e1da"/></svg></div></div>
      <div class="wk-c"><span class="tg" style="color:var(--blue)">Excel dashboard</span><h3>Your numbers on one screen</h3><p>A clear view of sales, stock and dues, built on your own data and refreshed the moment new rows are added.</p><div class="wf"><span>from ₹799</span><a href="/?order=dash#order">Order this →</a></div></div></article>
    <article class="wk"><div class="wk-m m-cl" aria-hidden="true">
      <div class="tbm bad"><div class="th"><span>Before</span><span>4 problems</span></div><div class="r"><span class="x">ravi KUMAR</span><span class="x">12/3/24</span><span class="x">1.2k</span></div><div class="r"><span>Meena s</span><span class="x">3-4-2024</span><span class="x">—</span></div><div class="r dup"><span>ravi KUMAR</span><span>12/3/24</span><span>1.2k</span></div></div>
      <span class="dn">↓ sorted</span>
      <div class="tbm good"><div class="th"><span>After</span><span>clean</span></div><div class="r"><span>Ravi Kumar</span><span>12 Mar 2024</span><span>₹1,200</span></div><div class="r"><span>Meena S</span><span>03 Apr 2024</span><span>₹860</span></div></div></div>
      <div class="wk-c"><span class="tg" style="color:var(--green)">Data clean-up</span><h3>Messy sheets, sorted out</h3><p>Duplicates merged, names and dates standardised, figures checked, delivered as one sheet you can rely on.</p><div class="wf"><span>from ₹299</span><a href="/?order=clean#order">Order this →</a></div></div></article>
    <article class="wk"><div class="wk-m m-web" aria-hidden="true"><div class="brp"><div class="bar"><i></i><i></i><i></i><span>sharmadental.in</span></div><div class="nv">Sharma Dental <em>Services · Timings · Contact</em></div><div class="hr"><div><b>Gentle care for the whole family</b><p>Open all week · Koramangala</p><span class="bk">Book a visit</span></div><div class="ph"></div></div><div class="st3"><div></div><div></div><div></div></div></div></div>
      <div class="wk-c"><span class="tg" style="color:#b4c8e0">Website</span><h3>A site that brings customers</h3><p>A fast, professionally designed site that reflects your brand, works flawlessly on phones, tablets and desktops, and turns visitors into enquiries.</p><div class="wf"><span>from ₹2,999</span><a href="/?order=one#order">Order this →</a></div></div></article>
    <article class="wk"><div class="wk-m m-auto" aria-hidden="true">
      <div class="nd"><i style="background:#2f4560">F</i><div><b>New form entry</b><small>Customer books a slot</small></div><span class="ok">✓</span></div><div class="ln"></div>
      <div class="nd"><i style="background:#1f9d63">S</i><div><b>Added to your sheet</b><small>Row 214 · Bookings</small></div><span class="ok">✓</span></div><div class="ln"></div>
      <div class="nd"><i style="background:#25a366">W</i><div><b>Reminder sent</b><small>Day before, 9:00 am</small></div><span class="ok">✓</span></div>
      <span class="runs">Runs on its own, every day</span></div>
      <div class="wk-c"><span class="tg" style="color:#b4c8e0">Automation</span><h3>Stop repeating the same task</h3><p>Bookings, sheets, emails and reminders joined into one workflow that runs every day without you.</p><div class="wf"><span>from ₹1,499</span><a href="/?order=auto#order">Order this →</a></div></div></article>
  </div>
  </div><div class="cr-dots" role="tablist" aria-label="Choose a sample"></div>
  <p class="cr-note">Samples use made-up names and numbers.</p>
</div></section>

<section class="sec" id="how"><div class="wrap">
  <div class="head c"><span class="kick">How it works</span><h2>Four steps. <em>No surprises.</em></h2></div>
  {steps_html()}
</div></section>

<section class="sec alt tight"><div class="wrap"><div class="prom">
  <div class="pr"><div class="ic2">{I['user']}</div><h3>One person, start to finish</h3><p>The same person answers you from the first message to delivery.</p></div>
  <div class="pr"><div class="ic2">{I['tag']}</div><h3>Price first, always</h3><p>No hourly billing. If a job needs more, we ask before doing it.</p></div>
  <div class="pr"><div class="ic2">{I['lock']}</div><h3>Your files stay private</h3><p>Used only for your job and deleted within 7 days of delivery.</p></div>
  <div class="pr"><div class="ic2">{I['refund']}</div><h3>Full refund before we start</h3><p>Change your mind before work begins and get every rupee back.</p></div>
</div></div></section>

<section class="sec" id="order"><div class="wrap"><div class="order-g">
  <div class="order-side">
    <span class="kick">Order</span><h2>Start your order <em>here.</em></h2>
    <p class="lead">Choose a service, add your file and pay. Your order reaches us the moment you pay.</p>
    <ol><li><i>1</i><div><b>Choose and add your file</b><span>Excel, CSV, PDF, Word or photos, up to 7 MB.</span></div></li>
        <li><i>2</i><div><b>Pay securely</b><span>UPI, cards or net banking through Razorpay.</span></div></li>
        <li><i>3</i><div><b>Get your work</b><span>On WhatsApp or email, usually in 1–2 days.</span></div></li></ol>
    <div class="side-links"><button type="button" class="lnk" data-paynow>{I['tag']}Already have a confirmed quote? Pay it here</button><a class="lnk" href="#" data-wa target="_blank" rel="noopener">{I['wa']}Questions first? WhatsApp us</a><a class="lnk" href="#" data-mail>{I['mail']}Or send an email</a></div>
  </div>
  <div>
  <form class="form" id="qf" name="order" enctype="multipart/form-data" novalidate>
    <div class="fh"><i>1</i>Your services <small>picked above</small></div>
    <div class="svcgrid" id="svcgrid" role="group" aria-label="Services"></div>
    <div class="fh" id="fstep2"><i>2</i>Add your file <small>optional</small></div>
    <div class="dropw" id="dropw"><label class="drop" id="drop"><input type="file" id="ff" name="attachment"><span class="dic">{I['up']}</span><span id="ffl"><b>Tap to add your file</b><small>Up to 7 MB · Excel, CSV, PDF, Word or photos</small></span></label><button type="button" class="ffx" id="ffx" hidden aria-label="Remove attached file">✕ Remove</button></div>
    <input id="lk" name="file_link" class="fld" placeholder="Or paste a Google Drive link" aria-label="Google Drive or other file link" inputmode="url">
    <div class="fh"><i>3</i>Your details</div>
    <div class="row2"><div><input id="nm" name="name" class="fld" placeholder="Your name" autocomplete="name" aria-label="Your name" maxlength="80" required></div><div><div class="tel"><span aria-hidden="true">+91</span><input id="ph" name="mobile" type="tel" inputmode="tel" class="fld" placeholder="WhatsApp number" autocomplete="tel" aria-label="WhatsApp mobile number, 10 digits" maxlength="18" required></div></div></div>
    <input id="em" name="email" type="email" inputmode="email" class="fld" placeholder="Email address (optional)" autocomplete="email" aria-label="Email address, optional" maxlength="120" autocapitalize="off" spellcheck="false">
    <textarea id="nt" name="notes" class="fld" placeholder="Anything we should know? (optional)" aria-label="Notes"></textarea>
    <label class="agree"><input type="checkbox" id="fok" name="consent" required><span>I agree my file is used only to do this work. See the <button type="button" data-legal="privacy">privacy policy</button>.</span></label>
    <div class="total"><div><span>Total</span><b id="qTot">₹0</b><small id="qDays">Pick a service to see the price</small></div><button type="button" class="btn p" id="sendBtn">Review &amp; pay {I['arrow']}</button></div>
    <p class="st" id="st" aria-live="polite"></p>
  </form></div>
</div></div></section>

<section class="sec alt" id="faq"><div class="wrap">
  <div class="head c"><span class="kick">FAQ</span><h2>Good questions.</h2><p class="lead">Something else? Ask on WhatsApp and you will usually hear back the same day.</p></div>
  {faq_html(faq)}
</div></section>

{band('Have a messy file? <em style="color:#9fb7d4">Send it over.</em>', 'Fixed price shown first. Most jobs ready in 1–2 days.')}

<!-- service details -->
<div class="mb" id="detBd"></div>
<div class="md md-l" id="detM" role="dialog" aria-modal="true" aria-label="Service details"><button type="button" class="md-x dt-x" data-dx aria-label="Close">&times;</button><div class="md-b" id="detB"></div></div>
<!-- checkout -->
<div class="mb" id="ckBd"></div>
<div class="md" id="ck" role="dialog" aria-modal="true" aria-labelledby="ckT">
  <div class="md-h"><div><b id="ckT">Review &amp; pay</b><span>Your order reaches us the moment you pay.</span></div><button type="button" class="md-x" data-x aria-label="Close">&times;</button></div>
  <div class="md-b">
    <div class="md-items" id="ckItems"></div>
    <div class="md-tot"><span style="font-weight:600">Total</span><b id="ckTot"></b></div>
    <p class="md-note">If your file needs more work than usual, we message you before starting. You pay the difference only if you agree. Cancel before we start for a full refund.</p>
    <button type="button" class="btn p" id="ckPay"><span>Pay <span class="amt"></span> securely</span>{I['lock']}</button>
    <div class="methods"><span>UPI</span><span>Cards</span><span>Net banking</span><span>Wallets</span></div>
    <p class="st" id="ckSt" aria-live="polite"></p>
    <p class="safe">Secure checkout by Razorpay · we never see your card details or UPI PIN</p>
  </div>
</div>
<!-- pay a confirmed quote -->
<div class="mb" id="payBd"></div>
<div class="md" id="payM" role="dialog" aria-modal="true" aria-labelledby="payT">
  <div class="md-h"><div><b id="payT">Pay a confirmed quote</b><span>Already agreed a price with us? Pay it here.</span></div><button type="button" class="md-x" data-px aria-label="Close">&times;</button></div>
  <div class="md-b" id="payBody">
    <label><span style="margin-top:0">Your service</span><select id="paySvc" class="fld"></select></label>
    <label><span>Amount we confirmed (₹)</span><input id="payAmt" class="fld" inputmode="numeric" placeholder="e.g. 799"></label>
    <div class="row2"><div><label for="payNm"><span>Your name</span></label><input id="payNm" class="fld" autocomplete="name" maxlength="80"></div><div><label for="payPh"><span>WhatsApp number</span></label><div class="tel"><span aria-hidden="true">+91</span><input id="payPh" type="tel" inputmode="tel" class="fld" autocomplete="tel" maxlength="18"></div></div></div>
    <label for="payEm"><span>Email address (optional)</span></label><input id="payEm" type="email" inputmode="email" class="fld" autocomplete="email" maxlength="120" autocapitalize="off" spellcheck="false">
    <button type="button" class="btn p" id="payGo"><span>Pay securely</span>{I['lock']}</button>
    <div class="methods"><span>UPI</span><span>Cards</span><span>Net banking</span><span>Wallets</span></div>
    <p class="st" id="paySt" aria-live="polite"></p>
    <p class="safe">Pay only a price we have confirmed with you. Secure checkout by Razorpay.</p>
  </div>
</div>'''
    js = '''<script>
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var inr=function(n){return '₹'+Math.round(n).toLocaleString('en-IN')};
  var OS=__OS__, OBY={}; OS.forEach(function(o){OBY[o[0]]=o});
  var FN='https://ahxhvjnllkckxvipyjgy.supabase.co/functions/v1/';
  var LIVE=/(^|\\.)mysortify\\.com$/.test(location.hostname);
  var qf=$('#qf'),grid=$('#svcgrid'),picked=[];
  // services are picked by tapping rows in the price cards
  $$('.svc .item').forEach(function(it){var n=it.querySelector('b').textContent;var o=OS.filter(function(x){return x[1]===n})[0];if(!o)return;
    it.dataset.v=o[0];it.setAttribute('role','button');it.tabIndex=0;it.setAttribute('aria-pressed','false');
    it.addEventListener('click',function(){toggle(o[0])});it.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(o[0])}})});
  function toggle(k){var i=picked.indexOf(k);if(i<0)picked.push(k);else picked.splice(i,1);sync()}
  function order(){var items=picked.map(function(k){return OBY[k]});var total=items.reduce(function(a,o){return a+o[2]},0);var d=items.reduce(function(a,o){return Math.max(a,o[3])},0);return {items:items,total:total,days:d}}
  function svcName(){return order().items.map(function(o){return o[1]}).join(', ')}
  function sync(){$$('.svc .item[data-v]').forEach(function(b){b.setAttribute('aria-pressed',picked.indexOf(b.dataset.v)>=0?'true':'false')});
    grid.innerHTML='';
    if(!picked.length){var e=document.createElement('p');e.className='pk-none';e.innerHTML='No service picked yet. <a href="#services">Pick one in Services &amp; prices</a>';grid.appendChild(e)}
    picked.forEach(function(k){var o=OBY[k],r=document.createElement('div');r.className='pk';r.innerHTML='<b></b><span></span><button type="button">✕</button>';r.children[0].textContent=o[1];r.children[1].textContent=inr(o[2])+(k==='month'?'/mo':'');r.children[2].setAttribute('aria-label','Remove '+o[1]);r.children[2].addEventListener('click',function(){toggle(k)});grid.appendChild(r)});
    if(picked.length){var a=document.createElement('a');a.className='lnk pk-add';a.href='#services';a.textContent='+ Add or change services';grid.appendChild(a)}
    var o=order();$('#qTot').textContent=inr(o.total);$('#qDays').textContent=o.items.length?('Ready in about '+o.days+(o.days===1?' day':' days')):'Pick a service to see the price';if(o.items.length)$('#st').textContent=''}
  var qo=(location.search.match(/[?&]order=([a-z,]+)/)||[])[1];
  if(qo){qo.split(',').forEach(function(k){if(OBY[k]&&picked.indexOf(k)<0)picked.push(k)})}sync();
  // "Order now" buttons on this page: pick the service and jump to the form, no reload
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="/?order="]');if(!a)return;var k=(a.getAttribute('href').match(/order=([a-z,]+)/)||[])[1];if(!k)return;e.preventDefault();
    if(dm.classList.contains('open'))closeM(dm,db);
    var card=a.closest('.svc');if(!(card&&$$('.item[aria-pressed=true]',card).length))k.split(',').forEach(function(x){if(OBY[x]&&picked.indexOf(x)<0)picked.push(x)});sync();
    try{history.replaceState(null,'','/?order='+picked.join(',')+'#order')}catch(_){}
    $('#fstep2').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
  var ff=$('#ff'),drop=$('#drop');
  function showFile(){var f=ff.files[0],w=$('#dropw'),x=$('#ffx');w.classList.remove('has');x.hidden=true;
    if(!f){$('#ffl').innerHTML='<b>Tap to add your file</b><small>Up to 7 MB · Excel, CSV, PDF, Word or photos</small>';return}
    if(f.size>7*1024*1024){ff.value='';$('#ffl').innerHTML='<b>That file is over 7 MB</b><small>Please paste a Google Drive link instead</small>';return}
    var b=document.createElement('b');b.textContent=f.name;var s=document.createElement('small');s.textContent=(f.size<1048576?Math.max(1,Math.round(f.size/1024))+' KB':(f.size/1048576).toFixed(1)+' MB')+' · tap to change';$('#ffl').innerHTML='';$('#ffl').appendChild(b);$('#ffl').appendChild(s);w.classList.add('has');x.hidden=false}
  $('#ffx').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();ff.value='';showFile();ff.focus()});
  ff.addEventListener('change',showFile);
  ['dragenter','dragover'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.add('over')})});
  ['dragleave','drop'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.remove('over');if(e==='drop'&&ev.dataTransfer.files.length){try{ff.files=ev.dataTransfer.files;showFile()}catch(x){}}})});
  // ---- checks shared by the order form and the quote window (the server repeats them)
  var DOM={'gmial.com':'gmail.com','gmai.com':'gmail.com','gmal.com':'gmail.com','gamil.com':'gmail.com','gnail.com':'gmail.com','gmaill.com':'gmail.com','gmil.com':'gmail.com','gmail.co':'gmail.com','gmail.con':'gmail.com','gmail.cm':'gmail.com','gmail.om':'gmail.com','gmail.in':'gmail.com','yaho.com':'yahoo.com','yahooo.com':'yahoo.com','yahoo.con':'yahoo.com','hotmial.com':'hotmail.com','hotmai.com':'hotmail.com','hotmail.con':'hotmail.com','outlok.com':'outlook.com','outloo.com':'outlook.com','outlook.con':'outlook.com','iclod.com':'icloud.com','icloud.con':'icloud.com','rediffmail.con':'rediffmail.com'};
  function vName(v){v=v.trim();if(!v)return {e:'Please add your name.'};if(!/[a-z\\u00c0-\\uffff]{2}/i.test(v.replace(/[\\s.]/g,''))||/\\d{3}|@|https?:/i.test(v))return {e:'Please enter your real name, using letters.'};return {v:v.replace(/\\s+/g,' ')}}
  function vPhone(v){v=v.trim();if(!v)return {e:'Please add your mobile number.'};
    if(/[^\\d\\s+().-]/.test(v))return {e:'A mobile number has only digits.'};
    var d=v.replace(/\\D/g,'');if(/^\\+(?!91)/.test(v.replace(/[\\s(]/g,'')))return {e:'Please use an Indian mobile number (+91).'};
    if(d.length===12&&d.slice(0,2)==='91')d=d.slice(2);else if(d.length===11&&d[0]==='0')d=d.slice(1);
    if(d.length<10)return {e:'That is '+d.length+(d.length===1?' digit':' digits')+'. A mobile number has 10.'};
    if(d.length>10)return {e:'That is too long. A mobile number has 10 digits.'};
    if(!/^[6-9]/.test(d))return {e:'Indian mobile numbers start with 6, 7, 8 or 9.'};
    if(/(\\d)\\1{6}/.test(d)||d==='9876543210')return {e:'That does not look like a real number. Please check it.'};
    return {v:d,show:d.slice(0,5)+' '+d.slice(5)}}
  function vEmail(v,need){v=v.trim();if(!v)return need?{e:'Please add your email address.'}:{v:''};
    if(/\\s/.test(v))return {e:'An email address has no spaces.'};if(v.indexOf('@')<0)return {e:'An email address needs an @, like name@gmail.com.'};
    var p=v.split('@'),dm=(p[1]||'').toLowerCase();
    if(p.length!==2||v.length>120||!/^[a-z0-9_%+-]+(\\.[a-z0-9_%+-]+)*$/i.test(p[0])||p[0].length>64||!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\\.)+[a-z]{2,24}$/.test(dm))return {e:'Please check this email address. It should look like name@gmail.com.'};
    if(DOM[dm])return {e:'Did you mean ',fix:p[0]+'@'+DOM[dm]};return {v:p[0]+'@'+dm}}
  function vLink(v){v=v.trim();if(!v)return {v:''};if(!/^[a-z][a-z0-9+.-]*:/i.test(v))v='https://'+v;
    try{var u=new URL(v);if(!/^https?:$/.test(u.protocol)||!/^([a-z0-9-]+\\.)+[a-z]{2,}$/i.test(u.hostname))throw 0;return {v:u.href}}catch(x){return {e:'That link does not look right. Paste the full link, starting with https://'}}}
  // shows the message right under the box, in red, and clears it as soon as it is fixed
  // wait for the finger to lift, so a new message never moves the button being tapped
  var held=false;document.addEventListener('pointerdown',function(){held=true},true);['pointerup','pointercancel'].forEach(function(e){document.addEventListener(e,function(){held=false},true)});
  function field(id,fn){var i=$('#'+id),wrap=i.closest('.tel')||i,p=document.createElement('p');p.className='ferr';p.id=id+'E';p.setAttribute('role','alert');p.hidden=true;wrap.insertAdjacentElement('afterend',p);i.setAttribute('aria-describedby',p.id);
    function paint(r){i.classList.toggle('bad',!!r.e);wrap.classList.toggle('bad',!!r.e);i.setAttribute('aria-invalid',r.e?'true':'false');p.hidden=!r.e;p.textContent=r.e||'';
      if(r.fix){var b=document.createElement('button');b.type='button';b.textContent=r.fix;p.appendChild(b);p.appendChild(document.createTextNode('?'));b.addEventListener('click',function(){i.value=r.fix;run()})}}
    function run(){var r=fn(i.value);paint(r);if(!r.e&&r.show)i.value=r.show;else if(!r.e&&r.v)i.value=r.v;return r}
    i.addEventListener('blur',function(){if(!i.value.trim())return;if(held)document.addEventListener('pointerup',function(){setTimeout(run,0)},{once:true});else run()});
    i.addEventListener('input',function(){if(i.classList.contains('bad')&&!fn(i.value).e)paint({})});
    return {el:i,run:run}}
  function telKeys(i){i.addEventListener('input',function(){var a=i.value.replace(/[^\\d\\s+()-]/g,'');if(a!==i.value)i.value=a})}
  function all(fs){var out=[],bad=null;fs.forEach(function(f){var r=f.run();out.push(r.v);if(r.e&&!bad)bad=f});if(bad){bad.el.focus();return null}return out}
  var fN=field('nm',vName),fP=field('ph',vPhone),fE=field('em',function(v){return vEmail(v)}),fL=field('lk',vLink);telKeys(fP.el);var who=null;
  function check(){var st=$('#st');st.textContent='';
    if(!picked.length){st.textContent='Please pick at least one service in Services & prices.';$('#services').scrollIntoView({block:'start'});return false}
    var a=all([fL,fN,fP,fE]);if(!a){st.textContent='Please fix the boxes marked in red.';return false}
    if(!$('#fok').checked){st.textContent='Please tick the box to agree to how we use your file.';$('#fok').focus();return false}
    who={link:a[0],name:a[1],phone:a[2],email:a[3]};return true}

  // modals
  var last=null;
  function openM(m,b){last=document.activeElement;m.classList.add('open');b.classList.add('open');document.documentElement.style.overflow='hidden';setTimeout(function(){var x=m.querySelector('.md-x');x&&x.focus()},50)}
  function closeM(m,b){m.classList.remove('open');b.classList.remove('open');document.documentElement.style.overflow='';if(last&&last.focus)last.focus()}

  // Razorpay: load checkout, create the order on our server, verify the payment on our server
  function loadRzp(){return new Promise(function(res,rej){if(window.Razorpay)return res();var sc=document.createElement('script');sc.src='https://checkout.razorpay.com/v1/checkout.js';sc.onload=function(){res()};sc.onerror=function(){rej(new Error('Secure checkout could not load. Check your connection and try again.'))};document.head.appendChild(sc)})}
  function post(fn,body){return fetch(FN+fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok||j.error)throw new Error(j.error||'Something went wrong. Please try again.');return j})})}
  function pay(body,prefill,stEl,btn,done){
    if(!LIVE){stEl.textContent='Preview only: on mysortify.com this opens secure Razorpay checkout (UPI, cards, net banking).';return}
    btn.disabled=true;stEl.style.color='var(--mut)';stEl.textContent='Opening secure checkout…';
    Promise.all([loadRzp(),Promise.resolve(typeof body==='function'?body():body).then(function(b){return post('start-order',b)})]).then(function(r){var o=r[1];
      new window.Razorpay({key:o.key,order_id:o.razorpay_order_id,amount:o.amount,currency:'INR',name:'mysortify',description:String(o.label||'').slice(0,250),
        prefill:prefill,notes:{order_no:'MS-'+o.order_no},theme:{color:'#0b132b'},
        handler:function(p){stEl.textContent='Confirming your payment…';
          (function go(n){post('verify-payment',p).then(function(v){done(p.razorpay_payment_id,v.order_no||o.order_no)}).catch(function(){n?setTimeout(function(){go(n-1)},1500):done(p.razorpay_payment_id,o.order_no,true)})})(2)},
        modal:{ondismiss:function(){btn.disabled=false;stEl.style.color='';stEl.textContent='Payment cancelled. Nothing was charged.'}}}).open();
      stEl.textContent=''}).catch(function(e){btn.disabled=false;stEl.style.color='';stEl.textContent=e.message})}
  function prefillFrom(w){return {name:w.name,email:w.email||'',contact:'+91'+w.phone}}

  // service details window
  var dm=$('#detM'),db=$('#detBd');
  $$('[data-det]').forEach(function(b){b.addEventListener('click',function(){var t=$('#det-'+b.dataset.det);if(!t)return;$('#detB').innerHTML='';$('#detB').appendChild(t.content.cloneNode(true));openM(dm,db);dm.scrollTop=0})});
  $('[data-dx]').addEventListener('click',function(){closeM(dm,db)});db.addEventListener('click',function(){closeM(dm,db)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dm.classList.contains('open'))closeM(dm,db)});

  // checkout for a new order
  var ck=$('#ck'),ckBd=$('#ckBd'),ckSt=$('#ckSt');
  function ckOpen(){var o=order();
    $('#ckItems').innerHTML='';o.items.forEach(function(x){var d=document.createElement('div');var a=document.createElement('span');a.textContent=x[1];var b=document.createElement('span');b.textContent=inr(x[2])+(x[0]==='month'?' (1st month)':'');d.appendChild(a);d.appendChild(b);$('#ckItems').appendChild(d)});
    var meta=document.createElement('div');meta.style.color='var(--mut)';meta.innerHTML='<span>Ready in about '+o.days+(o.days===1?' day':' days')+'</span><span>'+(ff.files[0]?'1 file attached':($('#lk').value.trim()?'File link added':'No file yet'))+'</span>';$('#ckItems').appendChild(meta);
    $('#ckTot').textContent=inr(o.total);$$('.amt',ck).forEach(function(a){a.textContent=inr(o.total)});
    ckSt.textContent='';$('#ckPay').disabled=false;openM(ck,ckBd)}
  $('#sendBtn').addEventListener('click',function(){if(check())ckOpen()});
  $$('[data-x]',ck).forEach(function(x){x.addEventListener('click',function(){closeM(ck,ckBd)})});ckBd.addEventListener('click',function(){closeM(ck,ckBd)});
  // the file goes into our private storage before payment; if that fails, the thank-you page asks for it on WhatsApp
  var SB='https://ahxhvjnllkckxvipyjgy.supabase.co',SBK='sb_publishable_dxeT8U0q8d1WBdfmyE9LwA_xl5B2qi0',sentFile=null;
  function sendFile(){var f=ff.files[0];if(!f)return Promise.resolve('');if(sentFile&&sentFile.f===f)return Promise.resolve(sentFile.p);
    ckSt.textContent='Adding your file…';
    var ext=(f.name.match(/[.]([a-z0-9]{1,8})$/i)||[,'bin'])[1].toLowerCase(),id=Array.from(crypto.getRandomValues(new Uint8Array(16)),function(b){return b.toString(16).padStart(2,'0')}).join(''),p=id+'/file.'+ext;
    var ac=new AbortController(),t=setTimeout(function(){ac.abort()},60000);
    return fetch(SB+'/storage/v1/object/order-files/'+p,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':f.type||'application/octet-stream'},body:f,signal:ac.signal})
      .then(function(r){if(!r.ok)throw 0;sentFile={f:f,p:p};return p}).catch(function(){return ''}).then(function(x){clearTimeout(t);ckSt.textContent='Opening secure checkout…';return x})}
  function thanks(no,needFile,checking){var old=$('#thanks');if(old)old.remove();
    var ok=document.createElement('div');ok.className='done';ok.id='thanks';ok.tabIndex=-1;ok.style.outline='none';ok.setAttribute('role','status');
    var b=document.createElement('b');b.textContent='✓ '+(checking?'Payment made, order placed':'Payment received, order placed')+(no?' · #MS-'+no:'');ok.appendChild(b);
    function para(t){var p=document.createElement('p');p.textContent=t;ok.appendChild(p)}
    para(checking?'Thank you. Your order is saved and we are confirming the payment. There is no need to pay again.':'Thank you. Your order has reached us. We will message you on WhatsApp or email, usually the same day.');
    if(needFile)para('Your file did not upload. Please send it to us on WhatsApp, with your order number.');
    var a=document.createElement('a');a.className='btn '+(needFile?'p':'s');a.style.marginTop='16px';a.target='_blank';a.rel='noopener';a.textContent=needFile?'Send your file on WhatsApp':'Message us on WhatsApp';
    a.href=(window.MS_WA||'https://wa.me/916238923054')+'?text='+encodeURIComponent('Hi mysortify, this is about my order'+(no?' #MS-'+no:'')+(needFile?'. Here is my file.':'.'));ok.appendChild(a);
    qf.parentNode.insertBefore(ok,qf);qf.style.display='none';return ok}
  $('#ckPay').addEventListener('click',function(){if(!check()){closeM(ck,ckBd);return}var o=order(),nm=who.name,had=!!ff.files[0],path='';
    var info={items:picked.slice(),name:nm,phone:who.phone,email:who.email,contact:who.phone,notes:$('#nt').value.trim(),file_link:who.link,file_name:had?ff.files[0].name:''};
    pay(function(){return sendFile().then(function(p){path=p;info.file_path=p;return info})},prefillFrom(who),ckSt,this,
      function(pid,no,unverified){ // paid: stay on our own page, nothing else has to load
        var need=had&&!path;closeM(ck,ckBd);
        try{history.replaceState(null,'','/?sent=1&no='+no+(need?'&file=1':'')+(unverified?'&chk=1':'')+'#order')}catch(e){}
        var t=thanks(no,need,unverified);t.scrollIntoView({block:'center'});t.focus({preventScroll:true})})});
  if(/[?&]sent=1/.test(location.search)){var qs=location.search;thanks((qs.match(/[?&]no=([0-9]{1,9})/)||[])[1],/[?&]file=1/.test(qs),/[?&]chk=1/.test(qs))}

  // pay a confirmed quote
  var pm=$('#payM'),pb=$('#payBd'),ps=$('#paySvc'),pa=$('#payAmt'),pst=$('#paySt');
  OS.forEach(function(o){var x=document.createElement('option');x.value=o[0];x.dataset.price=o[2];x.textContent=o[1];ps.appendChild(x)});
  var oth=document.createElement('option');oth.value='other';oth.textContent='Something else';ps.appendChild(oth);
  function pupd(){var o=ps.options[ps.selectedIndex];if(!pa.dataset.touched)pa.value=o.dataset.price||'';var amt=parseInt(String(pa.value).replace(/\\D/g,''),10)||0;$('#payGo span').textContent=amt?'Pay '+inr(amt)+' securely':'Pay securely'}
  ps.addEventListener('change',function(){pa.dataset.touched='';pupd()});pa.addEventListener('input',function(){pa.dataset.touched='1';pupd()});
  var qN=field('payNm',vName),qP=field('payPh',vPhone),qE=field('payEm',function(v){return vEmail(v)});telKeys(qP.el);
  $('#payGo').addEventListener('click',function(){var amt=parseInt(String(pa.value).replace(/\\D/g,''),10)||0;pst.style.color='';pst.textContent='';
    if(amt<1){pst.textContent='Please enter the amount we confirmed with you.';pa.focus();return}
    var a=all([qN,qP,qE]);if(!a){pst.textContent='Please fix the boxes marked in red.';return}var w={name:a[0],phone:a[1],email:a[2]};
    pay({quote_amount:amt,service:ps.value,name:w.name,phone:w.phone,email:w.email,contact:w.phone},prefillFrom(w),pst,this,function(pid,no){
      $('#payBody').innerHTML='<div class="done" style="margin:0"><b>✓ Payment received · #MS-'+no+'</b><p>Thank you. We have your payment of '+inr(amt)+'. We will message you on WhatsApp or email, usually the same day.</p></div>'})});
  function popen(){pupd();pst.textContent='';openM(pm,pb)}
  function pclose(){closeM(pm,pb);if(location.hash==='#pay')history.replaceState(null,'',location.pathname+location.search)}
  $$('[data-paynow],[data-paylink]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();popen()})});
  $('[data-px]').addEventListener('click',pclose);pb.addEventListener('click',pclose);
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(ck.classList.contains('open'))closeM(ck,ckBd);if(pm.classList.contains('open'))pclose()});
  if(location.hash==='#pay')setTimeout(popen,300);
})();
</script>'''.replace('__OS__', os_js)
    open('index.html', 'w').write(page(seo_head(src), body, scripts=js, home=True).replace('<header class="top"','<header class="top dk"',1))

# ---------------- service pages ----------------
SP = {
 'cv-writing': dict(name='Resume / CV writing', h1='A CV that gets <em>read.</em>', sub='Send us your old CV or just your details. We rewrite it into a clean, ATS-friendly CV that fits the job you are applying for, and show you the price before we start.',
   facts=[('From', '₹349'), ('Ready in', '1 day'), ('Changes', '1 round')], pk=['cv', 'li', 'cvli'], order='cv',
   get=['A CV rewritten for the role you want, not a copy of your old one', 'Plain single-column layout that application systems can read', 'Clear job points that show what you did and what changed because of it', 'Skills, education and projects arranged so the best parts come first', 'Delivered as a PDF, with a Word file too if you ask', 'One round of changes after you read it'],
   who=['Freshers writing a first CV', 'People changing roles or industries', 'Working professionals whose CV has not been updated in years', 'Anyone applying through job portals and company career pages']),
 'linkedin-profile': dict(name='LinkedIn profile writing', h1='A LinkedIn profile that <em>says it clearly.</em>', sub='Your headline, About section and experience, written so a recruiter understands in a few seconds what you do. We write the text and you paste it in, so we never need your password.',
   facts=[('From', '₹449'), ('Ready in', '2 days'), ('Password', 'Never needed')], pk=['li', 'cv', 'cvli'], order='li',
   get=['A headline that says what you do, not just your job title', 'An About section in plain, confident language', 'Experience points that match your CV', 'Skills and keywords people actually search for', 'Suggestions for your photo, banner and links', 'One round of changes after you read it'],
   who=['Job seekers who want recruiters to find them', 'Freshers with little to show yet', 'Freelancers and small business owners', 'People who already have a CV and want the profile to match it']),
 'excel-data-cleaning': dict(name='Excel data cleaning', h1='Messy sheets and registers, <em>sorted out.</em>', sub='We remove duplicates, fix dates and blanks, and turn handwritten registers into clean Excel sheets you can sort, filter and total.',
   facts=[('Register to Excel', '₹299'), ('Cleaning from', '₹349'), ('Ready in', '1–2 days')], pk=['reg', 'clean', 'track', 'dash'], order='clean',
   get=['Duplicate rows and repeated entries removed', 'Dates written in different ways, made consistent', 'Blank cells, extra spaces and mixed-up names fixed', 'Handwritten or printed registers typed into a clean sheet', 'Several files merged into one', 'Your original file left untouched, with the cleaned copy sent separately'],
   who=['Shops and clinics with paper registers', 'Anyone who gets exports from different systems', 'Teams who merge sheets by hand every month', 'People who want a sheet ready for a dashboard']),
 'excel-dashboard': dict(name='Excel dashboard', h1='Your business numbers <em>on one screen.</em>', sub='We turn your sales, stock or payment sheets into an Excel dashboard with charts and key numbers. Add new rows to your data and the dashboard updates.',
   facts=[('From', '₹799'), ('Ready in', '2 days'), ('Software', 'Just Excel')], pk=['dash', 'pbi', 'track', 'month'], order='dash',
   get=['The numbers you care about: sales by month, top products, stock left or dues', 'Charts and totals driven by formulas, so they refresh when you add rows', 'Your data cleaned first, so the totals can be trusted', 'Filters where they help, so you can look at one month or one product', 'A layout that is easy to read on a laptop screen', 'One round of changes after you see it'],
   who=['Shops and traders who track sales in a sheet', 'Clinics, gyms and restaurants with daily records', 'Anyone who sends a monthly report by hand', 'Teams who want one sheet instead of many']),
 'website-design': dict(name='Website design', h1='A simple website for your business, <em>at a fixed price.</em>', sub='A clean, mobile-friendly website that tells people what you do and how to reach you. You see the price first and approve it before we start.',
   facts=[('One page from', '₹2,999'), ('Business site', '₹5,999'), ('Ready in', '3–5 days')], pk=['one', 'web', 'auto'], order='one',
   get=['A design that works well on phones, where most visitors will see it', 'Your services, prices, photos and contact details laid out clearly', 'A WhatsApp button and contact form so customers can reach you', 'Basic search setup, so Google can understand what the site is about', 'One round of changes on a one-page site, two on a business website', 'Help choosing and setting up your domain and hosting'],
   who=['Clinics, salons, gyms and restaurants', 'Shops that want to be found online', 'Freelancers and consultants who need a proper page', 'Anyone who only has a social media page today']),
}
def build_service(slug, d):
    src = old(slug + '/index.html')
    by = {i[0]: i for i in ALL}
    rows = ''.join(f'<div class="item"><div><b>{by[k][1]}</b><small>{by[k][2]} · {days(by[k][4])}</small></div><span class="pp">{price(by[k])}</span><a href="/?order={k}#order">Order this →</a></div>' for k in d['pk'])
    facts = ''.join(f'<div class="fact"><span>{a}</span><b>{b}</b></div>' for a, b in d['facts'])
    others = ''.join(f'<a href="/{s}/"><b>{v["name"]}</b><span>{v["facts"][0][0]} {v["facts"][0][1]}</span></a>' for s, v in SP.items() if s != slug)
    body = f'''
<section class="hero"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/#services">Services</a><span>/</span><span>{d['name']}</span></nav>
  <div class="hero-g">
    <div><span class="kick">{d['name']}</span><h1>{d['h1']}</h1><p class="lead">{d['sub']}</p>
      <div class="facts">{facts}</div>
      <div class="cta"><a class="btn p" href="/?order={d['order']}#order">Order now {I['arrow']}</a><a class="btn s" href="#" data-wa target="_blank" rel="noopener">{I['wa']}Ask on WhatsApp</a></div></div>
    <aside class="pkg"><h3>Prices</h3>{rows}<small class="fine">Starting prices. Your final price depends on file size and how much work is needed, and you approve it before any work begins. Full refund if you cancel before we start.{(' Domain, hosting, business email and any paid themes, plugins or photos are extra, paid at actual cost. Domain prices differ for each name and ending (.com, .in and so on).') if slug=='website-design' else ''}</small></aside>
  </div>
</div></section>
<section class="sec alt"><div class="wrap"><div class="two">
  <div class="box"><span class="kick">Included</span><h2 style="font-size:clamp(26px,3vw,34px)">What you get</h2><ul class="ticks">{''.join(f'<li>{x}</li>' for x in d['get'])}</ul></div>
  <div class="box"><span class="kick">Good for</span><h2 style="font-size:clamp(26px,3vw,34px)">Who it is for</h2><ul class="ticks dot">{''.join(f'<li>{x}</li>' for x in d['who'])}</ul></div>
</div></div></section>
<section class="sec"><div class="wrap"><div class="head c"><span class="kick">How it works</span><h2>Four steps. <em>No surprises.</em></h2></div>{steps_html()}</div></section>
<section class="sec alt"><div class="wrap"><div class="head c"><span class="kick">FAQ</span><h2>Questions</h2><p class="lead">Still unsure? Ask on WhatsApp and we reply the same day.</p></div>{faq_html(faq_from_ld(src))}</div></section>
<section class="sec tight"><div class="wrap"><div class="head"><span class="kick">Other services</span><h2 style="font-size:clamp(26px,3vw,34px)">Need something else?</h2></div><div class="more">{others}</div></div></section>
{band(f'Ready to start? <em style="color:#9fb7d4">It takes a minute.</em>', 'Pick the service, add your file, see the price, pay. That is it.', f'/?order={d["order"]}#order')}'''
    open(slug + '/index.html', 'w').write(page(seo_head(src), body))


FIXES=[("Fixed price, shown first","Price shown before you pay"),("Fixed price shown first.","Price agreed before we start."),
("Fixed prices · ","Price agreed first · "),("<em>at a fixed price.</em>","<em>priced up front.</em>"),
("Fixed price, price confirmed before we start.","Price confirmed before we start."),
('font-weight:600">Fixed price</span>','font-weight:600">Agreed price</span>'),
("Fixed-price CV writing","CV writing"),(" Fixed price. "," Price agreed before we start. "),("Fixed price, sent to you before any work begins.","Price sent to you before any work begins."),
("fixed price from ","from "),("Fixed price from ","From "),(", fixed price,",","),(" at a fixed price"," with a clear price up front"),(" fixed price"," clear price"),("Fixed price","Clear price")]
def defix(f):
    t=open(f).read()
    for a,b in FIXES: t=t.replace(a,b)
    open(f,'w').write(t)
build_home()
for s, d in SP.items(): build_service(s, d)
for f in ['index.html']+[k+'/index.html' for k in SP]: defix(f)
import hashlib
ver = hashlib.md5(open('site.css','rb').read() + open('site.js','rb').read()).hexdigest()[:8]
for f in ['index.html'] + [s + '/index.html' for s in SP]:
    t = open(f).read().replace('?v=V"', '?v=' + ver + '"'); open(f, 'w').write(t)
print('built', ver)
