const axios = require('axios');

async function test() {
    try {
        const res = await axios.post('http://localhost:5000/api/users/login', {
            email: 'admin@harekrishnatraders.com',
            password: 'admin123'
        });
        console.log('Login Success:', res.data);
    } catch (error) {
        console.log('Error Status:', error.response?.status);
        console.log('Error Data:', error.response?.data);
    }
}
test();
