const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/authMiddleware');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { calculateDistance, getDeliveryCharge } = require('../services/deliveryService');

// Calculate Delivery Charge (Pre-order check)
router.post('/calculate-delivery', protect, async (req, res) => {
    try {
        const { address } = req.body;
        if (!address) return res.status(400).json({ message: "Address is required" });

        const distance = await calculateDistance(address);
        const charge = getDeliveryCharge(distance);

        res.json({
            distance: distance.toFixed(2),
            deliveryCharge: Math.round(charge),
            baseCharge: 50,
            ratePerKm: 12
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create Razorpay Order
router.post('/razorpay', protect, async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: "Invalid amount" });
        }

        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: Math.round(amount * 100), // amount in smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await instance.orders.create(options);

        if (!order) {
            return res.status(500).json({ message: "Failed to create Razorpay order" });
        }

        res.json(order);
    } catch (error) {
        console.error("Razorpay Order Error:", error);
        res.status(500).json({ message: error.message });
    }
});

// Create Final Order
router.post('/', protect, async (req, res) => {
    try {
        const {
            items,
            shippingAddress,
            paymentMethod,
            paymentId,
            razorpaySignature,
            razorpayOrderId
        } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "No items in order" });
        }

        if (!shippingAddress || !shippingAddress.address) {
            return res.status(400).json({ message: "Missing shipping address" });
        }

        // 1. Recalculate distance and delivery charge server-side
        let distance = 0;
        let deliveryCharge = 0;
        try {
            // Include siteDetails in the string if available, or just use site details + address
            const fullAddressString = `${shippingAddress.siteDetails || ''} ${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.pincode}`;
            distance = await calculateDistance(fullAddressString);
            deliveryCharge = getDeliveryCharge(distance);
        } catch (err) {
            console.error("Delivery Calculation Error during Order creation:", err.message);
            // We continue with 0 delivery charge if API fails, but we log it.
        }

        // 2. Safety: Fetch actual details from DB to prevent client-side price manipulation
        const enrichedItems = await Promise.all(items.map(async (item) => {
            const prod = await Product.findById(item.product);
            if (!prod) throw new Error(`Product not found: ${item.name}`);

            return {
                product: prod._id,
                name: prod.name,
                image: prod.image || item.image || '',
                quantity: item.quantity,
                price: prod.numericPrice || 0,
                notes: item.notes || ''
            };
        }));

        // 3. Re-calculate total from DB prices + Delivery Charge
        const itemsTotal = enrichedItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const totalAmount = itemsTotal + deliveryCharge;

        // Verify Razorpay if payment method is RAZORPAY
        if (paymentMethod === 'RAZORPAY') {
            if (!paymentId || !razorpaySignature || !razorpayOrderId) {
                return res.status(400).json({ message: "Razorpay payment details missing" });
            }

            const body = razorpayOrderId + "|" + paymentId;
            const expectedSignature = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                .update(body.toString())
                .digest("hex");

            if (expectedSignature !== razorpaySignature) {
                return res.status(400).json({ message: "Payment verification failed" });
            }
        }

        const order = await Order.create({
            user: req.user.id,
            items: enrichedItems,
            shippingAddress,
            distanceInKm: distance.toFixed(2),
            deliveryCharge: Math.round(deliveryCharge),
            totalAmount: Math.round(totalAmount),
            paymentMethod,
            paymentId,
            paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid'
        });

        res.status(201).json(order);
    } catch (error) {
        console.error("Order Creation Error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
});

// Get My Orders (User)
router.get('/myorders', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort('-createdAt');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get All Orders (Admin)
router.get('/all', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'name mobile')
            .sort('-createdAt');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update Order Status (Admin)
router.put('/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus: status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.json({ message: "Order status updated", order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
module.exports = router;

