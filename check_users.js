const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await mongoose.connection.collection('users').find({}).toArray();
    console.log('Collection: users');
    users.forEach(u => console.log(`- ${u.email} [${u.role}]`));

    const siteusers = await mongoose.connection.collection('siteusers').find({}).toArray();
    console.log('Collection: siteusers');
    siteusers.forEach(u => console.log(`- ${u.email} [${u.role}]`));

    process.exit(0);
}
check();
