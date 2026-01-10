"""
Arena Marbles - Online Multiplayer Game Server
WebSocket-based real-time game synchronization
"""
from fastapi import FastAPI, APIRouter, WebSocket, WebSocketDisconnect, Request, Response, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import random
import string
import asyncio
import httpx
import bcrypt
import jwt
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Optional, Set
from datetime import datetime, timezone, timedelta
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Secret - generate a secure one for production
JWT_SECRET = os.environ.get('JWT_SECRET', 'arena-marbles-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
SESSION_EXPIRY_DAYS = 7

# Create the main app
app = FastAPI(title="Arena Marbles API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============================================================================
# MODELS
# ============================================================================

class Player(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    connected: bool = True
    color: str = "hsl(150 40% 60%)"
    trail: str = "none"

class GameRoom(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str  # 6-character room code
    host_id: str
    guest_id: Optional[str] = None
    host_name: str
    guest_name: Optional[str] = None
    status: str = "waiting"  # waiting, playing, finished
    selected_map: str = "classic"
    point_cap: int = 10
    scores: Dict[str, int] = {"host": 0, "guest": 0}
    current_turn: str = "host"  # host or guest
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    game_state: Dict = {}

class MatchmakingEntry(BaseModel):
    player_id: str
    player_name: str
    websocket_id: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CreateRoomRequest(BaseModel):
    player_name: str
    player_id: Optional[str] = None

class JoinRoomRequest(BaseModel):
    room_code: str
    player_name: str
    player_id: Optional[str] = None

class QuickMatchRequest(BaseModel):
    player_name: str
    player_id: Optional[str] = None

# ============================================================================
# PLAYER DATA PERSISTENCE MODELS
# ============================================================================

class PlayerStats(BaseModel):
    gamesPlayed: int = 0
    gamesWon: int = 0
    totalPoints: int = 0
    player1Wins: int = 0
    player2Wins: int = 0
    highestScore: int = 0
    favoriteMap: str = "classic"
    totalHits: int = 0
    perfectGames: int = 0

class PlayerCustomization(BaseModel):
    player1Color: str = "hsl(150 40% 60%)"
    player2Color: str = "hsl(200 45% 65%)"
    player1Skin: str = "default"
    player2Skin: str = "default"
    player1Trail: str = "none"
    player2Trail: str = "none"

class UnlockedCustomizations(BaseModel):
    colors: List[str] = ["hsl(150 40% 60%)", "hsl(200 45% 65%)"]
    skins: List[str] = ["default"]
    trails: List[str] = ["none"]

class DailyChallenges(BaseModel):
    lastReset: Optional[str] = None
    todaysChallenges: List[dict] = []
    completedToday: List[str] = []

class PlayerData(BaseModel):
    playerId: str  # Unique identifier for the player
    playerName: str = ""
    stats: PlayerStats = PlayerStats()
    unlockedMaps: List[str] = ["classic", "openField", "corridor", "splitpath"]
    unlockedCustomizations: UnlockedCustomizations = UnlockedCustomizations()
    currentCustomization: PlayerCustomization = PlayerCustomization()
    achievements: dict = {}
    dailyChallenges: DailyChallenges = DailyChallenges()
    createdAt: str = ""
    lastPlayed: str = ""

class SavePlayerDataRequest(BaseModel):
    playerId: str
    data: dict  # Full player data object

# ============================================================================
# AUTHENTICATION MODELS
# ============================================================================

class RegisterRequest(BaseModel):
    username: str
    password: str
    displayName: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

class GoogleAuthRequest(BaseModel):
    sessionId: str

class AuthResponse(BaseModel):
    success: bool
    message: str
    user: Optional[dict] = None
    token: Optional[str] = None

# ============================================================================
# AUTHENTICATION HELPER FUNCTIONS
# ============================================================================

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify a password against its hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str, username: str) -> str:
    """Create a JWT token for a user"""
    payload = {
        "user_id": user_id,
        "username": username,
        "exp": datetime.now(timezone.utc) + timedelta(days=SESSION_EXPIRY_DAYS),
        "iat": datetime.now(timezone.utc)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_user(request: Request) -> Optional[dict]:
    """Get the current user from the request (cookie or Authorization header)"""
    # Try cookie first
    token = request.cookies.get("session_token")
    
    # Try Authorization header as fallback
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if not token:
        return None
    
    payload = decode_jwt_token(token)
    if not payload:
        return None
    
    # Get user from database
    user = await db.users.find_one(
        {"user_id": payload.get("user_id")},
        {"_id": 0, "password_hash": 0}
    )
    return user

# ============================================================================
# GAME MANAGER - Handles all game state and connections
# ============================================================================

class GameManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}  # player_id -> websocket
        self.player_rooms: Dict[str, str] = {}  # player_id -> room_id
        self.rooms: Dict[str, GameRoom] = {}  # room_id -> GameRoom
        self.matchmaking_queue: List[Dict] = []  # Players waiting for match
        self.lock = asyncio.Lock()
    
    def generate_room_code(self) -> str:
        """Generate a unique 6-character room code"""
        while True:
            code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
            if code not in [r.code for r in self.rooms.values()]:
                return code
    
    async def connect(self, websocket: WebSocket, player_id: str):
        """Register a new WebSocket connection"""
        await websocket.accept()
        self.active_connections[player_id] = websocket
        logger.info(f"Player {player_id} connected. Total connections: {len(self.active_connections)}")
    
    async def disconnect(self, player_id: str):
        """Handle player disconnection"""
        if player_id in self.active_connections:
            del self.active_connections[player_id]
        
        # Remove from matchmaking queue
        self.matchmaking_queue = [p for p in self.matchmaking_queue if p['player_id'] != player_id]
        
        # Handle room disconnection
        if player_id in self.player_rooms:
            room_id = self.player_rooms[player_id]
            if room_id in self.rooms:
                room = self.rooms[room_id]
                await self.handle_player_disconnect(room, player_id)
            del self.player_rooms[player_id]
        
        logger.info(f"Player {player_id} disconnected. Total connections: {len(self.active_connections)}")
    
    async def handle_player_disconnect(self, room: GameRoom, player_id: str):
        """Notify other player when opponent disconnects"""
        other_player_id = None
        if room.host_id == player_id:
            other_player_id = room.guest_id
        elif room.guest_id == player_id:
            other_player_id = room.host_id
        
        if other_player_id and other_player_id in self.active_connections:
            await self.send_to_player(other_player_id, {
                "type": "opponent_disconnected",
                "message": "Your opponent has disconnected"
            })
        
        # Mark room as finished
        room.status = "finished"
    
    async def send_to_player(self, player_id: str, message: dict):
        """Send message to a specific player"""
        if player_id in self.active_connections:
            try:
                await self.active_connections[player_id].send_json(message)
            except Exception as e:
                logger.error(f"Error sending to player {player_id}: {e}")
    
    async def broadcast_to_room(self, room_id: str, message: dict, exclude_player: str = None):
        """Send message to all players in a room"""
        if room_id not in self.rooms:
            return
        
        room = self.rooms[room_id]
        players = [room.host_id]
        if room.guest_id:
            players.append(room.guest_id)
        
        for player_id in players:
            if player_id != exclude_player:
                await self.send_to_player(player_id, message)
    
    async def create_room(self, host_id: str, host_name: str, selected_map: str = "classic", point_cap: int = 10) -> GameRoom:
        """Create a new game room"""
        room = GameRoom(
            code=self.generate_room_code(),
            host_id=host_id,
            host_name=host_name,
            selected_map=selected_map,
            point_cap=point_cap
        )
        self.rooms[room.id] = room
        self.player_rooms[host_id] = room.id
        
        # Save to database
        await db.game_rooms.insert_one({
            **room.model_dump(),
            'created_at': room.created_at.isoformat()
        })
        
        logger.info(f"Room created: {room.code} by {host_name}")
        return room
    
    async def join_room(self, room_code: str, guest_id: str, guest_name: str) -> Optional[GameRoom]:
        """Join an existing room by code"""
        for room in self.rooms.values():
            if room.code == room_code and room.status == "waiting":
                room.guest_id = guest_id
                room.guest_name = guest_name
                room.status = "playing"
                self.player_rooms[guest_id] = room.id
                
                # Update in database
                await db.game_rooms.update_one(
                    {"id": room.id},
                    {"$set": {"guest_id": guest_id, "guest_name": guest_name, "status": "playing"}}
                )
                
                # Notify host
                await self.send_to_player(room.host_id, {
                    "type": "player_joined",
                    "guest_name": guest_name,
                    "room": room.model_dump()
                })
                
                logger.info(f"Player {guest_name} joined room {room_code}")
                return room
        return None
    
    async def find_match(self, player_id: str, player_name: str) -> Optional[GameRoom]:
        """Try to find a match or add to queue"""
        async with self.lock:
            # Check if there's someone waiting
            if self.matchmaking_queue:
                # Found a match!
                opponent = self.matchmaking_queue.pop(0)
                
                # Create room with opponent as host
                room = await self.create_room(
                    host_id=opponent['player_id'],
                    host_name=opponent['player_name']
                )
                
                # Join as guest
                room.guest_id = player_id
                room.guest_name = player_name
                room.status = "playing"
                self.player_rooms[player_id] = room.id
                
                # Notify both players
                await self.send_to_player(opponent['player_id'], {
                    "type": "match_found",
                    "room": room.model_dump(),
                    "role": "host"
                })
                
                logger.info(f"Match found: {opponent['player_name']} vs {player_name}")
                return room
            else:
                # Add to queue
                self.matchmaking_queue.append({
                    'player_id': player_id,
                    'player_name': player_name,
                    'timestamp': datetime.now(timezone.utc)
                })
                logger.info(f"Player {player_name} added to matchmaking queue. Queue size: {len(self.matchmaking_queue)}")
                return None
    
    async def cancel_matchmaking(self, player_id: str):
        """Remove player from matchmaking queue"""
        self.matchmaking_queue = [p for p in self.matchmaking_queue if p['player_id'] != player_id]
    
    def get_room_by_player(self, player_id: str) -> Optional[GameRoom]:
        """Get the room a player is in"""
        if player_id in self.player_rooms:
            room_id = self.player_rooms[player_id]
            return self.rooms.get(room_id)
        return None
    
    async def update_game_state(self, room_id: str, game_state: dict, from_player: str):
        """Update and broadcast game state"""
        if room_id not in self.rooms:
            return
        
        room = self.rooms[room_id]
        room.game_state = game_state
        
        # Broadcast to other player
        await self.broadcast_to_room(room_id, {
            "type": "game_state_update",
            "game_state": game_state
        }, exclude_player=from_player)
    
    async def process_game_action(self, room_id: str, action: dict, from_player: str):
        """Process a game action (marble shot, score, etc.)"""
        if room_id not in self.rooms:
            return
        
        room = self.rooms[room_id]
        action_type = action.get('action_type')
        
        if action_type == 'marble_shot':
            # Broadcast marble shot to opponent
            await self.broadcast_to_room(room_id, {
                "type": "opponent_shot",
                "marble_position": action.get('marble_position'),
                "velocity": action.get('velocity'),
                "player": "host" if from_player == room.host_id else "guest"
            }, exclude_player=from_player)
        
        elif action_type == 'score':
            # Update scores
            scorer = "host" if from_player == room.host_id else "guest"
            room.scores[scorer] = action.get('new_score', room.scores[scorer] + 1)
            
            # Check for win
            if room.scores[scorer] >= room.point_cap:
                room.status = "finished"
                await self.broadcast_to_room(room_id, {
                    "type": "game_over",
                    "winner": scorer,
                    "final_scores": room.scores
                })
            else:
                await self.broadcast_to_room(room_id, {
                    "type": "score_update",
                    "scores": room.scores,
                    "scorer": scorer
                })
        
        elif action_type == 'turn_end':
            # Switch turns
            room.current_turn = "guest" if room.current_turn == "host" else "host"
            await self.broadcast_to_room(room_id, {
                "type": "turn_change",
                "current_turn": room.current_turn
            })
        
        elif action_type == 'marble_position':
            # Sync marble positions
            await self.broadcast_to_room(room_id, {
                "type": "marble_sync",
                "positions": action.get('positions')
            }, exclude_player=from_player)

# Global game manager instance
game_manager = GameManager()

# ============================================================================
# REST API ENDPOINTS
# ============================================================================

@api_router.get("/")
async def root():
    return {"message": "Arena Marbles API", "version": "2.0", "multiplayer": True}

@api_router.post("/rooms/create")
async def create_room(request: CreateRoomRequest):
    """Create a new game room"""
    player_id = request.player_id or str(uuid.uuid4())
    room = await game_manager.create_room(player_id, request.player_name)
    return {
        "success": True,
        "room": room.model_dump(),
        "player_id": player_id,
        "role": "host"
    }

@api_router.post("/rooms/join")
async def join_room(request: JoinRoomRequest):
    """Join an existing room by code"""
    player_id = request.player_id or str(uuid.uuid4())
    room = await game_manager.join_room(request.room_code.upper(), player_id, request.player_name)
    
    if room:
        return {
            "success": True,
            "room": room.model_dump(),
            "player_id": player_id,
            "role": "guest"
        }
    else:
        return {
            "success": False,
            "error": "Room not found or already full"
        }

@api_router.get("/rooms/{room_code}")
async def get_room(room_code: str):
    """Get room info by code"""
    for room in game_manager.rooms.values():
        if room.code == room_code.upper():
            return {"success": True, "room": room.model_dump()}
    return {"success": False, "error": "Room not found"}

@api_router.get("/matchmaking/status")
async def matchmaking_status():
    """Get current matchmaking queue status"""
    return {
        "queue_size": len(game_manager.matchmaking_queue),
        "active_rooms": len([r for r in game_manager.rooms.values() if r.status == "playing"]),
        "waiting_rooms": len([r for r in game_manager.rooms.values() if r.status == "waiting"])
    }

@api_router.get("/leaderboard")
async def get_leaderboard():
    """Get global leaderboard from player data"""
    try:
        # Get all players with names, sorted by wins
        players = await db.players.find(
            {"playerName": {"$ne": ""}},
            {"_id": 0, "playerName": 1, "stats.gamesWon": 1, "stats.gamesPlayed": 1}
        ).sort("stats.gamesWon", -1).limit(100).to_list(100)
        
        leaderboard = []
        for i, player in enumerate(players):
            leaderboard.append({
                "rank": i + 1,
                "name": player.get("playerName", "Unknown"),
                "wins": player.get("stats", {}).get("gamesWon", 0),
                "gamesPlayed": player.get("stats", {}).get("gamesPlayed", 0)
            })
        
        return {"success": True, "leaderboard": leaderboard}
    except Exception as e:
        logger.error(f"Error fetching leaderboard: {e}")
        return {"success": False, "leaderboard": [], "error": str(e)}

# ============================================================================
# PLAYER DATA PERSISTENCE ENDPOINTS
# ============================================================================

@api_router.post("/player/save")
async def save_player_data(request: SavePlayerDataRequest):
    """Save or update player data to MongoDB"""
    try:
        player_id = request.playerId
        data = request.data
        
        # Ensure playerId is set in the data
        data["playerId"] = player_id
        data["lastPlayed"] = datetime.now(timezone.utc).isoformat()
        
        # Upsert - update if exists, insert if not
        result = await db.players.update_one(
            {"playerId": player_id},
            {"$set": data},
            upsert=True
        )
        
        logger.info(f"Saved player data for {player_id}, playerName: {data.get('playerName', '')}")
        
        return {
            "success": True,
            "playerId": player_id,
            "modified": result.modified_count > 0,
            "upserted": result.upserted_id is not None
        }
    except Exception as e:
        logger.error(f"Error saving player data: {e}")
        return {"success": False, "error": str(e)}

@api_router.get("/player/{player_id}")
async def get_player_data(player_id: str):
    """Load player data from MongoDB"""
    try:
        player = await db.players.find_one(
            {"playerId": player_id},
            {"_id": 0}
        )
        
        if player:
            logger.info(f"Loaded player data for {player_id}, playerName: {player.get('playerName', '')}")
            return {"success": True, "data": player}
        else:
            logger.info(f"No player data found for {player_id}")
            return {"success": False, "data": None, "error": "Player not found"}
    except Exception as e:
        logger.error(f"Error loading player data: {e}")
        return {"success": False, "data": None, "error": str(e)}

@api_router.get("/player/by-name/{player_name}")
async def get_player_by_name(player_name: str):
    """Find player by name (for login/recovery)"""
    try:
        player = await db.players.find_one(
            {"playerName": {"$regex": f"^{player_name}$", "$options": "i"}},
            {"_id": 0}
        )
        
        if player:
            return {"success": True, "data": player}
        else:
            return {"success": False, "data": None, "error": "Player not found"}
    except Exception as e:
        logger.error(f"Error finding player by name: {e}")
        return {"success": False, "data": None, "error": str(e)}

@api_router.get("/player/check-name/{player_name}")
async def check_name_availability(player_name: str, current_player_id: Optional[str] = None):
    """Check if a player name is available (not already taken by another player)"""
    try:
        # Search for existing player with this name (case-insensitive)
        query = {"playerName": {"$regex": f"^{player_name}$", "$options": "i"}}
        
        # If current_player_id is provided, exclude that player from the search
        # (allows a player to keep their own name)
        if current_player_id:
            query["playerId"] = {"$ne": current_player_id}
        
        existing_player = await db.players.find_one(query, {"_id": 0, "playerId": 1, "playerName": 1})
        
        if existing_player:
            logger.info(f"Name '{player_name}' is already taken by player {existing_player.get('playerId')}")
            return {
                "success": True, 
                "available": False, 
                "message": "This name is already taken by another player"
            }
        else:
            return {
                "success": True, 
                "available": True, 
                "message": "Name is available"
            }
    except Exception as e:
        logger.error(f"Error checking name availability: {e}")
        return {"success": False, "available": False, "error": str(e)}

# ============================================================================
# AUTHENTICATION ENDPOINTS
# ============================================================================

@api_router.post("/auth/register")
async def register(request: RegisterRequest, response: Response):
    """Register a new user with username and password"""
    try:
        username = request.username.strip().lower()
        display_name = request.displayName or request.username
        
        # Validate username
        if len(username) < 3 or len(username) > 20:
            return {"success": False, "message": "Username must be 3-20 characters"}
        
        if not username.isalnum():
            return {"success": False, "message": "Username can only contain letters and numbers"}
        
        # Validate password
        if len(request.password) < 6:
            return {"success": False, "message": "Password must be at least 6 characters"}
        
        # Check if username already exists
        existing_user = await db.users.find_one({"username": username})
        if existing_user:
            return {"success": False, "message": "Username already taken"}
        
        # Check if display name already exists (for leaderboard uniqueness)
        existing_display = await db.users.find_one({
            "displayName": {"$regex": f"^{display_name}$", "$options": "i"}
        })
        if existing_display:
            return {"success": False, "message": "Display name already taken"}
        
        # Create user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "username": username,
            "displayName": display_name,
            "password_hash": hash_password(request.password),
            "authMethod": "password",
            "email": None,
            "picture": None,
            "stats": {
                "gamesPlayed": 0,
                "gamesWon": 0,
                "totalPoints": 0,
                "player1Wins": 0,
                "player2Wins": 0,
                "highestScore": 0,
                "favoriteMap": "classic",
                "totalHits": 0,
                "perfectGames": 0
            },
            "unlockedMaps": ["classic", "openField", "corridor", "splitpath"],
            "achievements": {},
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "lastLogin": datetime.now(timezone.utc).isoformat()
        }
        
        await db.users.insert_one(user_doc)
        
        # Create JWT token
        token = create_jwt_token(user_id, username)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=SESSION_EXPIRY_DAYS * 24 * 60 * 60,
            path="/"
        )
        
        # Return user data (without sensitive info)
        user_response = {k: v for k, v in user_doc.items() if k not in ["password_hash", "_id"]}
        
        logger.info(f"New user registered: {username}")
        return {"success": True, "message": "Registration successful", "user": user_response, "token": token}
    
    except Exception as e:
        logger.error(f"Registration error: {e}")
        return {"success": False, "message": "Registration failed"}

@api_router.post("/auth/login")
async def login(request: LoginRequest, response: Response):
    """Login with username and password"""
    try:
        username = request.username.strip().lower()
        
        # Find user
        user = await db.users.find_one({"username": username})
        if not user:
            return {"success": False, "message": "Invalid username or password"}
        
        # Verify password
        if not verify_password(request.password, user.get("password_hash", "")):
            return {"success": False, "message": "Invalid username or password"}
        
        # Update last login
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {"lastLogin": datetime.now(timezone.utc).isoformat()}}
        )
        
        # Create JWT token
        token = create_jwt_token(user["user_id"], username)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=SESSION_EXPIRY_DAYS * 24 * 60 * 60,
            path="/"
        )
        
        # Return user data
        user_response = {k: v for k, v in user.items() if k not in ["password_hash", "_id"]}
        
        logger.info(f"User logged in: {username}")
        return {"success": True, "message": "Login successful", "user": user_response, "token": token}
    
    except Exception as e:
        logger.error(f"Login error: {e}")
        return {"success": False, "message": "Login failed"}

