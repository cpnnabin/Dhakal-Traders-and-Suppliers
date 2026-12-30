import React from 'react';
import dhakalLogo from '../../../assets/dhakal-logo.png';
import CopyButton from '../ui/copyButton.jsx';

/**
 * Refined 4-column Academic Navy (`#003371`) Corporate Footer with CTA strip,
 * inline SVG icons, structured navigation, hub hours, and Back-to-Top control.
 */
export default function SiteFooter({ brand, lang, navigateTo }) {
  const t = (ne, en) => (lang === 'en' ? en : ne);
  const year = new Date().getFullYear();

  const primaryPhone = brand.phones?.[0] || '+977-9857823400';
  const waDigits = String(primaryPhone).replace(/\D/g, '').slice(-10);
  const waUrl = `https://wa.me/977${waDigits}?text=${encodeURIComponent(
    t(
      'नमस्ते ढकाल ट्रेडर्स, मलाई उत्पादन र थोक मूल्यबारे जानकारी चाहिएको थियो।',
      'Namaste Dhakal Traders, I would like to inquire about products and wholesale rates.',
    ),
  )}`;

  const go = (e, href) => {
    if (!navigateTo || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    e.preventDefault();
    navigateTo(href);
  };

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="gss-footer">
      <div className="gss-container">
        {/* Main 4-Column Grid */}
        <div className="gss-footer-grid">
          {/* Column 1: Brand & Heritage */}
          <div className="gss-footer-col-brand">
            <div className="gss-footer-brand">
              <img src={dhakalLogo} alt={brand.shortEn} />
              <div>
                <strong>{t(brand.nameNe, brand.nameEn)}</strong>
                <span className="gss-footer-sub">
                  {t('वि.सं. २०६२ · बागचौर, सल्यान', 'EST. 2062 B.S. · Bagchaur, Salyan')}
                </span>
              </div>
            </div>
            <p className="gss-footer-desc">
              {t(
                'वि.सं. २०६२ देखि बागचौर, सल्यानमा जडीबुटी संकलन, टिमुर व्यापार, कृषि सामग्री र दैनिक उपभोग्य वस्तुहरूको भरपर्दो आपूर्ति।',
                'Trusted wholesale and retail partner in Bagchaur, Salyan for medicinal herbs, Timur trade, agricultural inputs, and daily essentials since 2062 B.S.',
              )}
            </p>
            <div className="gss-footer-trust">
              <span>✓ {t('स्वच्छ तौल', 'Honest Weight')}</span>
              <span>✓ {t('प्रत्यक्ष किसान संकलन', 'Direct Sourcing')}</span>
            </div>
            <div className="gss-footer-socials">
              <a href={brand.facebookUrl} target="_blank" rel="noopener noreferrer" className="gss-social-btn" aria-label="Facebook" title="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.8-.1-1.6-.2-2.4-.2-2.4 0-4 1.5-4 4.1V11H7.6v3h2.7v8h3.2z" />
                </svg>
              </a>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="gss-social-btn" aria-label="WhatsApp" title="WhatsApp">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
                </svg>
              </a>
              <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="gss-social-btn" aria-label="Google Maps" title="Google Maps">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </a>
              <a href={`mailto:${brand.email}`} className="gss-social-btn" aria-label="Email" title="Email">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
              <a href={`tel:${primaryPhone}`} className="gss-social-btn" aria-label="Call" title="Call">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h3>{t('हाम्रो बारेमा', 'About Us')}</h3>
            <div className="gss-footer-links">
              <a href="/" onClick={(e) => go(e, '/')}>{t('गृहपृष्ठ', 'Home')}</a>
              <a href="/about-us/introduction" onClick={(e) => go(e, '/about-us/introduction')}>{t('परिचय', 'Introduction')}</a>
              <a href="/about-us/history" onClick={(e) => go(e, '/about-us/history')}>{t('हाम्रो इतिहास', 'Our History')}</a>
              <a href="/about-us/mission-vision" onClick={(e) => go(e, '/about-us/mission-vision')}>{t('मिशन र दृष्टि', 'Mission & Vision')}</a>
              <a href="/chairman" onClick={(e) => go(e, '/chairman')}>{t('प्रोप्राइटरको सन्देश', 'Message from Proprietor')}</a>
              <a href="/about-us/staff" onClick={(e) => go(e, '/about-us/staff')}>{t('हाम्रो टोली', 'Our Staff')}</a>
              <a href="/news-events" onClick={(e) => go(e, '/news-events')}>{t('समाचार र कार्यक्रम', 'News & Events')}</a>
              <a href="/gallery" onClick={(e) => go(e, '/gallery')}>{t('फोटो ग्यालेरी', 'Gallery')}</a>
              <a href="/careers" onClick={(e) => go(e, '/careers')}>{t('करियर अवसर', 'Careers')}</a>
            </div>
          </div>

          {/* Column 3: Trade & Store */}
          <div>
            <h3>{t('सुविधा तथा स्टोर', 'Facilities & Store')}</h3>
            <div className="gss-footer-links">
              <a href="/facilities/daily-agricultural-supplies" onClick={(e) => go(e, '/facilities/daily-agricultural-supplies')}>{t('दैनिक तथा कृषि सामग्री', 'Daily & Agricultural Supplies')}</a>
              <a href="/facilities/herb-collection" onClick={(e) => go(e, '/facilities/herb-collection')}>{t('जडीबुटी संकलन', 'Herb Collection')}</a>
              <a href="/facilities/timur-trade" onClick={(e) => go(e, '/facilities/timur-trade')}>{t('टिमुर व्यापार', 'Timur Trade')}</a>
              <a href="/facilities/wholesale-transport" onClick={(e) => go(e, '/facilities/wholesale-transport')}>{t('थोक तथा ढुवानी', 'Wholesale & Transport')}</a>
              <a href="/shop" onClick={(e) => go(e, '/shop')}>{t('अनलाइन स्टोर', 'Shop')}</a>
              <a href="/timur" onClick={(e) => go(e, '/timur')}>{t('सल्यानी टिमुर', 'Salyan Timbur')}</a>
              <a href="/timur-achar" onClick={(e) => go(e, '/timur-achar')}>{t('टिमुरको अचार', 'Timbur ko Aachar')}</a>
              <a href="/kiwi" onClick={(e) => go(e, '/kiwi')}>{t('बथान कीवी खेती', 'Salyan Kiwi')}</a>
              <a href="/aalu" onClick={(e) => go(e, '/aalu')}>{t('बथान–बागचौरको आलु', 'Salyan Aalu')}</a>
              <a href="/suntala" onClick={(e) => go(e, '/suntala')}>{t('सल्यानको सुन्तला', 'Bagchaur Suntala')}</a>
              <a href="/contact" onClick={(e) => go(e, '/contact')}>{t('सोधपुछ र कोटेशन', 'Contact & Quote')}</a>
            </div>
          </div>

          {/* Column 4: Contact & Hours */}
          <div>
            <h3>{t('सम्पर्क र समय', 'Contact & Hours')}</h3>
            <div className="gss-footer-contact-list">
              <a
                href={brand.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gss-footer-address"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{t(brand.addressNe, brand.addressEn)}</span>
              </a>

              <div className="gss-footer-copy-group">
                {brand.phones.map((phone) => (
                  <CopyButton
                    key={phone}
                    value={phone}
                    label={phone}
                    copyLabel={t('कपी', 'Copy')}
                    copiedLabel={t('कपी भयो', 'Copied')}
                  />
                ))}
                <CopyButton
                  value={brand.email}
                  label={brand.email}
                  copyLabel={t('कपी', 'Copy')}
                  copiedLabel={t('कपी भयो', 'Copied')}
                />
              </div>

              <div className="gss-footer-hours">
                <strong>{t('कार्यालय समय', 'Hub Hours')}</strong>
                <span>{t('आइत – शुक्र: बिहान ७:०० – बेलुका ७:००', 'Sun – Fri: 7:00 AM – 7:00 PM')}</span>
                <span>{t('शनिबार: फोन सम्पर्कमा उपलब्ध', 'Saturday: Available on call')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="gss-footer-bottom">
          <div className="gss-footer-bottom-meta">
            <span>
              © 2005–{year} {t(brand.nameNe, brand.nameEn)}. {t('सर्वाधिकार सुरक्षित।', 'All rights reserved.')}
            </span>
            <span className="gss-footer-dot">·</span>
            <span>{t(brand.registrationDateNe, brand.registrationDateEn)}</span>
          </div>
          <div className="gss-footer-bottom-right">
            <span>
              {t('निर्माण:', 'Developed by')}{' '}
              <a href="https://nabindhakal28.com.np" target="_blank" rel="noopener noreferrer">@cpnnabin</a>
            </span>
            <button type="button" className="gss-footer-top-btn" onClick={scrollTop} aria-label="Back to top">
              ↑ {t('माथि जानुहोस्', 'Top')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
