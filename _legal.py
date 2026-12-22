"""Privacy Policy and Cookie Policy text (English and Russian).

_build.py turns these into privacy.html, cookies.html, ru/privacy.html and ru/cookies.html
using the about page's header and footer. The texts depend on whether Google Analytics is
switched on (GA_ID in _build.py), so the policy always matches what the site really does.
Update UPDATED whenever the wording changes.
"""

UPDATED = ('December 15, 2026', '15 декабря 2026 г.')

BIZ = 'Foreign Auto 5280 LLC'
ADDR = '3720 S Ouray Way, Aurora, CO 80013'
PHONE = '(720) 937-3445'
TEL = 'tel:+17209373445'
# The shop's public email, shown in both policies (and on the site). info@ is a free Cloudflare
# Email Routing address that forwards to the shop Gmail (set up 2026-12-22).
EMAIL = 'info@foreignauto.shop'
# Where booking form requests are delivered (FormSubmit). Kept on the Gmail that is already
# activated on FormSubmit. A new address here must be confirmed once: FormSubmit emails an
# activation link after the first request sent to it.
FORM_EMAIL = 'foreignauto5280@gmail.com'
# Booking form test mode: a request with the name "test" gets a [TEST] subject and goes to
# TEST_EMAIL, or to FORM_EMAIL when TEST_EMAIL is empty (that address is already activated on FormSubmit).
# 'none' = nothing is sent; the page just confirms the form works.
# Any other address must first be activated through FormSubmit's one-time email.
TEST_EMAIL = ''


def _contact(lang):
    if lang == 'en':
        return (f'<p><strong>{BIZ}</strong><br>{ADDR}<br>'
                f'Phone or text: <a href="{TEL}">{PHONE}</a>'
                + (f'<br>Email: <a href="mailto:{EMAIL}">{EMAIL}</a>' if EMAIL else '') + '</p>')
    return (f'<p><strong>{BIZ}</strong><br>{ADDR}<br>'
            f'Телефон и SMS: <a href="{TEL}">{PHONE}</a>'
            + (f'<br>Email: <a href="mailto:{EMAIL}">{EMAIL}</a>' if EMAIL else '') + '</p>')