@api_router.post("/auth/google")
async def google_auth(request: GoogleAuthRequest, response: Response):
    """Authenticate with Google OAuth via Emergent Auth"""
    try:
        session_id = request.sessionId
        
        # Get session data from Emergent Auth
        async with httpx.AsyncClient() as client:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
        
        if auth_response.status_code != 200:
            logger.error(f"Google auth failed: {auth_response.text}")
            return {"success": False, "message": "Google authentication failed"}
        
        google_data = auth_response.json()
        email = google_data.get("email")
        name = google_data.get("name")
        picture = google_data.get("picture")
        
        if not email:
            return {"success": False, "message": "Could not get email from Google"}
        
        # Check if user exists
        user = await db.users.find_one({"email": email})
        
        if user:
            # Update existing user
            await db.users.update_one(
                {"email": email},
                {"$set": {
                    "displayName": name or user.get("displayName"),
                    "picture": picture,
                    "lastLogin": datetime.now(timezone.utc).isoformat()
                }}
            )
            user_id = user["user_id"]
            display_name = name or user.get("displayName")
        else:
            # Create new user
            user_id = f"user_{uuid.uuid4().hex[:12]}"
            
            # Generate unique display name if name is taken
            display_name = name or email.split("@")[0]
            existing = await db.users.find_one({
                "displayName": {"$regex": f"^{display_name}$", "$options": "i"}
            })
            if existing:
                display_name = f"{display_name}_{uuid.uuid4().hex[:4]}"
            
            user_doc = {
                "user_id": user_id,
                "username": email.split("@")[0].lower(),
                "displayName": display_name,
                "email": email,
                "picture": picture,
                "authMethod": "google",
                "password_hash": None,
                "stats": {
                    "gamesPlayed": 0,
                    "gamesWon": 0,
                    "totalPoints": 0,
                    "player1Wins": 0,
                    "player2Wins": 0,
                    "highestScore": 0,
                    "favoriteMap": "classic",
                    "totalHits": 0,
                    "perfectGames": 0
                },
                "unlockedMaps": ["classic", "openField", "corridor", "splitpath"],
                "achievements": {},
                "createdAt": datetime.now(timezone.utc).isoformat(),
                "lastLogin": datetime.now(timezone.utc).isoformat()
            }
            await db.users.insert_one(user_doc)
            user = user_doc
        
        # Create JWT token
        token = create_jwt_token(user_id, email)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=SESSION_EXPIRY_DAYS * 24 * 60 * 60,
            path="/"
        )
        
        # Get updated user data
        user_data = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
        
        logger.info(f"Google auth successful: {email}")
        return {"success": True, "message": "Google login successful", "user": user_data, "token": token}
    
    except Exception as e:
        logger.error(f"Google auth error: {e}")
        return {"success": False, "message": "Google authentication failed"}

