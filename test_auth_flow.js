const axios = require('axios');

async function testAuth() {
    console.log('--- Testing Registration ---');
    try {
        const regRes = await axios.post('http://localhost:5000/api/users/register', {
            name: 'Test User',
            email: 'test' + Date.now() + '@example.com',
            password: 'password123'
        });
        console.log('Registration Success:', regRes.data.success);
    } catch (error) {
        console.log('Registration Error:', error.response?.data);
    }

    console.log('\n--- Testing Duplicate Registration ---');
    try {
        const email = 'duplicate@example.com';
        await axios.post('http://localhost:5000/api/users/register', {
            name: 'User 1',
            email: email,
            password: 'password123'
        });
        const dupRes = await axios.post('http://localhost:5000/api/users/register', {
            name: 'User 2',
            email: email,
            password: 'password123'
        });
        console.log('Duplicate Reg Success (Should not happen):', dupRes.data);
    } catch (error) {
        console.log('Duplicate Reg Error (Expected):', error.response?.data.message);
    }

    console.log('\n--- Testing Login ---');
    try {
        const loginRes = await axios.post('http://localhost:5000/api/users/login', {
            email: 'admin@harekrishnatraders.com',
            password: 'admin123'
        });
        console.log('Login Success:', !!loginRes.data.token);
        console.log('Role:', loginRes.data.role);
    } catch (error) {
        console.log('Login Error:', error.response?.data);
    }

    console.log('\n--- Testing Invalid Login ---');
    try {
        await axios.post('http://localhost:5000/api/users/login', {
            email: 'admin@harekrishnatraders.com',
            password: 'wrongpassword'
        });
        console.log('Invalid Login Success (Should not happen)');
    } catch (error) {
        console.log('Invalid Login Error (Expected):', error.response?.data.message);
    }
}

testAuth();