def privacy(lang, ga):
    if lang == 'en':
        analytics = (
            '<p>We use Google Analytics to count visits and see which pages are useful. It loads <strong>only after you click '
            '“Accept”</strong> in the cookie notice. Before that, no request goes to Google. When it runs, Google Analytics receives '
            'technical details about your visit (pages viewed, approximate location from your IP address, device and browser type, '
            'and taps on the phone, text, directions and Instagram links). We switched off Google signals and ad personalization, '
            'and Google does not get anything you type into the site. You can withdraw consent at any time under '
            '<a href="#privacy-choices" data-privacy-choices>Privacy choices</a>.</p>'
        ) if ga else (
            '<p>The site does not use Google Analytics or any other analytics service at this time. If we add analytics in the future, '
            'it will load only after you agree to it in a cookie notice, and we will update this policy first.</p>'
        )
        return f'''
<p class="upd">Last updated: {UPDATED[0]}</p>
<p>This policy explains what information {BIZ} (“we”, “us”) collects through foreignauto.shop and when you contact or visit our shop,
how we use it, and the choices you have. We are a small, owner-run repair shop and we keep as little as we need.</p>

<h2>What we do not do</h2>
<ul>
  <li>We do not sell your personal information and do not “share” it for cross-context behavioral advertising.</li>
  <li>We do not use advertising pixels (such as the Meta or TikTok pixel), session recording, “heat maps”, chat widgets, or any tool that records what you type or how you move around the site.</li>
  <li>We do not load anything that tracks you before you agree to it.</li>
</ul>

<h2>Information you give us</h2>
<p>When you call, text, message us on Instagram, use the booking form or bring your car in, you may give us your name, phone number,
vehicle details (year, make, model, VIN, mileage), a description of the problem and the day that suits you. When we work on your car
we keep the repair order and invoice, including the work done, parts, price and payment method.</p>

<h2>Information collected automatically</h2>
<p>Like every website, ours is delivered by hosting and network providers (GitHub Pages and Cloudflare). To send you the pages and
protect the site from abuse, they process standard technical data such as your IP address, browser type and the page requested.
We do not use that data to identify you.</p>
{analytics}
<p>Fonts and images are served from our own site. Links to Google Maps, Google reviews and Instagram open those services only when you
click them, and their own privacy policies apply there.</p>
<p>For a full list of what is stored in your browser, see our <a href="cookies.html">Cookie Policy</a>.</p>

<h2>How we use your information</h2>
<ul>
  <li>to answer your question, schedule a visit and give you an estimate;</li>
  <li>to repair your car, contact you about it and honor our 12-month warranty;</li>
  <li>to keep business, tax and accounting records required by law;</li>
  <li>to keep the website working and secure.</li>
</ul>
<p>We use your phone number to talk with you about your request and your car. We do not give it to anyone for their marketing.</p>

<h2>Who we share it with</h2>
<p>Only with service providers that help us run the shop and the site (for example hosting, email and the business accounts where we
keep invoices), with parts suppliers when an order needs your vehicle details, and when the law requires it. They may use the
information only to provide their service to us.</p>
<p>When you press “Send request”, the booking form sends what you typed to FormSubmit (formsubmit.co), a service that forwards it
to our email. Nothing is sent until you press the button.</p>

<h2>How long we keep it</h2>
<p>Messages and booking requests are kept as long as needed to handle them. Repair orders and invoices are kept for at least the warranty
period and as long as tax and accounting rules require.</p>

<h2>Your choices and rights</h2>
<ul>
  <li><strong>Access, correction and deletion.</strong> Call or text us at <a href="{TEL}">{PHONE}</a> or ask in the shop. We will confirm who you are and answer within 45 days. We may keep records that the law requires us to keep.</li>
  <li><strong>Cookies and analytics.</strong> Use <a href="#privacy-choices" data-privacy-choices>Privacy choices</a> at the bottom of any page to change your decision at any time.</li>
  <li><strong>Global Privacy Control.</strong> If your browser sends a GPC signal, we treat it as a request to opt out and do not load analytics.</li>
  <li><strong>Do Not Track.</strong> We do not track visitors across other websites. If analytics is on, it still loads only after you click “Accept”, whatever your browser's Do Not Track setting.</li>
  <li>We will not treat you differently for using any of these choices.</li>
</ul>

<h2>California, Colorado and other state residents</h2>
<p>Depending on where you live, state law may give you the rights above, including the right to know, correct, delete and opt out of
the sale or sharing of personal information. We offer these rights to every customer, wherever they live. Because we do not sell or
share personal information, there is nothing to opt out of; you can still use Privacy choices or contact us. California residents may
ask once a year what personal information, if any, we disclosed to third parties for their direct marketing; the answer is none.</p>

<h2>Children</h2>
<p>The site is not meant for children under 13, and we do not knowingly collect their information.</p>

<h2>Security</h2>
<p>The site uses an encrypted (HTTPS) connection. We limit access to customer records to the people who run the shop. No method of
storage or transfer is completely secure, so please do not send card numbers or passwords by text or message.</p>

<h2>Changes</h2>
<p>If we change this policy, we will post the new version here with a new date. If we start using a new tracking tool, it will be
listed here and in the Cookie Policy before it is turned on.</p>

<h2>Contact</h2>
{_contact(lang)}
'''
    analytics = (
        '<p>Мы используем Google Analytics, чтобы считать посещения и понимать, какие страницы полезны. Он загружается <strong>только '
        'после того, как вы нажмёте «Разрешить»</strong> в уведомлении о cookie. До этого никакие запросы в Google не уходят. Когда он '
        'включён, Google Analytics получает технические данные о визите: просмотренные страницы, примерное местоположение по IP-адресу, '
        'тип устройства и браузера, нажатия на ссылки телефона, SMS, маршрута и Instagram. Сигналы Google и рекламная персонализация '
        'отключены, а то, что вы вводите на сайте, Google не получает. Отозвать согласие можно в любой момент в разделе '
        '<a href="#privacy-choices" data-privacy-choices>Настройки конфиденциальности</a>.</p>'
    ) if ga else (
        '<p>Сейчас сайт не использует Google Analytics и другие сервисы аналитики. Если мы добавим аналитику, она будет загружаться '
        'только после вашего согласия в уведомлении о cookie, а эта политика будет обновлена заранее.</p>'
    )
    return f'''
<p class="upd">Последнее обновление: {UPDATED[1]}</p>
<p class="note">Это перевод для удобства. При расхождениях действует <a href="../privacy.html">английская версия</a>.</p>
<p>Здесь описано, какие данные {BIZ} («мы») получает через сайт foreignauto.shop и когда вы обращаетесь к нам или приезжаете в сервис,
как мы их используем и какой у вас есть выбор. Мы небольшой автосервис, где работает сам владелец, и храним только то, что нужно.</p>

<h2>Чего мы не делаем</h2>
<ul>
  <li>Не продаём ваши персональные данные и не передаём их для поведенческой рекламы.</li>
  <li>Не используем рекламные пиксели (например, Meta или TikTok), запись сессий, «тепловые карты», чат-виджеты и любые инструменты, которые записывают, что вы печатаете или как двигаетесь по сайту.</li>
  <li>Не загружаем ничего, что вас отслеживает, до вашего согласия.</li>
</ul>

<h2>Данные, которые вы сообщаете сами</h2>
<p>Когда вы звоните, пишете SMS или в Instagram, отправляете заявку через форму или приезжаете с машиной, вы можете сообщить имя, телефон,
данные машины (год, марку, модель, VIN, пробег), описание проблемы и удобный день. Когда мы ремонтируем машину, мы храним заказ-наряд
и счёт: выполненные работы, запчасти, цену и способ оплаты.</p>

<h2>Данные, которые собираются автоматически</h2>
<p>Как и любой сайт, наш доставляют хостинг и сетевые провайдеры (GitHub Pages и Cloudflare). Чтобы показать страницы и защитить сайт
от атак, они обрабатывают стандартные технические данные: IP-адрес, тип браузера и запрошенную страницу. Мы не используем их, чтобы
установить вашу личность.</p>
{analytics}
<p>Шрифты и изображения загружаются с нашего собственного сайта. Ссылки на Google Карты, отзывы Google и Instagram открывают эти сервисы
только после нажатия, и там действуют их собственные политики конфиденциальности.</p>
<p>Полный список того, что хранится в вашем браузере, приведён в <a href="cookies.html">Политике cookie</a>.</p>

<h2>Как мы используем данные</h2>
<ul>
  <li>чтобы ответить на вопрос, записать вас и назвать цену;</li>
  <li>чтобы отремонтировать машину, связаться с вами по ремонту и выполнить 12-месячную гарантию;</li>
  <li>чтобы вести деловой, налоговый и бухгалтерский учёт, который требует закон;</li>
  <li>чтобы сайт работал и был защищён.</li>
</ul>
<p>Ваш номер телефона нужен, чтобы обсуждать с вами заявку и машину. Мы не передаём его другим компаниям для их рекламы.</p>

<h2>Кому мы передаём данные</h2>
<p>Только поставщикам услуг, которые помогают вести сервис и сайт (например, хостинг, почта и учётные записи, где хранятся счета),
поставщикам запчастей, когда для заказа нужны данные машины, и в случаях, которые требует закон. Они вправе использовать данные
только для оказания своих услуг нам.</p>
<p>Когда вы нажимаете «Отправить заявку», форма передаёт введённые данные сервису FormSubmit (formsubmit.co), который пересылает их
нам на почту. Пока вы не нажали кнопку, ничего не отправляется.</p>

<h2>Сколько мы храним данные</h2>
<p>Сообщения и заявки храним, пока они нужны для ответа. Заказ-наряды и счета храним как минимум на срок гарантии и столько,
сколько требуют налоговые и бухгалтерские правила.</p>

<h2>Ваш выбор и права</h2>
<ul>
  <li><strong>Доступ, исправление и удаление.</strong> Позвоните или напишите на <a href="{TEL}">{PHONE}</a> либо спросите в сервисе. Мы проверим, что это вы, и ответим в течение 45 дней. Записи, которые закон обязывает хранить, мы можем оставить.</li>
  <li><strong>Cookie и аналитика.</strong> Ссылка <a href="#privacy-choices" data-privacy-choices>Настройки конфиденциальности</a> внизу любой страницы позволяет в любой момент изменить решение.</li>
  <li><strong>Global Privacy Control.</strong> Если браузер передаёт сигнал GPC, мы считаем это отказом и не загружаем аналитику.</li>
  <li><strong>Do Not Track.</strong> Мы не отслеживаем посетителей на других сайтах. Если аналитика включена, она всё равно загружается только после нажатия «Разрешить», независимо от настройки Do Not Track.</li>
  <li>Мы не будем относиться к вам иначе из-за того, что вы воспользовались этими правами.</li>
</ul>

<h2>Жителям Калифорнии, Колорадо и других штатов</h2>
<p>В зависимости от штата закон может давать вам перечисленные права, включая право знать, исправлять и удалять данные и отказаться от их
продажи или передачи. Мы предоставляем эти права всем клиентам, где бы они ни жили. Мы не продаём и не передаём персональные данные,
поэтому отказываться не от чего, но вы всё равно можете воспользоваться настройками или связаться с нами. Жители Калифорнии могут раз в год
спросить, какие данные мы раскрыли третьим лицам для их прямого маркетинга: таких нет.</p>

<h2>Дети</h2>
<p>Сайт не предназначен для детей младше 13 лет, и мы сознательно не собираем их данные.</p>

<h2>Безопасность</h2>
<p>Сайт работает по защищённому соединению (HTTPS). Доступ к записям клиентов есть только у тех, кто ведёт сервис. Ни один способ
хранения или передачи не защищён полностью, поэтому не присылайте номера карт и пароли в SMS и сообщениях.</p>

<h2>Изменения</h2>
<p>Если политика изменится, новая версия появится здесь с новой датой. Любой новый инструмент отслеживания будет описан здесь и в
Политике cookie до того, как мы его включим.</p>

<h2>Контакты</h2>
{_contact(lang)}
'''


