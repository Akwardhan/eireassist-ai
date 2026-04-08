import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './PropertyCard.css';

// ── Lead capture modal ────────────────────────────────────────────────────────
function LeadModal({ property, listingType, formatPrice, onClose }) {
  const { t } = useTranslation();
  const { title, price, location, isPremium, bedrooms, bathrooms, area, propertyType } = property;

  const propertyId = property._id || property.id;

  const [form, setForm]     = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverErr, setServerErr]   = useState('');

  const validate = () => {
    const e = {};
    if (!form.name.trim())                        e.name    = t('nameRequired');
    if (!form.email.trim())                       e.email   = t('emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = t('invalidEmail');
    if (form.phone && !/^[\d\s+\-()]{7,15}$/.test(form.phone)) e.phone = t('invalidPhone');
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    setSubmitting(true);
    setServerErr('');

    const payload = { name: form.name, email: form.email, phone: form.phone, propertyId };
    console.log('[LeadModal] Submitting lead:', payload);

    try {
      const res = await fetch('http://localhost:5000/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let data = {};
      try { data = await res.json(); } catch (_) {}
      console.log('[LeadModal] Response:', res.status, data);

      if (!res.ok) {
        setServerErr(data.message || `Server error (${res.status})`);
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch (err) {
      console.error('[LeadModal] Network error:', err.message);
      setServerErr('Cannot reach server. Is the backend running?');
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>

        {/* Close */}
        <button className="modal__close" onClick={onClose} aria-label={t('closeLabel')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {submitted ? (
          /* ── Success state ── */
          <div className="modal__success">
            <div className="modal__success-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h3>{t('enquirySentTitle')}</h3>
            <p>{t('enquirySentMsg', { name: form.name, title })}</p>
            <button className="modal__btn-done" onClick={onClose}>{t('done')}</button>
          </div>
        ) : (
          <>
            {/* ── Property summary ── */}
            <div className="modal__property">
              <div className="modal__property-info">
                <p className="modal__property-type">
                  {isPremium && <span className="modal__premium-tag">★ {t('premium')}</span>}
                  {propertyType} · {listingType === 'rent' ? t('forRent') : t('forSale')}
                </p>
                <h3 className="modal__property-title">{title}</h3>
                <p className="modal__property-location">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2ecc71" strokeWidth="2.5">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                    <circle cx="12" cy="9" r="2.5"/>
                  </svg>
                  {location}
                </p>
              </div>
              <div className="modal__property-price">
                <span className="modal__price-label">{t('price')}</span>
                <span className="modal__price">{formatPrice(price)}</span>
              </div>
            </div>

            {/* Specs row */}
            {(bedrooms || bathrooms || area) && (
              <div className="modal__specs">
                {bedrooms  && <span>🛏 {bedrooms} {t('bed')}</span>}
                {bathrooms && <span>🚿 {bathrooms} {t('bath')}</span>}
                {area      && <span>📐 {area} sqft</span>}
              </div>
            )}

            {/* ── Form ── */}
            <div className="modal__divider" />
            <p className="modal__form-heading">{t('interestedSend')}</p>

            <form className="modal__form" onSubmit={handleSubmit} noValidate>
              <div className="modal__row">
                <div className={`modal__field ${errors.name ? 'modal__field--error' : ''}`}>
                  <label>{t('fullName')}</label>
                  <input
                    name="name"
                    type="text"
                    placeholder={t('fullNamePlaceholder')}
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                  {errors.name && <span className="modal__error">{errors.name}</span>}
                </div>
                <div className={`modal__field ${errors.email ? 'modal__field--error' : ''}`}>
                  <label>{t('email')}</label>
                  <input
                    name="email"
                    type="email"
                    placeholder={t('emailPlaceholder')}
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                  {errors.email && <span className="modal__error">{errors.email}</span>}
                </div>
              </div>

              <div className={`modal__field ${errors.phone ? 'modal__field--error' : ''}`}>
                <label>{t('phoneNumber')} <span className="modal__optional">{t('optional')}</span></label>
                <input
                  name="phone"
                  type="tel"
                  placeholder={t('phonePlaceholder')}
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                />
                {errors.phone && <span className="modal__error">{errors.phone}</span>}
              </div>

              <div className="modal__field">
                <label>{t('message')} <span className="modal__optional">{t('optional')}</span></label>
                <textarea
                  name="message"
                  rows={3}
                  placeholder={t('messagePlaceholder', { title })}
                  value={form.message}
                  onChange={handleChange}
                />
              </div>

              {serverErr && <p className="modal__error" style={{ marginBottom: '0.5rem' }}>{serverErr}</p>}

              <button className="modal__btn-submit" type="submit" disabled={submitting}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                {submitting ? t('sending') : t('send')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// ── Property Card ─────────────────────────────────────────────────────────────
function PropertyCard({ property, listingType }) {
  const { t } = useTranslation();
  const { title, price, location, isPremium, bedrooms, bathrooms, area, image } = property;
  const [showModal, setShowModal] = useState(false);

  const formatPrice = (p) => {
    if (typeof p !== 'number') return p ?? '—';
    return '€' + p.toLocaleString('en-IE') + (listingType === 'rent' ? '/mo' : '');
  };

  const initials = title
    ? title.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
    : 'EH';

  return (
    <>
      <div className={`card ${isPremium ? 'card--premium' : ''}`}>

        {/* ── Image ── */}
        <div className="card__image">
          {image
            ? <img src={image} alt={title} className="card__img" />
            : (
              <div className="card__placeholder">
                <div className="card__placeholder-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" width="52" height="52">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                </div>
                <span className="card__placeholder-initials">{initials}</span>
              </div>
            )
          }

          <div className="card__image-overlay" />

          {isPremium && (
            <span className="badge badge--premium">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              {t('premium')}
            </span>
          )}

          <span className="card__listing-pill">
            {listingType === 'rent' ? t('forRent') : t('forSale')}
          </span>
        </div>

        {/* ── Body ── */}
        <div className="card__body">
          <h2 className="card__title">{title}</h2>

          <p className="card__location">
            <svg className="loc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            {location}
          </p>

          {(bedrooms || bathrooms || area) && (
            <div className="card__specs">
              {bedrooms && (
                <span className="spec">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14">
                    <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/>
                    <path d="M2 15h20"/>
                    <path d="M5 15v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>
                  </svg>
                  {bedrooms} {t('bed')}
                </span>
              )}
              {bathrooms && (
                <span className="spec">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14">
                    <path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>
                    <line x1="3" y1="12" x2="21" y2="12"/>
                  </svg>
                  {bathrooms} {t('bath')}
                </span>
              )}
              {area && (
                <span className="spec">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <path d="M3 9h18M9 21V9"/>
                  </svg>
                  {area} sqft
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="card__footer">
          <div className="card__price-block">
            <span className="card__price-label">{t('price')}</span>
            <span className="card__price">{formatPrice(price)}</span>
          </div>
          <button className="btn-view" onClick={() => setShowModal(true)}>
            {t('viewDetails')}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>

      </div>

      {/* ── Lead modal ── */}
      {showModal && (
        <LeadModal
          property={property}
          listingType={listingType}
          formatPrice={formatPrice}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}

export default PropertyCard;
