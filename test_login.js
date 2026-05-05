const axios = require('axios');

async function test() {
    try {
        const res = await axios.post('http://localhost:5000/api/users/login', {
            email: 'notexist@test.com',
            password: 'test'
        });
        console.log('Response:', res.data);
    } catch (error) {
        console.log('Error Status:', error.response?.status);
        console.log('Error Data:', error.response?.data);
    }
}
test();
