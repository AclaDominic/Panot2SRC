<template>
  <div class="chat-container">
    <!-- Header with username and menu -->
    <header class="chat-header">
      <div class="header-content">
        <h1>Activity 2 - </h1>
        <div class="user-info">
          <span class="username-display">{{ username }}</span>
          <div class="menu-container">
            <button class="menu-button" @click="toggleMenu" aria-label="Menu">
              <span class="menu-dots">⋮</span>
            </button>
            <div v-if="showMenu" class="menu-dropdown">
              <button @click="openChangeUsernameModal" class="menu-item">
                Change Username
              </button>
              <button @click="openViewUsersModal" class="menu-item">
                View Users
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="user-count">
        <span>{{ activeUsers }} user{{ activeUsers !== 1 ? 's' : '' }} online</span>
      </div>
    </header>

    <!-- Messages container -->
    <div class="messages-container" ref="messagesContainer">
      <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.type, { 'own-message': msg.isOwn }]">
        <div v-if="msg.type === 'system'" class="system-message">
          <span class="system-text">{{ msg.content }}</span>
          <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
        </div>
        <div v-else class="user-message" :class="{ 'message-own': msg.isOwn, 'message-other': !msg.isOwn }">
          <span v-if="!msg.isOwn" class="message-username">{{ msg.username }}:</span>
          <span class="message-text">{{ msg.message }}</span>
          <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
        </div>
      </div>
    </div>

    <!-- Message input -->
    <div class="input-container">
      <input
        v-model="newMessage"
        @keyup.enter="sendMessage"
        type="text"
        placeholder="Type your message..."
        class="message-input"
      />
      <button @click="sendMessage" class="send-button">Send</button>
    </div>

    <!-- Change Username Modal -->
    <div v-show="showChangeUsernameModal" class="modal-overlay" @click="closeChangeUsernameModal">
      <div class="modal-content" @click.stop>
        <h2>Change Username</h2>
        <input
          v-model="newUsername"
          @keyup.enter="changeUsername"
          type="text"
          placeholder="Enter new username"
          class="username-input"
          ref="usernameInput"
        />
        <div v-if="usernameError" class="error-message">{{ usernameError }}</div>
        <div class="modal-buttons">
          <button @click="changeUsername" class="btn-primary">Change</button>
          <button @click="closeChangeUsernameModal" class="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>

    <!-- View Users Modal -->
    <div v-show="showViewUsersModal" class="modal-overlay" @click="closeViewUsersModal">
      <div class="modal-content user-list-modal" @click.stop>
        <h2>Active Users</h2>
        <div class="user-search-container">
          <input
            v-model="userSearchQuery"
            type="text"
            placeholder="Search users..."
            class="user-search-input"
          />
        </div>
        <div class="user-list-container">
          <div
            v-for="user in filteredUsers"
            :key="user.username"
            class="user-list-item"
            :class="{ 'user-inactive': !user.isActive }"
          >
            <span class="user-status-indicator" :class="{ 'active': user.isActive, 'inactive': !user.isActive }"></span>
            <span class="user-list-name">{{ user.username }}<span v-if="user.username === username" class="you-label"> (you)</span></span>
            <span v-if="!user.isActive" class="user-status-text">(Disconnected)</span>
          </div>
          <div v-if="filteredUsers.length === 0" class="no-users-message">
            No users found
          </div>
        </div>
        <div class="modal-buttons">
          <button @click="closeViewUsersModal" class="btn-primary">Close</button>
        </div>
      </div>
    </div>

    <!-- Toast Notifications -->
    <div class="toast-container">
      <div
        v-for="(toast, index) in toasts"
        :key="toast.id"
        class="toast"
        :class="toast.type"
      >
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { inject, ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

export default {
  name: 'App',
  setup() {
    const socket = inject('socket')
    const username = ref('')
    const newMessage = ref('')
    const messages = ref([])
    const activeUsers = ref(0)
    const showMenu = ref(false)
    const showChangeUsernameModal = ref(false)
    const showViewUsersModal = ref(false)
    const newUsername = ref('')
    const usernameError = ref('')
    const messagesContainer = ref(null)
    const usernameInput = ref(null)
    const toasts = ref([])
    const usersList = ref([])
    const userSearchQuery = ref('')
    let toastIdCounter = 0

    // Format timestamp
    const formatTime = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    // Scroll to bottom of messages
    const scrollToBottom = () => {
      nextTick(() => {
        if (messagesContainer.value) {
          messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
        }
      })
    }

    // Toggle menu
    const toggleMenu = () => {
      showMenu.value = !showMenu.value
    }

    // Close menu when clicking outside
    const handleClickOutside = (event) => {
      if (!event.target.closest('.menu-container')) {
        showMenu.value = false
      }
    }

    // Open change username modal
    const openChangeUsernameModal = () => {
      showChangeUsernameModal.value = true
      showMenu.value = false
      newUsername.value = username.value
      usernameError.value = ''
      nextTick(() => {
        if (usernameInput.value) {
          usernameInput.value.focus()
        }
      })
    }

    // Close change username modal
    const closeChangeUsernameModal = () => {
      showChangeUsernameModal.value = false
      newUsername.value = ''
      usernameError.value = ''
    }

    // Open view users modal
    const openViewUsersModal = () => {
      showViewUsersModal.value = true
      showMenu.value = false
      userSearchQuery.value = ''
      // Request current user list from server
      socket.emit('get-user-list')
    }

    // Close view users modal
    const closeViewUsersModal = () => {
      showViewUsersModal.value = false
      userSearchQuery.value = ''
    }

    // Add or update user in list
    const addOrUpdateUser = (username, isActive = true) => {
      const existingUserIndex = usersList.value.findIndex(u => u.username === username)
      if (existingUserIndex > -1) {
        // Update existing user
        usersList.value[existingUserIndex].isActive = isActive
      } else {
        // Add new user at the bottom
        usersList.value.push({ username, isActive })
      }
    }

    // Filtered users based on search query
    const filteredUsers = computed(() => {
      if (!userSearchQuery.value.trim()) {
        return usersList.value
      }
      const query = userSearchQuery.value.toLowerCase().trim()
      return usersList.value.filter(user => 
        user.username.toLowerCase().includes(query)
      )
    })

    // Change username
    const changeUsername = () => {
      if (!newUsername.value.trim()) {
        usernameError.value = 'Username cannot be empty'
        return
      }

      usernameError.value = ''
      socket.emit('change-username', { username: newUsername.value.trim() })
    }

    // Send message
    const sendMessage = () => {
      if (!newMessage.value.trim()) {
        return
      }

      socket.emit('message', { message: newMessage.value.trim() })
      newMessage.value = ''
    }

    // Add message to list
    const addMessage = (msg) => {
      messages.value.push(msg)
      scrollToBottom()
    }

    // Show toast notification
    const showToast = (message, type = 'info') => {
      const toast = {
        id: toastIdCounter++,
        message,
        type
      }
      toasts.value.push(toast)
      
      // Auto remove after 3 seconds
      setTimeout(() => {
        const index = toasts.value.findIndex(t => t.id === toast.id)
        if (index > -1) {
          toasts.value.splice(index, 1)
        }
      }, 3000)
    }

    // Socket event listeners
    onMounted(() => {
      // Username assigned on connection
      socket.on('username-assigned', (assignedUsername) => {
        username.value = assignedUsername
        addOrUpdateUser(assignedUsername, true)
      })

      // User joined notification
      socket.on('user-joined', (data) => {
        showToast(`${data.username} joined the chat`, 'info')
        addOrUpdateUser(data.username, true)
      })

      // User left notification
      socket.on('user-left', (data) => {
        addMessage({
          type: 'system',
          content: `${data.username} left the chat`,
          timestamp: data.timestamp
        })
        addOrUpdateUser(data.username, false)
      })

      // Receive message
      socket.on('message', (data) => {
        addMessage({
          type: 'user',
          username: data.username,
          message: data.message,
          timestamp: data.timestamp,
          isOwn: data.username === username.value
        })
      })

      // User count update
      socket.on('user-count', (count) => {
        activeUsers.value = count
      })

      // Username changed successfully
      socket.on('username-changed', (newName) => {
        const oldName = username.value
        username.value = newName
        closeChangeUsernameModal()
        showToast(`You changed your username to ${newName}`, 'success')
        // Update own username in user list
        const userIndex = usersList.value.findIndex(u => u.username === oldName)
        if (userIndex > -1) {
          usersList.value[userIndex].username = newName
        }
      })

      // Username change error
      socket.on('username-change-error', (error) => {
        usernameError.value = error.message
      })

      // Username changed notification (from other users)
      socket.on('username-changed-notification', (data) => {
        addMessage({
          type: 'system',
          content: `${data.oldUsername} changed their username to ${data.newUsername}`,
          timestamp: data.timestamp
        })
        // Update username in user list
        const userIndex = usersList.value.findIndex(u => u.username === data.oldUsername)
        if (userIndex > -1) {
          usersList.value[userIndex].username = data.newUsername
        }
      })

      // Receive user list from server
      socket.on('user-list', (userList) => {
        usersList.value = userList.map(user => ({
          username: user.username,
          isActive: user.isActive
        }))
      })

      // Click outside handler for menu
      document.addEventListener('click', handleClickOutside)
    })

    onUnmounted(() => {
      socket.off('username-assigned')
      socket.off('user-joined')
      socket.off('user-left')
      socket.off('message')
      socket.off('user-count')
      socket.off('username-changed')
      socket.off('username-change-error')
      socket.off('username-changed-notification')
      socket.off('user-list')
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      username,
      newMessage,
      messages,
      activeUsers,
      showMenu,
      showChangeUsernameModal,
      showViewUsersModal,
      newUsername,
      usernameError,
      messagesContainer,
      usernameInput,
      toasts,
      usersList,
      userSearchQuery,
      filteredUsers,
      formatTime,
      toggleMenu,
      openChangeUsernameModal,
      closeChangeUsernameModal,
      openViewUsersModal,
      closeViewUsersModal,
      changeUsername,
      sendMessage
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.chat-container {
  width: 100%;
  max-width: 800px;
  height: 90vh;
  max-height: 700px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.chat-header h1 {
  font-size: 24px;
  font-weight: 600;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
  position: relative;
}

.username-display {
  font-size: 16px;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 12px;
  border-radius: 20px;
}

.menu-container {
  position: relative;
}

.menu-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.menu-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.menu-dots {
  font-size: 20px;
  line-height: 1;
  transform: rotate(90deg);
  display: inline-block;
}

.menu-dropdown {
  position: absolute;
  top: 45px;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 160px;
  z-index: 1000;
  overflow: hidden;
}

.menu-item {
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: white;
  color: #333;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 14px;
}

.menu-item:hover {
  background: #f5f5f5;
}

.user-count {
  font-size: 14px;
  opacity: 0.9;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fa;
}

.message {
  margin-bottom: 12px;
  animation: fadeIn 0.3s ease-in;
  display: flex;
}

.message.own-message {
  justify-content: flex-end;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.system-message {
  text-align: center;
  padding: 8px;
  background: #e9ecef;
  border-radius: 8px;
  font-size: 13px;
  color: #6c757d;
}

.system-text {
  display: block;
  margin-bottom: 4px;
}

.user-message {
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: baseline;
  max-width: 70%;
  word-wrap: break-word;
}

.message-other {
  background: white;
  align-self: flex-start;
}

.message-own {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  align-self: flex-end;
}

.message-username {
  font-weight: 600;
  color: #667eea;
  font-size: 14px;
}

.message-text {
  flex: 1;
  font-size: 14px;
  word-break: break-word;
}

.message-other .message-text {
  color: #333;
}

.message-own .message-text {
  color: white;
}

.message-time {
  font-size: 11px;
  margin-left: auto;
}

.message-other .message-time {
  color: #999;
}

.message-own .message-time {
  color: rgba(255, 255, 255, 0.8);
}

.input-container {
  display: flex;
  padding: 20px;
  background: white;
  border-top: 1px solid #e9ecef;
  gap: 10px;
}

.message-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 24px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.message-input:focus {
  border-color: #667eea;
}

.send-button {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.send-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.send-button:active {
  transform: translateY(0);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  animation: fadeIn 0.2s;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  min-width: 300px;
  max-width: 90%;
}

.user-list-modal {
  min-width: 400px;
  max-width: 500px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.user-search-container {
  margin-bottom: 20px;
}

.user-search-input {
  width: 100%;
  padding: 10px 14px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.user-search-input:focus {
  border-color: #667eea;
}

.user-list-container {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
  margin-bottom: 20px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 10px;
}

.user-list-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  background: #f8f9fa;
  transition: background 0.2s;
  gap: 12px;
}

.user-list-item:hover {
  background: #e9ecef;
}

.user-list-item.user-inactive {
  opacity: 0.5;
  background: #f1f1f1;
}

.user-status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.user-status-indicator.active {
  background: #28a745;
  box-shadow: 0 0 4px rgba(40, 167, 69, 0.5);
}

.user-status-indicator.inactive {
  background: #6c757d;
}

.user-list-name {
  flex: 1;
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.user-inactive .user-list-name {
  color: #6c757d;
}

.you-label {
  color: #667eea;
  font-weight: 600;
  font-style: italic;
}

.user-status-text {
  font-size: 12px;
  color: #6c757d;
  font-style: italic;
}

.no-users-message {
  text-align: center;
  padding: 40px 20px;
  color: #6c757d;
  font-size: 14px;
}

.user-list-container::-webkit-scrollbar {
  width: 6px;
}

.user-list-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.user-list-container::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

.user-list-container::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.modal-content h2 {
  margin-bottom: 20px;
  color: #333;
  font-size: 24px;
}

.username-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 10px;
  outline: none;
  transition: border-color 0.2s;
}

.username-input:focus {
  border-color: #667eea;
}

.error-message {
  color: #dc3545;
  font-size: 13px;
  margin-bottom: 15px;
}

.modal-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.btn-primary,
.btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-1px);
}

.btn-secondary {
  background: #e9ecef;
  color: #333;
}

.btn-secondary:hover {
  background: #dee2e6;
}

/* Scrollbar styling */
.messages-container::-webkit-scrollbar {
  width: 8px;
}

.messages-container::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.messages-container::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Toast Notifications */
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.toast {
  background: white;
  padding: 14px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 250px;
  max-width: 400px;
  animation: slideInRight 0.3s ease-out, fadeOut 0.3s ease-in 2.7s;
  pointer-events: auto;
  display: flex;
  align-items: center;
  border-left: 4px solid;
}

.toast.info {
  border-left-color: #667eea;
}

.toast.success {
  border-left-color: #28a745;
}

.toast.error {
  border-left-color: #dc3545;
}

.toast-message {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
}

.toast.success .toast-message {
  color: #155724;
}

.toast.error .toast-message {
  color: #721c24;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes fadeOut {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}

/* Responsive design */
@media (max-width: 768px) {
  .chat-container {
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .user-info {
    width: 100%;
    justify-content: space-between;
  }
}
</style>

