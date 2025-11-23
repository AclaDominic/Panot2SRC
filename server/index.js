const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Store connected users: socketId -> username
const users = new Map();

// Generate anonymous username
function generateUsername() {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `Anonymous${randomNum}`;
}

// Get unique username
function getUniqueUsername() {
  let username = generateUsername();
  // Ensure uniqueness (simple check, in production might need better logic)
  const existingUsernames = Array.from(users.values());
  while (existingUsernames.includes(username)) {
    username = generateUsername();
  }
  return username;
}

// Get active user count
function getUserCount() {
  return users.size;
}

io.on('connection', (socket) => {
  // Generate and assign anonymous username
  const username = getUniqueUsername();
  users.set(socket.id, username);

  // Notify the user of their assigned username
  socket.emit('username-assigned', username);

  // Broadcast join notification to all other users
  socket.broadcast.emit('user-joined', {
    username: username,
    timestamp: new Date().toISOString()
  });

  // Emit updated user count to all clients
  io.emit('user-count', getUserCount());

  console.log(`User ${username} (${socket.id}) connected. Total users: ${getUserCount()}`);

  // Handle incoming messages
  socket.on('message', (data) => {
    const userUsername = users.get(socket.id) || 'Unknown';
    const messageData = {
      username: userUsername,
      message: data.message,
      timestamp: new Date().toISOString()
    };
    
    // Broadcast message to all clients including sender
    io.emit('message', messageData);
    console.log(`Message from ${userUsername}: ${data.message}`);
  });

  // Handle username change
  socket.on('change-username', (data) => {
    const oldUsername = users.get(socket.id);
    const newUsername = data.username.trim();

    if (!newUsername || newUsername.length === 0) {
      socket.emit('username-change-error', { message: 'Username cannot be empty' });
      return;
    }

    // Check if username is already taken
    const existingUsernames = Array.from(users.values());
    if (existingUsernames.includes(newUsername) && newUsername !== oldUsername) {
      socket.emit('username-change-error', { message: 'Username is already taken' });
      return;
    }

    // Update username
    users.set(socket.id, newUsername);

    // Notify the user of successful change
    socket.emit('username-changed', newUsername);

    // Broadcast username change to all clients
    io.emit('username-changed-notification', {
      oldUsername: oldUsername,
      newUsername: newUsername,
      timestamp: new Date().toISOString()
    });

    console.log(`User ${oldUsername} changed username to ${newUsername}`);
  });

  // Handle request for user list
  socket.on('get-user-list', () => {
    const userList = Array.from(users.values()).map(username => ({
      username: username,
      isActive: true
    }));
    socket.emit('user-list', userList);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const username = users.get(socket.id);
    users.delete(socket.id);

    // Broadcast leave notification
    socket.broadcast.emit('user-left', {
      username: username,
      timestamp: new Date().toISOString()
    });

    // Emit updated user count to all remaining clients
    io.emit('user-count', getUserCount());

    console.log(`User ${username} (${socket.id}) disconnected. Total users: ${getUserCount()}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

