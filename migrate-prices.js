const mongoose = require('mongoose');

const migrate = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/hare_krishna_traders');
        console.log('Connected to MongoDB');

        const Product = mongoose.model('Product', new mongoose.Schema({
            name: String,
            price: String,
            numericPrice: Number
        }));

        const products = await Product.find({ numericPrice: { $exists: false } });
        console.log(`Found ${products.length} products without numericPrice`);

        for (const p of products) {
            // Try to extract number from price string (e.g. "₹500/bag" -> 500)
            const matches = p.price.match(/\d+/);
            const val = matches ? parseInt(matches[0]) : 0;
            p.numericPrice = val;
            await p.save();
            console.log(`Updated ${p.name} with price ${val}`);
        }

        console.log('Migration complete');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

migrate();
