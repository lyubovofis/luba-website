/* lyubovpsy.com: unified GA4 (G-ZWF15D45V8) destination + lead-intent events.
   Prepared 2026-12-05, NOT deployed. A click expresses intent; it never confirms a booking or payment.
   Respects the site's own opt-out cookie (analytics_consent=false), like js/contact-intent.js. */
(function () {
    'use strict';
    if (window.__lyubovGa4Unified) return;
    window.__lyubovGa4Unified = true;

    var MAIN_ID = 'G-ZWF15D45V8';
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
    }
    // Pages already configured for MAIN_ID (homepage, quiz, ob-avtore, otzyvy) are left alone.
    var html = document.documentElement.innerHTML;
    if (html.indexOf("config', '" + MAIN_ID) === -1 && html.indexOf('config", "' + MAIN_ID) === -1) {
        window.gtag('config', MAIN_ID);
    }

    function optedOut() { return /(?:^|;\s*)analytics_consent=false(?:;|$)/.test(document.cookie); }
    function placement(el) {
        var s = el.closest('[data-contact-placement], section, aside, header, footer');
        return (s && (s.getAttribute('data-contact-placement') || s.id || s.tagName.toLowerCase())) || 'page';
    }
    function send(name, params) {
        if (optedOut()) return;
        params.page_path = window.location.pathname;
        window.gtag('event', name, params);
    }

    document.addEventListener('click', function (event) {
        var a = event.target.closest && event.target.closest('a[href]');
        if (!a) return;
        var href = a.getAttribute('href') || '';
        var url;
        try { url = new URL(a.href, window.location.href); } catch (_) { return; }
        var where = placement(a);
        var text = '';
        try { text = decodeURIComponent(url.search).toLowerCase(); } catch (_) { text = ''; }
        text += ' ' + (a.textContent || '').toLowerCase();
        var isBooking = /записат|запис|консультац|book|запиш/.test(text);

        if (url.protocol === 'tel:') { send('phone_click', { button_location: where }); return; }
        if (url.protocol === 'mailto:') { send('email_click', { button_location: where }); return; }

        var channel = null;
        if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') channel = 'whatsapp';
        if (url.hostname === 't.me') channel = 'telegram';
        if (!channel) return;
        // contact-intent.js (32 pages) already sends contact_intent; do not double count there.
        if (!window.__lyubovContactIntent) {
            send('contact_intent', { contact_channel: channel, button_location: where });
        }
        if (isBooking) send('booking_click', { contact_channel: channel, button_location: where });
    }, true);

    // Any real <form> (none on the site today; future contact form) -> form_submit_lead.
    document.addEventListener('submit', function (event) {
        var f = event.target;
        if (!f || f.tagName !== 'FORM') return;
        send('form_submit_lead', { form_id: f.id || f.getAttribute('name') || 'form', button_location: placement(f) });
    }, true);
}());
