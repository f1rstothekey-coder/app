/**
 * WebSocket Game Service
 * Handles real-time multiplayer communication
 */

class GameSocket {
  constructor() {
    this.socket = null;
    this.playerId = this.getOrCreatePlayerId();
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.isConnected = false;
    this.pendingMessages = [];
  }

  getOrCreatePlayerId() {
    let playerId = localStorage.getItem('arena_player_id');
    if (!playerId) {
      playerId = 'player_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('arena_player_id', playerId);
    }
    return playerId;
  }

  getWebSocketUrl() {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || '';
    // Convert HTTP URL to WebSocket URL
    const wsProtocol = backendUrl.startsWith('https') ? 'wss' : 'ws';
    const baseUrl = backendUrl.replace(/^https?:\/\//, '');
    return `${wsProtocol}://${baseUrl}/api/ws/${this.playerId}`;
  }

  connect() {
    return new Promise((resolve, reject) => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      const wsUrl = this.getWebSocketUrl();
      console.log('Connecting to WebSocket:', wsUrl);
      
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        
        // Send any pending messages
        while (this.pendingMessages.length > 0) {
          const msg = this.pendingMessages.shift();
          this.send(msg);
        }
        
        // Start heartbeat
        this.startHeartbeat();
        resolve();
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (e) {
          console.error('Failed to parse message:', e);
        }
      };

      this.socket.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        this.isConnected = false;
        this.stopHeartbeat();
        
        // Auto-reconnect
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          setTimeout(() => {
            console.log(`Reconnecting... attempt ${this.reconnectAttempts}`);
            this.connect().catch(console.error);
          }, this.reconnectDelay * this.reconnectAttempts);
        }
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        reject(error);
      };
    });
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected) {
        this.send({ type: 'ping' });
      }
    }, 30000); // Ping every 30 seconds
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
  }

  handleMessage(data) {
    const { type } = data;
    
    // Call all listeners for this message type
    if (this.listeners.has(type)) {
      this.listeners.get(type).forEach(callback => callback(data));
    }
    
    // Call global listeners
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(callback => callback(data));
    }
  }

  on(type, callback) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(type).delete(callback);
    };
  }

  off(type, callback) {
    if (this.listeners.has(type)) {
      this.listeners.get(type).delete(callback);
    }
  }

  send(message) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      // Queue message for when connection is established
      this.pendingMessages.push(message);
    }
  }

  disconnect() {
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.isConnected = false;
  }

  // Game-specific methods
  
  quickMatch(playerName) {
    this.send({
      type: 'quick_match',
      player_name: playerName
    });
  }

  cancelMatchmaking() {
    this.send({
      type: 'cancel_matchmaking'
    });
  }

  createRoom(playerName, selectedMap = 'classic', pointCap = 10) {
    this.send({
      type: 'create_room',
      player_name: playerName,
      selected_map: selectedMap,
      point_cap: pointCap
    });
  }

  joinRoom(roomCode, playerName) {
    this.send({
      type: 'join_room',
      room_code: roomCode,
      player_name: playerName
    });
  }

  sendGameAction(action) {
    this.send({
      type: 'game_action',
      action: action
    });
  }

  sendMarbleShot(marblePosition, velocity) {
    this.sendGameAction({
      action_type: 'marble_shot',
      marble_position: marblePosition,
      velocity: velocity
    });
  }

  sendScore(newScore) {
    this.sendGameAction({
      action_type: 'score',
      new_score: newScore
    });
  }

  sendTurnEnd() {
    this.sendGameAction({
      action_type: 'turn_end'
    });
  }

  sendMarblePositions(positions) {
    this.sendGameAction({
      action_type: 'marble_position',
      positions: positions
    });
  }

  sendChat(message) {
    this.send({
      type: 'chat',
      message: message
    });
  }

  leaveRoom() {
    this.send({
      type: 'leave_room'
    });
  }

  requestRematch() {
    this.send({
      type: 'rematch_request'
    });
  }

  acceptRematch() {
    this.send({
      type: 'rematch_accept'
    });
  }
}

// Singleton instance
const gameSocket = new GameSocket();

export default gameSocket;
