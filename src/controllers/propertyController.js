const Property = require('../models/Property');

const getProperties = async (req, res) => {
  try {
    const { listingType, location, budget, propertyType, isPremium } = req.query;

    const filter = {};

    // ── Listing type: sale | rent (case-insensitive) ─────────────
    if (listingType && listingType.trim()) {
      filter.listingType = { $regex: listingType.trim(), $options: 'i' };
    }

    // ── Location (case-insensitive partial match) ─────────────────
    if (location && location.trim()) {
      filter.location = { $regex: location.trim(), $options: 'i' };
    }

    // ── Property type: 2BHK, 3BHK, Studio, etc. (case-insensitive) ──
    if (propertyType && propertyType.trim()) {
      filter.propertyType = { $regex: propertyType.trim(), $options: 'i' };
    }

    // ── isPremium: 'true' → premium only, 'false' → non-premium only, absent → all
    if (isPremium === 'true') {
      filter.isPremium = true;
    } else if (isPremium === 'false') {
      filter.isPremium = false;
    }
    // if isPremium is undefined or any other value → no filter applied, return all

    console.log('[getProperties] isPremium param:', isPremium, '| filter:', JSON.stringify(filter));

    // ── Budget: supports range "200000-350000", max-only "500000",
    //           and open-ended "1000000+" ──────────────────────────
    if (budget && budget.trim()) {
      const raw = budget.trim();

      if (raw.endsWith('+')) {
        // e.g. "1000000+" → price >= 1000000
        const min = Number(raw.slice(0, -1));
        if (!isNaN(min)) filter.price = { $gte: min };

      } else if (raw.includes('-')) {
        // e.g. "200000-350000" → 200000 <= price <= 350000
        const [minStr, maxStr] = raw.split('-');
        const min = Number(minStr);
        const max = Number(maxStr);
        if (!isNaN(min) && !isNaN(max)) {
          filter.price = { $gte: min, $lte: max };
        }

      } else {
        // e.g. "500000" → price <= 500000
        const max = Number(raw);
        if (!isNaN(max)) filter.price = { $lte: max };
      }
    }

    const properties = await Property.find(filter)
      .sort({ isPremium: -1, createdAt: -1 })
      .select('_id title price location listingType propertyType bedrooms bathrooms area isPremium tags image description');

    res.json({
      count: properties.length,
      properties,
    });

  } catch (error) {
    console.error('getProperties error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getProperties };
