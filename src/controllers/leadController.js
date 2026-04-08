const Lead = require('../models/Lead');

const createLead = async (req, res) => {
  try {
    const { name, email, phone, propertyId, message } = req.body;

    if (!name || !email || !propertyId) {
      return res.status(400).json({ message: 'name, email, and propertyId are required' });
    }

    const lead = await Lead.create({ name, email, phone: phone || '', propertyId, message: message || '' });

    res.status(201).json({
      message: 'Lead created successfully',
      lead: {
        id: lead._id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        propertyId: lead.propertyId,
        message: lead.message,
        createdAt: lead.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createLead };
