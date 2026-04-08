import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import './i18n';
import './EireChat.css';

// ── Static welcome text for initial render (before i18n hydrates) ─────────────
const INITIAL_MESSAGES = [{
  id: 1,
  role: 'bot',
  text: "Hi, I'm **EireAssist AI** 👋 — your EireHome Assistant.\n\nWhat kind of property are you looking for?",
}];

// ── FAQs ──────────────────────────────────────────────────────────────────────
const FAQS = [
  { label: '3BHK for sale in Dublin',       query: '3BHK for sale in Dublin' },
  { label: '2BHK to rent in Dublin',        query: '2BHK to rent in Dublin' },
  { label: 'Premium properties for sale',   query: 'premium properties for sale' },
  { label: 'Non-premium rentals in Dublin', query: 'non-premium for rent in Dublin' },
  { label: 'Studio to rent in Cork',        query: 'studio to rent in Cork' },
  { label: '3BHK for sale in Bray',         query: '3BHK for sale in Bray' },
];

// ── Typo correction map ───────────────────────────────────────────────────────
const TYPO_MAP = {
  dubliin: 'dublin', dubln: 'dublin', dubli: 'dublin', dublinn: 'dublin',
  galvay: 'galway', galway: 'galway', galwya: 'galway',
  crok: 'cork', ckork: 'cork',
  limrik: 'limerick', limerik: 'limerick',
  wterford: 'waterford', waterfrod: 'waterford',
  proerty: 'property', propety: 'property', propery: 'property',
  sal: 'sale', slae: 'sale', salee: 'sale',
  rentl: 'rent', rnet: 'rent', retnt: 'rent',
  buyin: 'buy', byu: 'buy',
  premim: 'premium', premuim: 'premium', premum: 'premium',
  stuido: 'studio', stdudio: 'studio',
};

// ── Known Irish cities/towns ──────────────────────────────────────────────────
const KNOWN_LOCATIONS = [
  'dublin', 'cork', 'galway', 'limerick', 'waterford',
  'kilkenny', 'wexford', 'drogheda', 'dundalk', 'swords',
  'bray', 'navan', 'ennis', 'tralee', 'carlow',
  'naas', 'athlone', 'portlaoise', 'mullingar', 'clonmel',
  'ballina', 'letterkenny', 'sligo', 'tullamore', 'killarney',
  'arklow', 'cobh', 'castlebar', 'ashbourne', 'celbridge',
  'leixlip', 'greystones', 'malahide', 'howth', 'blanchardstown',
];

// ── Normalize & correct input ─────────────────────────────────────────────────
function normalizeInput(text) {
  // Lowercase + collapse whitespace
  let normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();
  // Apply typo corrections word by word
  normalized = normalized
    .split(' ')
    .map(word => TYPO_MAP[word] ?? word)
    .join(' ');
  return normalized;
}

