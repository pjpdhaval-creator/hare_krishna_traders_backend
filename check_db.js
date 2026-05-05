const mongoose = require('mongoose');
const User = require('./models/User');
const Order = require('./models/Order');
require('dotenv').config();

const check = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await User.find({ role: 'admin' });
    console.log('Admin Users:', users.map(u => ({ email: u.email, role: u.role })));

    const orders = await Order.find().limit(1);
    console.log('Order Status Enum Check:', orders[0]?.orderStatus);

    process.exit();
};

check();
