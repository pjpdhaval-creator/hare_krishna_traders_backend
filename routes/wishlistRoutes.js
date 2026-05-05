const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/authMiddleware');

// Get user wishlist
router.get('/', protect, async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user.id }).populate('products');
        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user.id, products: [] });
        }
        res.json(wishlist.products);
    } catch (error) {
        res.status(500).json({ message: 'Server error retrieving wishlist' });
    }
});

// Add to wishlist
router.post('/add', protect, async (req, res) => {
    const { productId } = req.body;
    try {
        let wishlist = await Wishlist.findOne({ user: req.user.id });

        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user.id, products: [productId] });
        } else {
            if (!wishlist.products.includes(productId)) {
                wishlist.products.push(productId);
            }
            await wishlist.save();
        }

        const updatedWishlist = await Wishlist.findOne({ user: req.user.id }).populate('products');
        res.json(updatedWishlist.products);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding to wishlist' });
    }
});

// Remove from wishlist
router.delete('/remove/:productId', protect, async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({ user: req.user.id });
        if (wishlist) {
            wishlist.products = wishlist.products.filter(
                (id) => id.toString() !== req.params.productId
            );
            await wishlist.save();
        }
        const updatedWishlist = await Wishlist.findOne({ user: req.user.id }).populate('products');
        res.json(updatedWishlist.products);
    } catch (error) {
        res.status(500).json({ message: 'Server error removing from wishlist' });
    }
});

module.exports = router;
