"""Writes the files of the hidden digital business card in card/.

card/index.html is written by hand (like invoice/). This script makes the
files it links to:

  card/foreign-auto-5280.vcf      contact card, English note
  card/foreign-auto-5280-ru.vcf   contact card, Russian note
  card/qr.svg                     QR code that opens https://foreignauto.shop/card/

Run from the repo root:  python3 _card.py   (needs: pip install segno)
The card is not linked from the site menu, not in sitemap.xml and has noindex.
"""
import base64, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'card')
CARD_URL = 'https://foreignauto.shop/card/'

PHONE = '+17209373445'
EMAIL = 'foreignauto5280@gmail.com'
NOTE = {
    'en': ('Owner: Paul. Auto repair, all makes except electric vehicles. '
           'Free diagnostics. Warranty on parts and labor: 12 months or 12,000 miles. '
           'Mon–Fri, Saturday by appointment. English and Russian.'),
    'ru': ('Владелец: Павел. Ремонт и обслуживание всех марок, кроме электромобилей. '
           'Бесплатная диагностика. Гарантия на запчасти и работу: 12 месяцев или 12 000 миль. '
           'Пн–Пт, суббота по записи. Говорим по-русски и по-английски.'),
}


def esc(s):
    return s.replace('\\', '\\\\').replace(';', '\\;').replace(',', '\\,')


def fold(line):
    """vCard lines are folded at 75 octets; continuation lines start with a space."""
    out, b = [], line.encode('utf-8')
    while len(b) > 75:
        cut = 75
        while (b[cut] & 0xC0) == 0x80:  # do not split a UTF-8 character
            cut -= 1
        out.append(b[:cut].decode('utf-8'))
        b = b' ' + b[cut:]
    out.append(b.decode('utf-8'))
    return '\r\n'.join(out)


def vcard(lang):
    photo = base64.b64encode(open(os.path.join(HERE, 'img', 'apple-touch-icon.png'), 'rb').read()).decode()
    lines = [
        'BEGIN:VCARD', 'VERSION:3.0',
        'N:;;;;', 'FN:Foreign Auto 5280', 'ORG:Foreign Auto 5280 LLC',
        'X-ABShowAs:COMPANY',
        f'TEL;TYPE=WORK,VOICE,pref:{PHONE}',
        f'EMAIL;TYPE=INTERNET,WORK:{EMAIL}',
        'ADR;TYPE=WORK:;;3720 S Ouray Way;Aurora;CO;80013;USA',
        'URL:https://foreignauto.shop/' + ('ru/' if lang == 'ru' else ''),
        'X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/foreignauto.shop/',
        'NOTE:' + esc(NOTE[lang]),
        'PHOTO;ENCODING=b;TYPE=PNG:' + photo,
        'END:VCARD',
    ]
    return '\r\n'.join(fold(l) for l in lines) + '\r\n'


if __name__ == '__main__':
    import segno
    os.makedirs(OUT, exist_ok=True)
    for lang, name in (('en', 'foreign-auto-5280.vcf'), ('ru', 'foreign-auto-5280-ru.vcf')):
        with open(os.path.join(OUT, name), 'w', encoding='utf-8', newline='') as f:
            f.write(vcard(lang))
        print('wrote card/' + name)
    segno.make(CARD_URL, error='m').save(os.path.join(OUT, 'qr.svg'), border=0, dark='#1F3045', xmldecl=False)
    print('wrote card/qr.svg')
