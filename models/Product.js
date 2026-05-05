const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: String }, // For display (e.g. ₹500/bag)
  numericPrice: { type: Number, default: 0 }, // For calculation
  image: { type: String }, // URL or file path
  inStock: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