@api_router.get("/auth/me")
async def get_current_user_endpoint(request: Request):
    """Get the currently authenticated user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {"success": True, "user": user}

@api_router.post("/auth/logout")
async def logout(response: Response):
    """Logout the current user"""
    response.delete_cookie(key="session_token", path="/")
    return {"success": True, "message": "Logged out successfully"}

@api_router.post("/auth/update-stats")
async def update_user_stats(request: Request):
    """Update the authenticated user's stats after a game"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        body = await request.json()
        stats_update = body.get("stats", {})
        
        # Build update query
        update_fields = {}
        for key, value in stats_update.items():
            if key in ["gamesPlayed", "gamesWon", "totalPoints", "player1Wins", 
                      "player2Wins", "totalHits", "perfectGames"]:
                update_fields[f"stats.{key}"] = value
            elif key == "highestScore":
                # Only update if new score is higher
                if value > user.get("stats", {}).get("highestScore", 0):
                    update_fields[f"stats.{key}"] = value
        
        if update_fields:
            await db.users.update_one(
                {"user_id": user["user_id"]},
                {"$set": update_fields}
            )
        
        return {"success": True, "message": "Stats updated"}
    except Exception as e:
        logger.error(f"Error updating stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to update stats")

# ============================================================================
# WEBSOCKET ENDPOINT
# ============================================================================

