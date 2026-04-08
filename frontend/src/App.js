import { useState, useCallback } from 'react';
import PropertyCard from './PropertyCard';
import EireAssistChat from './EireChat';
import './App.css';

const INITIAL_FORM = { listing: 'sale', location: '', budget: '', propertyType: '', isPremium: '' };

// Price ranges differ for buy vs rent
const BUDGET_OPTIONS = {
  sale: [
    { label: 'Any price',              value: '' },
    { label: '€50,000 – €100,000',     value: '50000-100000' },
    { label: '€100,000 – €200,000',    value: '100000-200000' },
    { label: '€200,000 – €350,000',    value: '200000-350000' },
    { label: '€350,000 – €500,000',    value: '350000-500000' },
    { label: '€500,000 – €750,000',    value: '500000-750000' },
    { label: '€750,000 – €1,000,000',  value: '750000-1000000' },
    { label: '€1,000,000+',            value: '1000000+' },
  ],
  rent: [
    { label: 'Any price',        value: '' },
    { label: '€500 – €800/mo',   value: '500-800' },
    { label: '€800 – €1,200/mo', value: '800-1200' },
    { label: '€1,200 – €1,800/mo', value: '1200-1800' },
    { label: '€1,800 – €2,500/mo', value: '1800-2500' },
    { label: '€2,500 – €3,500/mo', value: '2500-3500' },
    { label: '€3,500+/mo',       value: '3500+' },
  ],
};

function buildQuery(params) {
  const q = new URLSearchParams();
  if (params.listing)                    q.set('listingType', params.listing);
  if (params.location)                   q.set('location', params.location);
  if (params.budget)                     q.set('budget', params.budget);
  if (params.propertyType)               q.set('propertyType', params.propertyType);
  if (params.isPremium !== undefined && params.isPremium !== '') q.set('isPremium', params.isPremium);
  return q.toString() ? `?${q.toString()}` : '';
}

function App() {
  const [form, setForm]             = useState(INITIAL_FORM);
  const [properties, setProperties] = useState([]);
  const [visible, setVisible]       = useState(5);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);
  const [searched, setSearched]     = useState(false);

  const fetchProperties = useCallback((params) => {
    setLoading(true);
    setError(null);
    setSearched(false);
    fetch(`http://localhost:5000/api/properties${buildQuery(params)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data.properties ?? data.data ?? [];
        setProperties(Array.isArray(list) ? list : []);
        setVisible(5);
        setSearched(true);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Reset budget when switching listing type — ranges are different
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'listing' ? { budget: '' } : {}),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchProperties(form);
  };

  const budgetOptions = BUDGET_OPTIONS[form.listing];
  const remaining = properties.length - visible;

  return (
    <>
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header__inner">
          <div className="header__brand">
            <span className="header__logo-mark">EH</span>
            <span className="header__logo">Eire<span>Home</span></span>
          </div>
          <p className="header__tagline">Find your home in Ireland</p>
        </div>
      </header>

      {/* ── Hero + Search ── */}
      <section className="hero">
        <span className="hero__label">Ireland's Property Search</span>
        <h1 className="hero__title">
          Find Your <span>Perfect</span><br />Home in Ireland
        </h1>
        <p className="hero__sub">
          Search thousands of properties across Ireland — houses, apartments, and more.
        </p>

        {/* Buy / Rent toggle */}
        <div className="listing-toggle">
          <button
            type="button"
            className={`toggle-btn ${form.listing === 'sale' ? 'toggle-btn--active' : ''}`}
            onClick={() => setForm((p) => ({ ...p, listing: 'sale', budget: '' }))}
          >
            Buy
          </button>
          <button
            type="button"
            className={`toggle-btn ${form.listing === 'rent' ? 'toggle-btn--active' : ''}`}
            onClick={() => setForm((p) => ({ ...p, listing: 'rent', budget: '' }))}
          >
            Rent
          </button>
        </div>

        <form className="search-panel" onSubmit={handleSubmit}>
          <div className="search-panel__fields">

            {/* Location */}
            <div className="field-group">
              <label className="field-label" htmlFor="location">Location</label>
              <div className="field-wrap">
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                  <circle cx="12" cy="9" r="2.5"/>
                </svg>
                <input
                  id="location"
                  name="location"
                  className="field-input"
                  type="text"
                  placeholder="Dublin, Cork, Galway…"
                  value={form.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Budget range dropdown */}
            <div className="field-group">
              <label className="field-label" htmlFor="budget">
                {form.listing === 'rent' ? 'Monthly Rent' : 'Price Range'}
              </label>
              <div className="field-wrap">
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23"/>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
                <select
                  id="budget"
                  name="budget"
                  className="field-input field-select"
                  value={form.budget}
                  onChange={handleChange}
                >
                  {budgetOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Property type */}
            <div className="field-group">
              <label className="field-label" htmlFor="propertyType">Property Type</label>
              <div className="field-wrap">
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
                <select
                  id="propertyType"
                  name="propertyType"
                  className="field-input field-select"
                  value={form.propertyType}
                  onChange={handleChange}
                >
                  <option value="">Any type</option>
                  <option value="Studio">Studio</option>
                  <option value="1BHK">1 BHK</option>
                  <option value="2BHK">2 BHK</option>
                  <option value="3BHK">3 BHK</option>
                  <option value="4BHK">4 BHK</option>
                  <option value="5BHK">5 BHK</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Cottage">Cottage</option>
                </select>
              </div>
            </div>

            {/* Premium filter */}
            <div className="field-group">
              <label className="field-label" htmlFor="isPremium">Listing</label>
              <div className="field-wrap">
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <select
                  id="isPremium"
                  name="isPremium"
                  className="field-input field-select"
                  value={form.isPremium}
                  onChange={handleChange}
                >
                  <option value="">All listings</option>
                  <option value="true">Premium only</option>
                  <option value="false">Standard only</option>
                </select>
              </div>
            </div>

          </div>

          <button className="btn-search" type="submit" disabled={loading}>
            {loading ? (
              <span className="spinner spinner--sm" />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="17" height="17">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            )}
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>
      </section>

      {/* ── Results ── */}
      <main className="main">
        {error && (
          <div className="state-center state-error">
            <p>Could not load properties.</p>
            <small>{error}</small>
          </div>
        )}

        {!loading && !error && !searched && (
          <div className="state-center state-hint">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2ecc71" strokeWidth="1.2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            <p>Use the search above to find properties.</p>
            <small>Filter by location, price range, or property type.</small>
          </div>
        )}

        {!loading && !error && searched && properties.length === 0 && (
          <div className="state-center">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <p>No properties found.</p>
            <small>Try adjusting your search filters.</small>
          </div>
        )}

        {!loading && properties.length > 0 && (
          <>
            <div className="results-header">
              <p className="results-count">
                Showing <strong>{Math.min(visible, properties.length)}</strong> of{' '}
                <strong>{properties.length}</strong> {properties.length === 1 ? 'property' : 'properties'}{' '}
                for <strong>{form.listing === 'rent' ? 'Rent' : 'Sale'}</strong>
              </p>
            </div>
            <div className="grid">
              {properties.slice(0, visible).map((property, idx) => (
                <PropertyCard
                  key={property.id ?? idx}
                  property={property}
                  listingType={form.listing}
                />
              ))}
            </div>
            {remaining > 0 && (
              <div className="more-results">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <span>
                  <strong>{remaining} more {remaining === 1 ? 'property' : 'properties'}</strong> match your search.
                </span>
                <button className="btn-view-more" onClick={() => setVisible((v) => v + 5)}>
                  View more
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
    <EireAssistChat />
    </>
  );
}

export default App;
