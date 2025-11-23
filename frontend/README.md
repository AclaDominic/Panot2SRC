# Chat Frontend - Vue.js Application

## Overview

This is the frontend application for the real-time chat system. Built with Vue.js 3 and Socket.IO client, it provides a modern, responsive chat interface with real-time messaging capabilities.

## Features

- **Real-time Messaging**: Instant message delivery using Socket.IO
- **Anonymous Usernames**: Automatically receives an anonymous username from the server
- **Username Management**: Change username via 3-dot menu with validation
- **Message Alignment**: Your messages appear on the right, others on the left
- **Active User Count**: Displays the number of users currently online
- **Join/Leave Notifications**: Shows system notifications when users join or leave
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Clean, gradient-based design with smooth animations

## Technology Stack

- **Vue.js 3**: Progressive JavaScript framework
- **Socket.IO Client**: Real-time communication library
- **Vite**: Fast build tool and development server
- **CSS3**: Modern styling with gradients and animations

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the next available port).

### Production Build

Build for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Project Structure

```
frontend/
├── index.html          # HTML entry point
├── package.json        # Dependencies and scripts
├── vite.config.js     # Vite configuration
└── src/
    ├── main.js        # Vue app initialization and Socket.IO setup
    └── App.vue        # Main chat component
```

## Component Architecture

### `main.js`
- Initializes the Vue 3 application
- Creates Socket.IO client connection to `http://localhost:3000`
- Provides socket instance to all components via Vue's provide/inject

### `App.vue`
The main chat component containing:
- **Template**: Chat UI structure
- **Script**: Vue Composition API setup with Socket.IO event handlers
- **Style**: Complete styling for the chat interface

## Key Features Implementation

### Socket.IO Connection
The socket connects to the backend server on initialization and handles all real-time events.

### Message Display
- **Own Messages**: Right-aligned with gradient background (purple), white text, no username label
- **Other Users' Messages**: Left-aligned with white background, dark text, includes username label
- **System Messages**: Centered notifications for join/leave events

### Username Management
- Displays current username in header
- 3-dot menu button opens dropdown
- "Change Username" option opens modal
- Validates new username (not empty, not taken)
- Shows error messages for invalid inputs

### Real-time Updates
The component listens for:
- `username-assigned`: Receives assigned anonymous username
- `user-joined`: Shows join notification
- `user-left`: Shows leave notification
- `message`: Displays new chat messages
- `user-count`: Updates active user counter
- `username-changed`: Confirms username change
- `username-change-error`: Shows validation errors
- `username-changed-notification`: Shows when others change usernames

## UI Components

### Header
- Application title
- Current username display
- 3-dot menu button for settings
- Active user count

### Messages Container
- Scrollable message list
- Auto-scrolls to bottom on new messages
- Fade-in animations for new messages
- Different styling for own vs. other messages

### Input Area
- Text input field
- Send button
- Enter key support for sending

### Username Change Modal
- Input field for new username
- Error message display
- Change and Cancel buttons
- Click outside to close

## Styling

### Color Scheme
- **Primary Gradient**: Purple gradient (#667eea to #764ba2)
- **Own Messages**: Same gradient background
- **Other Messages**: White background
- **System Messages**: Light gray background

### Responsive Design
- Mobile-friendly layout
- Adapts to different screen sizes
- Touch-friendly buttons and inputs

### Animations
- Fade-in for new messages
- Smooth transitions for interactions
- Hover effects on buttons

## Socket.IO Events

### Emitted Events
- **`message`**: Sends chat message to server
- **`change-username`**: Requests username change

### Received Events
- **`username-assigned`**: Receives assigned username
- **`user-joined`**: User joined notification
- **`user-left`**: User left notification
- **`message`**: New chat message
- **`user-count`**: Updated user count
- **`username-changed`**: Username change confirmation
- **`username-change-error`**: Username change error
- **`username-changed-notification`**: Other user's username change

## Configuration

### Socket Connection
The socket connects to `http://localhost:3000` by default. To change this, modify the connection URL in `main.js`:

```javascript
const socket = io('http://your-server-url:port')
```

### Vite Configuration
The development server runs on port 5173 by default. This can be changed in `vite.config.js`.

## Development Notes

- Uses Vue 3 Composition API for reactive state management
- Socket.IO client automatically handles reconnection
- Messages are stored in a reactive array
- Auto-scroll ensures new messages are visible
- Username comparison is case-sensitive
- Message timestamps are formatted for readability

## Browser Support

- Modern browsers with ES6+ support
- Chrome, Firefox, Safari, Edge (latest versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

### Connection Issues
- Ensure the backend server is running on port 3000
- Check browser console for connection errors
- Verify CORS settings if connecting from different origin

### Messages Not Appearing
- Check browser console for Socket.IO errors
- Verify socket connection is established
- Ensure backend is broadcasting messages correctly

### Username Not Updating
- Check for validation errors in the modal
- Verify username is not already taken
- Check browser console for error messages

