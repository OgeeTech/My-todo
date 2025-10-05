const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Task = require('../src/models/Task');

let agent;
let userId;

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST || process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
});
afterAll(async () => {
    await mongoose.connection.close();
});

beforeEach(async () => {
    await User.deleteMany({});
    await Task.deleteMany({});
    const user = await User.createUser('tuser', 'pass123');
    userId = user._id;
    agent = request.agent(app);
    // login via agent to preserve session
    await agent.post('/login').send({ username: 'tuser', password: 'pass123' });
});

test('create and complete task', async () => {
    const createRes = await agent.post('/tasks').send({ title: 'A task' });
    expect(createRes.status).toBe(302);

    const tasks = await Task.find({ user: userId });
    expect(tasks).toHaveLength(1);

    const t = tasks[0];
    await agent.post(`/tasks/${t._id}/complete`).send();
    const refreshed = await Task.findById(t._id);
    expect(refreshed.status).toBe('completed');
});
