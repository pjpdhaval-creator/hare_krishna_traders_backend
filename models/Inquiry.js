const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, default: 'New', enum: ['New', 'Contacted', 'Resolved'] },
}, { timestamps: true });

module.exports = mongoose.model('Inquiry', inquirySchema);
