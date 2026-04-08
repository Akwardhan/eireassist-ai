const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    // Listing type: sale or rent
    listingType: {
      type: String,
      required: true,
      enum: ['sale', 'rent'],
      lowercase: true,
    },
    // Property size/category: 1BHK, 2BHK, 3BHK, etc.
    propertyType: {
      type: String,
      trim: true,
      enum: ['Studio', '1BHK', '2BHK', '3BHK', '4BHK', '5BHK', '6BHK', 'Penthouse', 'Cottage', 'Farmhouse', 'Bungalow', 'Other'],
      default: 'Other',
    },
    bedrooms: {
      type: Number,
    },
    bathrooms: {
      type: Number,
    },
    area: {
      type: Number, // sqft
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);