// ── Query parser ──────────────────────────────────────────────────────────────
function parseQuery(text) {
  const lower = normalizeInput(text);

  let listingType = '';
  if (/\b(rent|renting|for rent|to rent)\b/.test(lower))       listingType = 'rent';
  else if (/\b(buy|sale|for sale|to buy|buying)\b/.test(lower)) listingType = 'sale';

  let propertyType = '';
  if      (/\bstudio\b/.test(lower))                          propertyType = 'Studio';
  else if (/\b1[\s-]*(bhk|bed(room)?s?)\b/.test(lower))      propertyType = '1BHK';
  else if (/\b2[\s-]*(bhk|bed(room)?s?)\b/.test(lower))      propertyType = '2BHK';
  else if (/\b3[\s-]*(bhk|bed(room)?s?)\b/.test(lower))      propertyType = '3BHK';
  else if (/\b4[\s-]*(bhk|bed(room)?s?)\b/.test(lower))      propertyType = '4BHK';
  else if (/\b5[\s-]*(bhk|bed(room)?s?)\b/.test(lower))      propertyType = '5BHK';
  else if (/\bpenthouse\b/.test(lower))                       propertyType = 'Penthouse';
  else if (/\bcottage\b/.test(lower))                         propertyType = 'Cottage';

  let isPremiumText = '';
  if (/\b(non[\s-]?premium|not\s+premium|standard|non\s+luxury)\b/.test(lower)) {
    isPremiumText = 'false';
  } else if (/\b(premium|luxury)\b/.test(lower)) {
    isPremiumText = 'true';
  }

  // ── Location: known cities first, then preposition fallback ──
  let location = '';
  const words = lower.split(/\s+/);
  for (const city of KNOWN_LOCATIONS) {
    // match multi-word cities too (e.g. "dún laoghaire" — single-word ones here)
    if (words.includes(city)) {
      location = city;
      break;
    }
  }
  if (!location) {
    const inMatch = lower.match(/\b(?:in|at|near)\s+([a-z][a-z\s]{1,20}?)(?:\s*$|\s+(?:under|below|for|with|and|between|\d))/);
    if (inMatch) {
      location = inMatch[1].trim();
    } else {
      const endMatch = lower.match(/\b(?:in|at|near)\s+([a-z][a-z\s]{1,20}?)$/);
      if (endMatch) location = endMatch[1].trim();
    }
  }

  // ── Budget: between X and Y  |  under/below X  |  bare number with k/m ──
  let budget = '';
  const betweenMatch = lower.match(
    /between\s*[€£]?\s*([\d,.]+)\s*(k|m)?\s*(?:and|to|-)\s*[€£]?\s*([\d,.]+)\s*(k|m)?/i
  );
  if (betweenMatch) {
    const toVal = (n, u) => {
      let v = parseFloat(n.replace(/,/g, ''));
      if ((u || '').toLowerCase() === 'k') v *= 1000;
      if ((u || '').toLowerCase() === 'm') v *= 1000000;
      return v;
    };
    budget = `${toVal(betweenMatch[1], betweenMatch[2])}-${toVal(betweenMatch[3], betweenMatch[4])}`;
  } else {
    const capMatch = lower.match(
      /(?:under|below|max|up to|upto|less than|<)\s*[€£]?\s*([\d,.]+)\s*(k|m)?/i
    );
    if (capMatch) {
      let val = parseFloat(capMatch[1].replace(/,/g, ''));
      const unit = (capMatch[2] || '').toLowerCase();
      if (unit === 'k') val *= 1000;
      if (unit === 'm') val *= 1000000;
      budget = String(val);
    } else {
      // bare "300k" or "1.2m" anywhere in the text
      const bareMatch = lower.match(/\b[€£]?([\d,.]+)\s*(k|m)\b/i);
      if (bareMatch) {
        let val = parseFloat(bareMatch[1].replace(/,/g, ''));
        const unit = bareMatch[2].toLowerCase();
        if (unit === 'k') val *= 1000;
        if (unit === 'm') val *= 1000000;
        budget = String(val);
      }
    }
  }

  console.log('[parseQuery]', { lower, listingType, propertyType, isPremiumText, location, budget });
  return { listingType, propertyType, isPremiumText, location, budget };
}

