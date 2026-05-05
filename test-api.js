const axios = require('axios');

const test = async () => {
    try {
        const res = await axios.get('http://localhost:5000/api/products');
        console.log('Products API Status:', res.status);

        try {
            await axios.post('http://localhost:5000/api/orders', {});
        } catch (err) {
            console.log('Orders API POST Response:', err.response?.status, err.response?.data);
        }
    } catch (err) {
        console.log('Server unreachable on 5000');
    }
};

test();
