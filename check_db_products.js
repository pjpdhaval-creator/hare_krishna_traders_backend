const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Product = require('./models/Product');

async function checkProducts() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const products = await Product.find();

        if (products.length === 0) {
            console.log('No products found.');
        } else {
            console.log('Products found:', products.length);
            products.forEach((product, index) => {
                console.log(`Product ${index + 1}: ${product.name}`);
                console.log(`  Image Field: "${product.image}" (${typeof product.image})`);
            });
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkProducts();
