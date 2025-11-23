# Chat Server - Socket.IO Backend

## Overview

This is the backend server for the real-time chat application. It uses Node.js with Express and Socket.IO to handle WebSocket connections, manage users, and broadcast messages in real-time.

## Features

- **Real-time Communication**: Uses Socket.IO for instant message broadcasting
- **Anonymous Username Generation**: Automatically generates unique usernames (Guest-XXXX format)
- **User Management**: Tracks connected users and maintains active user count
- **Username Changes**: Allows users to change their usernames with validation
- **Join/Leave Notifications**: Broadcasts notifications when users connect or disconnect
- **Message Broadcasting**: Sends messages to all connected clients instantly

## Technology Stack

- **Node.js**: JavaScript runtime environment
- **Express**: Web framework for Node.js
- **Socket.IO**: Real-time bidirectional event-based communication
- **CORS**: Cross-Origin Resource Sharing middleware

## Installation

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

## Running the Server

Start the server with:
```bash
node index.js
```

Or using npm:
```bash
npm start
```

The server will run on port 3000 by default (or the port specified in the `PORT` environment variable).

## Server Architecture

### Main Components

#### `index.js`
The main server file that sets up the Express server and Socket.IO connection handling.

### Key Functions

#### `generateUsername()`
Generates a random anonymous username in the format `Guest-XXXX` where XXXX is a 4-digit number.

#### `getUniqueUsername()`
Ensures the generated username is unique by checking against existing usernames.

#### `getUserCount()`
Returns the current number of connected users.

### Socket.IO Events

#### Server Listens For:

- **`connection`**: Triggered when a client connects
  - Generates and assigns anonymous username
  - Stores user in the users Map
  - Broadcasts join notification to other users
  - Emits username assignment to the new user
  - Updates user count for all clients

- **`message`**: Receives chat messages from clients
  - Validates message data
  - Broadcasts message to all connected clients with username and timestamp

- **`change-username`**: Handles username change requests
  - Validates new username (not empty, not already taken)
  - Updates user's username in the Map
  - Broadcasts username change notification
  - Emits success/error response to the requesting client

- **`disconnect`**: Triggered when a client disconnects
  - Removes user from the users Map
  - Broadcasts leave notification to remaining users
  - Updates user count for all clients

#### Server Emits:

- **`username-assigned`**: Sends the assigned username to the newly connected user
- **`user-joined`**: Broadcasts join notification to all other users
- **`user-left`**: Broadcasts leave notification to all other users
- **`message`**: Broadcasts chat messages to all clients
- **`user-count`**: Sends updated active user count to all clients
- **`username-changed`**: Confirms successful username change to the requesting user
- **`username-change-error`**: Sends error message if username change fails
- **`username-changed-notification`**: Broadcasts username change to all other users

## Data Structures

### Users Map
```javascript
const users = new Map(); // socketId -> username
```
Stores active users with their socket ID as the key and username as the value.

## Configuration

### Port
The server listens on port 3000 by default. You can change this by setting the `PORT` environment variable:

```bash
PORT=4000 node index.js
```

### CORS
CORS is configured to allow connections from any origin (`*`). In production, you should restrict this to your frontend domain.

## Error Handling

- Username validation prevents empty usernames
- Duplicate username checking prevents conflicts
- Graceful handling of disconnections
- Console logging for debugging and monitoring

## Development Notes

- The server uses a simple in-memory Map to store users. In a production environment, you might want to use a database for persistence.
- Username uniqueness is checked against currently connected users only. Disconnected users' usernames become available again.
- All timestamps are in ISO format for consistency across clients.