// ── Natural-language response helpers ────────────────────────────────────────
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function fmtBudget(n) {
  if (n >= 1_000_000) return `€${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (n >= 1_000)     return `€${Math.round(n / 1_000)}k`;
  return `€${n.toLocaleString('en-IE')}`;
}

function buildSuccessText(merged, premiumFilter, parseFailed) {
  if (parseFailed) return null; // caller uses bestMatches key

  let sentence = 'Here are some';

  if (merged.isPremiumText === 'true' || premiumFilter === 'premium') sentence += ' premium';
  else if (merged.isPremiumText === 'false' || premiumFilter === 'standard') sentence += ' non-premium';

  if (merged.propertyType) sentence += ` ${merged.propertyType}`;

  if (merged.listingType === 'rent')      sentence += ' properties for rent';
  else if (merged.listingType === 'sale') sentence += ' properties for sale';
  else                                    sentence += ' properties';

  sentence += ' I found';

  if (merged.location) sentence += ` in **${capitalize(merged.location)}**`;

  if (merged.budget) {
    if (merged.budget.includes('-')) {
      const [lo, hi] = merged.budget.split('-').map(Number);
      sentence += ` between **${fmtBudget(lo)}** and **${fmtBudget(hi)}**`;
    } else {
      sentence += ` under **${fmtBudget(Number(merged.budget))}**`;
    }
  }

  return sentence + ':';
}

// ── Build API query string ────────────────────────────────────────────────────
function buildChatQuery(parsed, premiumFilter) {
  const q = new URLSearchParams();
  if (parsed.listingType)  q.set('listingType', parsed.listingType);
  if (parsed.location)     q.set('location', parsed.location);
  if (parsed.budget)       q.set('budget', parsed.budget);
  if (parsed.propertyType) q.set('propertyType', parsed.propertyType);

  const isPremiumVal = parsed.isPremiumText !== ''
    ? parsed.isPremiumText
    : premiumFilter === 'premium' ? 'true'
    : premiumFilter === 'standard' ? 'false'
    : '';

  if (isPremiumVal !== '') q.set('isPremium', isPremiumVal);

  return q.toString() ? `?${q.toString()}` : '';
}

// ── Merge fresh parse with previous context ───────────────────────────────────
function mergeWithContext(fresh, context) {
  if (!context) return fresh;
  return {
    listingType:   fresh.listingType   || context.listingType,
    location:      fresh.location      || context.location,
    budget:        fresh.budget        || context.budget,
    propertyType:  fresh.propertyType  || context.propertyType,
    isPremiumText: fresh.isPremiumText !== '' ? fresh.isPremiumText : context.isPremiumText,
  };
}

function contextNote(fresh, context) {
  if (!context) return '';
  const parts = [];
  if (!fresh.location      && context.location)      parts.push(`📍 ${context.location}`);
  if (!fresh.listingType   && context.listingType)   parts.push(`🏷 ${context.listingType}`);
  if (!fresh.propertyType  && context.propertyType)  parts.push(`🏠 ${context.propertyType}`);
  if (!fresh.budget        && context.budget)        parts.push(`💶 budget ${context.budget}`);
  return parts.length ? `\n*(Using ${parts.join(', ')} from your previous search)*` : '';
}

// ── Session helpers ───────────────────────────────────────────────────────────
const SESSION_KEY = 'eh_session';
function getSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    // Invalidate sessions that predate the name field (stale format)
    if (!s || !s.name || !s.email) { sessionStorage.removeItem(SESSION_KEY); return null; }
    return s;
  } catch { return null; }
}
function saveSession(data) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(data)); }
function clearSession()    { sessionStorage.removeItem(SESSION_KEY); }

// ── Validators ────────────────────────────────────────────────────────────────
function isGmail(email) {
  return /^[a-zA-Z0-9._%+\-]+@gmail\.com$/i.test(email.trim());
}

function isIrishPhone(raw) {
  // Strip spaces, dashes, dots, parens, plus sign
  const p = raw.replace(/[\s\-().+]/g, '');
  // Accept any Irish-format number:
  //   353XXXXXXXX  (country code without +, 9 digits after)
  //   0XXXXXXXXX   (local format, 9–10 digits total)
  return /^(353\d{7,9}|0\d{8,9})$/.test(p);
}

// ── Format price ──────────────────────────────────────────────────────────────
function fmt(price, listing) {
  if (typeof price !== 'number') return price ?? '—';
  return '€' + price.toLocaleString('en-IE') + (listing === 'rent' ? '/mo' : '');
}

// ── Recently Viewed mini card ─────────────────────────────────────────────────
function RecentCard({ property }) {
  const { title, location, price, listing, isPremium, propertyType } = property;
  const initials = title ? title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() : 'EH';

  return (
    <div className="recent-card">
      <div className="recent-card__img">
        {property.image
          ? <img src={property.image} alt={title} />
          : <span>{initials}</span>
        }
        {isPremium && <span className="recent-card__premium">★</span>}
      </div>
      <div className="recent-card__body">
        <p className="recent-card__title">{title}</p>
        <p className="recent-card__meta">
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#2ecc71" strokeWidth="2.5">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>
          {location}
        </p>
        <p className="recent-card__price">{fmt(price, listing)}</p>
        {propertyType && <span className="recent-card__type">{propertyType}</span>}
      </div>
    </div>
  );
}

// ── Compact chat card ─────────────────────────────────────────────────────────
function ChatCard({ property, listing, onView, apiUrl }) {
  const { t } = useTranslation();
  const { title, price, location, isPremium, bedrooms, bathrooms, area, propertyType, image } = property;
  // Stringify so MongoDB ObjectId objects serialize correctly
  const propertyId = String(property._id || property.id || '');
  const initials = title ? title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() : 'EH';

  // 'idle' | 'login' | 'enquiry'
  const [step,        setStep]        = useState('idle');
  const [session,     setSessionState] = useState(getSession);

  // Login form
  const [loginFields, setLoginFields] = useState({ name: '', email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});

  // Enquiry form  (name + email come from session — only phone & message needed)
  const [fields,  setFields]  = useState({ phone: '', message: '' });
  const [errors,  setErrors]  = useState({});
  const [status,  setStatus]  = useState('idle');
  const [errMsg,  setErrMsg]  = useState('');

  /* ── Handlers: login ── */
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginFields(prev => ({ ...prev, [name]: value }));
    if (loginErrors[name]) setLoginErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateLogin = () => {
    const e = {};
    if (!loginFields.name.trim())         e.name     = t('nameRequired');
    if (!loginFields.email.trim())        e.email    = t('emailRequired');
    else if (!isGmail(loginFields.email)) e.email    = t('gmailOnly');
    if (!loginFields.password)            e.password = t('passwordRequired');
    else if (loginFields.password.length < 8)        e.password = t('passwordWeak');
    else if (!/\d/.test(loginFields.password))       e.password = t('passwordWeak');
    return e;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const errs = validateLogin();
    if (Object.keys(errs).length) { setLoginErrors(errs); return; }
    const s = {
      name:  loginFields.name.trim(),
      email: loginFields.email.trim().toLowerCase(),
    };
    saveSession(s);
    setSessionState(s);
    setStep('enquiry');
  };

  /* ── Handlers: enquiry ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFields(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!fields.phone.trim())             e.phone   = t('phoneRequired');
    else if (!isIrishPhone(fields.phone)) e.phone   = t('invalidIrishPhone');
    if (!fields.message.trim())           e.message = t('messageRequired');
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus('submitting');
    setErrMsg('');

    const payload = {
      name:       session?.name  || '',
      email:      session?.email || '',
      phone:      fields.phone.trim(),
      message:    fields.message.trim(),
      propertyId: propertyId,
    };
    console.log('[ContactAgent] Payload →', payload);

    try {
      const res = await fetch(`${apiUrl}/api/lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let data = {};
      try { data = await res.json(); } catch (_) {}
      console.log('[ContactAgent] Response:', res.status, data);
      if (!res.ok) { setErrMsg(data.message || `Server error (${res.status})`); setStatus('error'); return; }
      setStatus('success');
    } catch (err) {
      console.error('[ContactAgent] Network error:', err.message);
      setErrMsg('Cannot reach server. Is the backend running?');
      setStatus('error');
    }
  };

  const openForm = () => {
    onView?.(property, listing);
    setStep(session ? 'enquiry' : 'login');
  };

  const closeForm = () => {
    setStep('idle');
    setStatus('idle');
    setFields({ phone: '', message: '' });
    setErrors({});
    setErrMsg('');
    setLoginErrors({});
  };

  const CloseBtn = () => (
    <button className="chat-lead-form__close" onClick={closeForm} type="button">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
  );

  return (
    <div className="chat-card-wrap">
      {/* ── Property card ── */}
      <div className="chat-card">
        <div className="chat-card__img">
          {image
            ? <img src={image} alt={title} />
            : <div className="chat-card__placeholder">{initials}</div>
          }
          {isPremium && <span className="chat-card__premium">{t('premiumBadge')}</span>}
        </div>
        <div className="chat-card__body">
          <p className="chat-card__title">{title}</p>
          <p className="chat-card__location">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2ecc71" strokeWidth="2.5">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            {location}
          </p>
          <div className="chat-card__footer">
            <span className="chat-card__price">{fmt(price, listing)}</span>
            <div className="chat-card__specs">
              {bedrooms > 0 && <span>{bedrooms} bd</span>}
              {bathrooms    && <span>{bathrooms} ba</span>}
              {area         && <span>{area} sqft</span>}
              {propertyType && <span>{propertyType}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* ── Contact button ── */}
      {step === 'idle' && (
        <button className="chat-card__contact-btn" onClick={openForm}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
          </svg>
          {t('contactAgent')}
        </button>
      )}

      {/* ── Login gate ── */}
      {step === 'login' && (
        <div className="chat-lead-form">
          <div className="chat-lead-form__header">
            <div>
              <p className="chat-lead-form__title">{t('loginTitle')}</p>
              <p className="chat-lead-login-hint">{t('loginHint')}</p>
            </div>
            <CloseBtn />
          </div>
          <form className="chat-lead-form__fields" onSubmit={handleLogin} noValidate>
            <div className={`chat-lead-field ${loginErrors.name ? 'chat-lead-field--err' : ''}`}>
              <label className="chat-lead-label">{t('fullNameLabel')} <span className="ec-req">*</span></label>
              <input name="name" type="text" placeholder={t('fullNamePlaceholder')}
                value={loginFields.name} onChange={handleLoginChange} autoComplete="name" />
              {loginErrors.name && <span>{loginErrors.name}</span>}
            </div>
            <div className={`chat-lead-field ${loginErrors.email ? 'chat-lead-field--err' : ''}`}>
              <label className="chat-lead-label">{t('loginEmail')} <span className="ec-req">*</span></label>
              <input name="email" type="email" placeholder="you@gmail.com"
                value={loginFields.email} onChange={handleLoginChange} autoComplete="email" />
              {loginErrors.email && <span>{loginErrors.email}</span>}
            </div>
            <div className={`chat-lead-field ${loginErrors.password ? 'chat-lead-field--err' : ''}`}>
              <label className="chat-lead-label">{t('loginPassword')} <span className="ec-req">*</span></label>
              <input name="password" type="password" placeholder={t('loginPasswordHint')}
                value={loginFields.password} onChange={handleLoginChange} autoComplete="current-password" />
              {loginErrors.password && <span>{loginErrors.password}</span>}
            </div>
            <button className="chat-lead-form__submit" type="submit">
              {t('loginContinue')}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* ── Enquiry form ── */}
      {step === 'enquiry' && (
        <div className="chat-lead-form">
          {status === 'success' ? (
            <div className="chat-lead-success">
              <div className="chat-lead-success__icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <div>
                <p className="chat-lead-success__title">{t('enquirySent')}</p>
                <p className="chat-lead-success__sub">{t('enquirySub')}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="chat-lead-form__header">
                <p className="chat-lead-form__title">{t('contactTitle')}</p>
                <CloseBtn />
              </div>

              {/* Prefilled user info banner */}
              <div className="chat-lead-user-banner">
                <div className="chat-lead-user-avatar">
                  {session?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="chat-lead-user-info">
                  <span className="chat-lead-user-name">{session?.name}</span>
                  <span className="chat-lead-user-email">{session?.email}</span>
                </div>
              </div>

              <form className="chat-lead-form__fields" onSubmit={handleSubmit} noValidate>
                {/* Phone */}
                <div className={`chat-lead-field ${errors.phone ? 'chat-lead-field--err' : ''}`}>
                  <label className="chat-lead-label">{t('phoneLabel')} <span className="ec-req">*</span></label>
                  <input name="phone" type="tel" placeholder={t('phonePlaceholder')}
                    value={fields.phone} onChange={handleChange} autoComplete="tel" />
                  {errors.phone && <span>{errors.phone}</span>}
                </div>

                {/* Message */}
                <div className={`chat-lead-field ${errors.message ? 'chat-lead-field--err' : ''}`}>
                  <label className="chat-lead-label">{t('messageLabel')} <span className="ec-req">*</span></label>
                  <textarea name="message" rows={3}
                    placeholder={t('messagePlaceholder', { title })}
                    value={fields.message} onChange={handleChange} />
                  {errors.message && <span>{errors.message}</span>}
                </div>

                {status === 'error' && (
                  <p className="chat-lead-form__error">{errMsg || 'Something went wrong. Please try again.'}</p>
                )}

                <button className="chat-lead-form__submit" type="submit" disabled={status === 'submitting'}>
                  {status === 'submitting' ? <span className="chat-lead-spinner" /> : (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                  )}
                  {status === 'submitting' ? t('sending') : t('send')}
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="ec-msg ec-msg--bot">
      <div className="ec-msg__avatar">EH</div>
      <div className="ec-msg__bubble ec-msg__bubble--typing">
        <span className="ec-typing-label">EireAssist is typing</span>
        <span /><span /><span />
      </div>
    </div>
  );
}

// ── FAQ chips ─────────────────────────────────────────────────────────────────
function FaqChips({ onSelect }) {
  const { t } = useTranslation();
  return (
    <div className="chat-suggestions">
      <p className="chat-suggestions__label">{t('tryOne')}</p>
      {FAQS.map((faq) => (
        <button key={faq.query} className="ec-suggestion" onClick={() => onSelect(faq.query)}>
          {faq.label}
        </button>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
function EireAssistChat({ apiUrl = 'http://localhost:5000', theme }) {
  const { t, i18n } = useTranslation();

  const [open, setOpen]                             = useState(false);
  const [input, setInput]                           = useState('');
  const [premiumFilter, setPremiumFilter]           = useState('all');
  const [lastParsed, setLastParsed]                 = useState(null);
  const [showFaqs, setShowFaqs]                     = useState(true);
  const [messages, setMessages]                     = useState(INITIAL_MESSAGES);
  const [typing, setTyping]                         = useState(false);
  const [recentlyViewed, setRecentlyViewed]         = useState([]);
  const [showRecentlyViewed, setShowRecentlyViewed] = useState(false);

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const resetTimer = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  // Update welcome message whenever language changes (only if chat is fresh)
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1) {
        return [{ ...prev[0], text: t('welcome') }];
      }
      return prev;
    });
  }, [i18n.language]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Shared: reset chat state ──
  const resetChatState = useCallback(() => {
    setMessages([{ id: Date.now(), role: 'bot', text: t('welcome') }]);
    setPremiumFilter('all');
    setLastParsed(null);
    setShowFaqs(true);
    setInput('');
    setTyping(false);
  }, [t]);

  // ── Reset button: reset chat + reveal recently viewed ──
  const handleReset = useCallback(() => {
    resetChatState();
    setShowRecentlyViewed(true);
  }, [resetChatState]);

  // ── Close: animate out, reset chat, hide recently viewed ──
  const handleClose = useCallback(() => {
    setOpen(false);
    resetTimer.current = setTimeout(() => {
      resetChatState();
      setShowRecentlyViewed(false);
    }, 320);
  }, [resetChatState]);

  // ── FAB toggle ──
  const handleToggle = useCallback(() => {
    if (open) {
      handleClose();
    } else {
      if (resetTimer.current) {
        clearTimeout(resetTimer.current);
        resetTimer.current = null;
      }
      setOpen(true);
    }
  }, [open, handleClose]);

  // ── Track recently viewed ──
  const handleViewProperty = useCallback((property, listing) => {
    setRecentlyViewed(prev => {
      const id = property._id || property.id;
      const filtered = prev.filter(p => (p._id || p.id) !== id);
      return [{ ...property, listing }, ...filtered].slice(0, 3);
    });
  }, []);

  const addMessage = (msg) =>
    setMessages((prev) => [...prev, { id: Date.now() + Math.random(), ...msg }]);

  const expandMessage = useCallback((msgId) => {
    setMessages(prev => prev.map(m =>
      m.id === msgId ? { ...m, visibleCount: (m.visibleCount || 5) + 5 } : m
    ));
  }, []);

  const applyFilter = async (newFilter) => {
    setPremiumFilter(newFilter);
    if (!lastParsed) return;
    setShowFaqs(false);
    setTyping(true);

    try {
      const res = await fetch(
        `${apiUrl}/api/properties${buildChatQuery({ ...lastParsed, isPremiumText: '' }, newFilter)}`
      );
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      const results = Array.isArray(data) ? data : data.properties ?? data.data ?? [];

      await new Promise(r => setTimeout(r, 900));
      setTyping(false);

      const filterLabel = newFilter === 'premium' ? t('premiumOnly')
        : newFilter === 'standard' ? t('nonPremium')
        : t('all');

      if (results.length === 0) {
        const noResultMsg = newFilter === 'premium' ? t('noPremium')
          : newFilter === 'standard' ? t('noStandard')
          : t('noResults');
        addMessage({ role: 'bot', text: noResultMsg, noResults: true });
        setShowFaqs(true);
      } else {
        const typeWord  = lastParsed.listingType === 'rent' ? t('rental') : t('sale');
        const countWord = results.length === 1 ? t('property') : t('properties');
        addMessage({
          role: 'bot',
          text: `${t('showing')} **${filterLabel}** listings — ${t('found')} **${results.length} ${typeWord} ${countWord}**:`,
          allCards: results,
          visibleCount: 5,
          listing: lastParsed.listingType,
        });
        setShowFaqs(false);
      }
    } catch {
      setTyping(false);
      addMessage({ role: 'bot', text: t('noReconnect') });
    }
  };

  const handleSend = async (text) => {
    const query = (text || input).trim();
    if (!query) return;
    setInput('');
    setShowFaqs(false);

    addMessage({ role: 'user', text: query });
    setTyping(true);

    console.log('Query:', query);
    const freshParsed = parseQuery(query);
    const merged      = mergeWithContext(freshParsed, lastParsed);
    const note        = contextNote(freshParsed, lastParsed);

    const parseFailed = !merged.listingType && !merged.location &&
                        !merged.budget && !merged.propertyType &&
                        merged.isPremiumText === '';

    setLastParsed(parseFailed ? null : merged);

    try {
      const qs = parseFailed ? '' : buildChatQuery(merged, premiumFilter);
      const res = await fetch(`${apiUrl}/api/properties${qs}`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      const results = Array.isArray(data) ? data : data.properties ?? data.data ?? [];

      // If no results and the query was specific, silently fetch similar options
      // while the typing indicator is still visible — no extra perceived wait.
      let fallbackResults = [];
      if (results.length === 0 && !parseFailed) {
        try {
          const fbRes = await fetch(`${apiUrl}/api/properties`);
          if (fbRes.ok) {
            const fbData = await fbRes.json();
            fallbackResults = Array.isArray(fbData)
              ? fbData
              : fbData.properties ?? fbData.data ?? [];
          }
        } catch (_) { /* silently ignore */ }
      }

      await new Promise(r => setTimeout(r, 1200));
      setTyping(false);

      if (results.length === 0) {
        if (fallbackResults.length > 0) {
          addMessage({
            role: 'bot',
            text: t('noExactMatches'),
            allCards: fallbackResults,
            visibleCount: 5,
            listing: '',
          });
        } else {
          const noResultMsg = premiumFilter === 'premium' ? t('noPremium')
            : premiumFilter === 'standard' ? t('noStandard')
            : t('noResults');
          addMessage({ role: 'bot', text: noResultMsg, noResults: true });
          setShowFaqs(true);
        }
      } else {
        const naturalText = buildSuccessText(merged, premiumFilter, parseFailed);
        const summaryText = naturalText
          ? `${naturalText}${note}`
          : `**${t('bestMatches')}**:`;
        addMessage({
          role: 'bot',
          text: summaryText,
          allCards: results,
          visibleCount: 5,
          listing: merged.listingType,
        });
        setShowFaqs(false);
      }
    } catch {
      setTyping(false);
      addMessage({ role: 'bot', text: t('noConnect') });
    }
  };

  const handleFaqSelect = (query) => {
    setPremiumFilter('all');
    handleSend(query);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderText = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\n)/g);
    return parts.map((part, i) => {
      if (part === '\n') return <br key={i} />;
      if (part.startsWith('**') && part.endsWith('**'))
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith('*') && part.endsWith('*'))
        return <em key={i}>{part.slice(1, -1)}</em>;
      return part;
    });
  };

  const isFresh = messages.length === 1;

  // Merge theme overrides (CSS custom properties) into inline style on root wrapper.
  // This scopes all token overrides to the component without touching :root.
  const themeStyle = theme ?? {};

  return (
    <div className="eirechat-root" style={themeStyle}>
      {/* ── FAB ── */}
      <button
        className={`chat-fab ${open ? 'chat-fab--open' : ''}`}
        onClick={handleToggle}
        aria-label={t('fabLabel')}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        )}
        {!open && <span className="chat-fab__label">{t('fabLabel')}</span>}
      </button>

      {/* ── Panel ── */}
      <div className={`chat-panel ${open ? 'chat-panel--open' : ''}`}>

        {/* Header */}
        <div className="chat-header">
          <div className="header-glow-line" />
          <div className="chat-header__brand">
            <span className="chat-header__mark">EH</span>
            <div>
              <p className="chat-header__name">{t('name')}</p>
              <p className="chat-header__status">
                <span className="chat-header__dot" />
                {t('status')}
              </p>
            </div>
          </div>
          <div className="chat-header__actions">
            {/* Language toggle */}
            <div className="chat-lang-toggle">
              <button
                className={`chat-lang-btn ${i18n.language === 'en' ? 'chat-lang-btn--active' : ''}`}
                onClick={() => i18n.changeLanguage('en')}
              >
                {t('langEn')}
              </button>
              <button
                className={`chat-lang-btn ${i18n.language === 'ga' ? 'chat-lang-btn--active' : ''}`}
                onClick={() => i18n.changeLanguage('ga')}
              >
                {t('langGa')}
              </button>
            </div>
            <button
              className="chat-header__action-btn"
              onClick={handleReset}
              title={t('resetTitle')}
              aria-label={t('resetTitle')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                <path d="M3 3v5h5"/>
              </svg>
            </button>
            <button
              className="chat-header__action-btn"
              onClick={handleClose}
              aria-label={t('closeLabel')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Premium filter bar */}
        <div className="chat-filter-bar">
          <span className="chat-filter-bar__label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            {t('listing')}
          </span>
          {[
            { key: 'all',      label: t('all') },
            { key: 'premium',  label: t('premiumOnly') },
            { key: 'standard', label: t('nonPremium') },
          ].map(({ key, label }) => (
            <button
              key={key}
              className={`filter-chip ${premiumFilter === key ? 'filter-chip--active' : ''}`}
              onClick={() => applyFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`ec-msg ec-msg--${msg.role}`}>
              {msg.role === 'bot' && <div className="ec-msg__avatar">EH</div>}
              <div className="ec-msg__content">
                {msg.allCards ? (
                  /* ── Unified block: header text + cards in one container ── */
                  <div className="ec-msg__block">
                    <div className="ec-msg__block-header">
                      {renderText(msg.text)}
                    </div>
                    <div className="ec-msg__cards">
                      {msg.allCards.slice(0, msg.visibleCount || 5).map((p, i) => (
                        <ChatCard
                          key={p._id ?? i}
                          property={p}
                          listing={msg.listing}
                          onView={handleViewProperty}
                          apiUrl={apiUrl}
                        />
                      ))}
                      {msg.allCards.length > (msg.visibleCount || 5) && (
                        <div className="ec-msg__extra">
                          <span>+{msg.allCards.length - (msg.visibleCount || 5)} {t(msg.allCards.length - (msg.visibleCount || 5) === 1 ? 'property' : 'properties')} {t('moreResults')}</span>
                          <button className="ec-msg__view-more-btn" onClick={() => expandMessage(msg.id)}>
                            View More
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* ── Plain bubble (no cards) ── */
                  <div className={`ec-msg__bubble ${msg.noResults ? 'ec-msg__bubble--warn' : ''}`}>
                    {renderText(msg.text)}
                  </div>
                )}
              </div>
            </div>
          ))}

          {typing && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Recently Viewed */}
        {isFresh && recentlyViewed.length > 0 && showRecentlyViewed && !typing && (
          <div className="recently-viewed">
            <div className="recently-viewed__header">
              <p className="recently-viewed__label">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                {t('recentLabel')}
              </p>
              <button
                className="recently-viewed__dismiss"
                onClick={() => setShowRecentlyViewed(false)}
                aria-label={t('dismissLabel')}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="recently-viewed__list">
              <RecentCard property={recentlyViewed[0]} />
            </div>
          </div>
        )}

        {/* FAQs */}
        {showFaqs && !typing && (
          <FaqChips onSelect={handleFaqSelect} />
        )}

        {/* Input */}
        <div className="chat-input-bar">
          <input
            ref={inputRef}
            className="chat-input"
            type="text"
            placeholder={t('placeholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
          />
          <button
            className="chat-send"
            onClick={() => handleSend()}
            disabled={!input.trim()}
            aria-label={t('sendLabel')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Backdrop — always mounted so CSS can animate it */}
      <div className={`chat-backdrop ${open ? 'chat-backdrop--visible' : ''}`} onClick={handleClose} />
    </div>
  );
}

export default EireAssistChat;