@api_router.websocket("/ws/{player_id}")
async def websocket_endpoint(websocket: WebSocket, player_id: str):
    """Main WebSocket connection for real-time game communication"""
    await game_manager.connect(websocket, player_id)
    
    try:
        while True:
            data = await websocket.receive_json()
            message_type = data.get('type')
            
            if message_type == 'ping':
                await websocket.send_json({"type": "pong"})
            
            elif message_type == 'quick_match':
                player_name = data.get('player_name', 'Player')
                room = await game_manager.find_match(player_id, player_name)
                
                if room:
                    await websocket.send_json({
                        "type": "match_found",
                        "room": room.model_dump(),
                        "role": "guest"
                    })
                else:
                    await websocket.send_json({
                        "type": "matchmaking_queued",
                        "message": "Looking for opponent...",
                        "queue_position": len(game_manager.matchmaking_queue)
                    })
            
            elif message_type == 'cancel_matchmaking':
                await game_manager.cancel_matchmaking(player_id)
                await websocket.send_json({
                    "type": "matchmaking_cancelled"
                })
            
            elif message_type == 'create_room':
                player_name = data.get('player_name', 'Player')
                selected_map = data.get('selected_map', 'classic')
                point_cap = data.get('point_cap', 10)
                room = await game_manager.create_room(player_id, player_name, selected_map, point_cap)
                await websocket.send_json({
                    "type": "room_created",
                    "room": room.model_dump(),
                    "role": "host"
                })
            
            elif message_type == 'join_room':
                room_code = data.get('room_code', '').upper()
                player_name = data.get('player_name', 'Player')
                room = await game_manager.join_room(room_code, player_id, player_name)
                
                if room:
                    await websocket.send_json({
                        "type": "room_joined",
                        "room": room.model_dump(),
                        "role": "guest"
                    })
                else:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Room not found or already full"
                    })
            
            elif message_type == 'game_action':
                room = game_manager.get_room_by_player(player_id)
                if room:
                    await game_manager.process_game_action(room.id, data.get('action', {}), player_id)
            
            elif message_type == 'game_state':
                room = game_manager.get_room_by_player(player_id)
                if room:
                    await game_manager.update_game_state(room.id, data.get('state', {}), player_id)
            
            elif message_type == 'chat':
                room = game_manager.get_room_by_player(player_id)
                if room:
                    await game_manager.broadcast_to_room(room.id, {
                        "type": "chat",
                        "from": "host" if player_id == room.host_id else "guest",
                        "message": data.get('message', '')
                    }, exclude_player=player_id)
            
            elif message_type == 'leave_room':
                await game_manager.disconnect(player_id)
                # Reconnect without room
                await game_manager.connect(websocket, player_id)
                await websocket.send_json({
                    "type": "room_left"
                })
            
            elif message_type == 'rematch_request':
                room = game_manager.get_room_by_player(player_id)
                if room:
                    await game_manager.broadcast_to_room(room.id, {
                        "type": "rematch_request",
                        "from": "host" if player_id == room.host_id else "guest"
                    }, exclude_player=player_id)
            
            elif message_type == 'rematch_accept':
                room = game_manager.get_room_by_player(player_id)
                if room:
                    # Reset room for rematch
                    room.scores = {"host": 0, "guest": 0}
                    room.current_turn = "host"
                    room.status = "playing"
                    room.game_state = {}
                    
                    await game_manager.broadcast_to_room(room.id, {
                        "type": "rematch_started",
                        "room": room.model_dump()
                    })
    
    except WebSocketDisconnect:
        await game_manager.disconnect(player_id)
    except Exception as e:
        logger.error(f"WebSocket error for player {player_id}: {e}")
        await game_manager.disconnect(player_id)

# ============================================================================
# APP SETUP
# ============================================================================

# Include the router in the main app
app.include_router(api_router)

# Get allowed origins from environment or use defaults
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:8001",
    "https://marble-arena-2.preview.emergentagent.com",
]

# Add any additional origins from environment
import os
extra_origins = os.environ.get("ALLOWED_ORIGINS", "").split(",")
for origin in extra_origins:
    if origin.strip():
        ALLOWED_ORIGINS.append(origin.strip())

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
