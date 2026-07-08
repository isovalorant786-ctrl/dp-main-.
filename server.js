const express = require('express');
const Docker = require('dockerode');
const docker = new Docker();
const app = express();

app.use(express.json());

// Simple In-memory User Store (Use a DB like MongoDB/PostgreSQL for production)
const users = [];

// Account Creation Endpoint
app.post('/register', (req, res) => {
    const { username, password } = req.body;
    users.push({ username, password });
    res.send({ message: "Account created successfully" });
});

// Create Minecraft Server Endpoint
app.post('/create-server', async (req, res) => {
    const { serverName, ram } = req.body;
    
    try {
        const container = await docker.createContainer({
            Image: 'itzg/minecraft-server', // A popular pre-configured MC image
            name: serverName,
            Env: [
                'EULA=TRUE',
                `MEMORY=${ram}G`,
                'TYPE=PAPER'
            ],
            HostConfig: {
                PortBindings: {
                    '25565/tcp': [{ HostPort: '' }] // Let Docker pick a random available port
                }
            }
        });

        await container.start();
        const data = await container.inspect();
        const assignedPort = data.NetworkSettings.Ports['25565/tcp'][0].HostPort;

        res.send({
            message: "Server Created!",
            port: assignedPort,
            // In Codespaces/CodeSandbox, the URL is usually:
            // https://[codespace-id]-[port].githubdev.dev
            url: `Your server is running on port ${assignedPort}`
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.listen(3000, () => console.log('Panel running on port 3000'));