def cookies(lang, ga):
    en = lang == 'en'
    rows = [
        ('fa-lang', 'Foreign Auto 5280', 'Necessary' if en else 'Необходимый',
         'Remembers whether you read the site in English or Russian.' if en else 'Запоминает, на каком языке вы читаете сайт.',
         'Until you clear it' if en else 'Пока вы его не удалите', 'localStorage'),
        ('fa-consent', 'Foreign Auto 5280', 'Necessary' if en else 'Необходимый',
         'Remembers your answer in the cookie notice and Privacy choices.' if en else 'Запоминает ваш ответ в уведомлении о cookie и в настройках.',
         '12 months' if en else '12 месяцев', 'localStorage'),
        ('__cf_bm, cf_clearance', 'Cloudflare', 'Necessary' if en else 'Необходимый',
         'Set only if Cloudflare security has to check for bots or attacks. Not used for tracking.' if en
         else 'Ставится, только если защите Cloudflare нужно проверить запрос на бота или атаку. Для отслеживания не используется.',
         '30 minutes to 1 year' if en else 'От 30 минут до 1 года', 'cookie'),
    ]
    if ga:
        rows.append(('_ga, _ga_&lt;ID&gt;', 'Google Analytics', 'Analytics (opt-in)' if en else 'Аналитика (по согласию)',
                     'Counts visits and tells apart new and returning visitors. Set only after you click “Accept”.' if en
                     else 'Считает посещения и отличает новых посетителей от вернувшихся. Ставится только после «Разрешить».',
                     '13 months' if en else '13 месяцев', 'cookie'))
    head = (('Name', 'Provider', 'Type', 'Purpose', 'Lasts', 'Stored as') if en else
            ('Название', 'Кто ставит', 'Тип', 'Зачем', 'Срок', 'Где хранится'))
    table = ('<div class="tbl"><table><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>'
             + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in (f'<code>{r[0]}</code>',) + r[1:]) + '</tr>' for r in rows)
             + '</tbody></table></div>')
    if en:
        state = ('<p>Analytics cookies are set <strong>only after you click “Accept”</strong>. If you click “Reject”, close the notice, or your '
                 'browser sends a Global Privacy Control signal, Google Analytics never loads.</p>') if ga else (
                 '<p>Right now the site sets <strong>no analytics, advertising or tracking cookies</strong>, so you will not see a cookie banner. '
                 'If we ever add analytics, a notice with equal “Accept” and “Reject” buttons will appear first, and nothing will load until you choose.</p>')
        return f'''
<p class="upd">Last updated: {UPDATED[0]}</p>
<p>Cookies are small files a website saves in your browser; “localStorage” is a similar store kept by the browser. This page lists everything
foreignauto.shop stores, and why. It goes together with our <a href="privacy.html">Privacy Policy</a>.</p>
{state}
<h2>What the site stores</h2>
{table}
<p>We do not use advertising cookies, social media pixels, session recording or cross-site tracking. Fonts are served from our own site,
so loading a page sends nothing to Google Fonts. Google Maps, Google reviews and Instagram open only when you click their links.</p>

<h2>How to change your choice</h2>
<p>Click <a href="#privacy-choices" data-privacy-choices>Privacy choices</a> at the bottom of any page. If you withdraw consent, we delete
the analytics cookies and stop loading analytics. You can also delete cookies and site data in your browser settings at any time.</p>

<h2>Questions</h2>
{_contact(lang)}
'''
    state = ('<p>Аналитические cookie ставятся <strong>только после нажатия «Разрешить»</strong>. Если вы нажали «Отклонить», закрыли уведомление '
             'или браузер передаёт сигнал Global Privacy Control, Google Analytics не загружается.</p>') if ga else (
             '<p>Сейчас сайт <strong>не ставит аналитических, рекламных и следящих cookie</strong>, поэтому баннера о cookie вы не увидите. '
             'Если мы добавим аналитику, сначала появится уведомление с равноценными кнопками «Разрешить» и «Отклонить», и до вашего ответа ничего не загрузится.</p>')
    return f'''
<p class="upd">Последнее обновление: {UPDATED[1]}</p>
<p class="note">Это перевод для удобства. При расхождениях действует <a href="../cookies.html">английская версия</a>.</p>
<p>Cookie — небольшие файлы, которые сайт сохраняет в браузере; localStorage — похожее хранилище внутри браузера. На этой странице перечислено
всё, что сохраняет foreignauto.shop, и зачем. Она дополняет нашу <a href="privacy.html">Политику конфиденциальности</a>.</p>
{state}
<h2>Что хранит сайт</h2>
{table}
<p>Мы не используем рекламные cookie, пиксели соцсетей, запись сессий и межсайтовое отслеживание. Шрифты загружаются с нашего сайта,
поэтому при открытии страницы в Google Fonts ничего не уходит. Google Карты, отзывы Google и Instagram открываются только по клику.</p>

<h2>Как изменить выбор</h2>
<p>Нажмите <a href="#privacy-choices" data-privacy-choices>Настройки конфиденциальности</a> внизу любой страницы. Если вы отзовёте согласие,
мы удалим аналитические cookie и перестанем загружать аналитику. Cookie и данные сайта также можно удалить в настройках браузера.</p>

<h2>Вопросы</h2>
{_contact(lang)}
'''


TITLES = {
    ('privacy', 'en'): ('Privacy Policy | Foreign Auto 5280', 'How Foreign Auto 5280 in Aurora, CO handles your information. We do not sell data or use tracking pixels.', 'Privacy Policy'),
    ('privacy', 'ru'): ('Политика конфиденциальности | Foreign Auto 5280', 'Как Foreign Auto 5280 в Авроре обращается с вашими данными. Мы не продаём данные и не используем пиксели отслеживания.', 'Политика конфиденциальности'),
    ('cookies', 'en'): ('Cookie Policy | Foreign Auto 5280', 'Every cookie and browser storage item foreignauto.shop uses, and how to change your choice.', 'Cookie Policy'),
    ('cookies', 'ru'): ('Политика cookie | Foreign Auto 5280', 'Какие cookie и данные браузера использует foreignauto.shop и как изменить выбор.', 'Политика cookie'),
}
