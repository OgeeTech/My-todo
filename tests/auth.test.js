const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
const User = require('../src/models/User');

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST || process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
});
afterAll(async () => {
    await mongoose.connection.close();
});

describe('Auth', () => {
    const username = 'testuser';
    const password = 'password123';
    beforeEach(async () => { await User.deleteMany({}); });

    test('registers a user', async () => {
        const res = await request(app).post('/register').send({ username, password });
        expect(res.status).toBe(302);
        const u = await User.findOne({ username });
        expect(u).not.toBeNull();
    });

    test('login fails with wrong password', async () => {
        await User.createUser(username, password);
        const res = await request(app).post('/login').send({ username, password: 'wrong' });
        expect(res.status).toBe(400);
    });
});
