const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Order = require('./models/Order');

async function checkOrders() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const orders = await Order.find().sort({ createdAt: -1 }).limit(5);

        if (orders.length === 0) {
            console.log('No orders found.');
        } else {
            orders.forEach((order, index) => {
                console.log(`Order ${index + 1} (${order._id}):`);
                order.items.forEach((item, i) => {
                    console.log(`  Item ${i + 1}: ${item.name}`);
                    console.log(`    Image Field: ${item.image} (${typeof item.image})`);
                });
            });
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkOrders();
