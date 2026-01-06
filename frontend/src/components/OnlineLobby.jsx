import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  Users, 
  Globe, 
  Link, 
  Copy, 
  Check, 
  Loader2, 
  ArrowLeft,
  Swords,
  UserPlus,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import gameSocket from '../services/gameSocket';

const OnlineLobby = ({ playerName, onStartGame, onBack }) => {
  const [mode, setMode] = useState('menu'); // menu, quickmatch, create, join
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [createdRoom, setCreatedRoom] = useState(null);
  const [joinedRoom, setJoinedRoom] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Connect to WebSocket when component mounts
    const connect = async () => {
      setIsConnecting(true);
      try {
        await gameSocket.connect();
        setIsConnecting(false);
      } catch (err) {
        console.error('Failed to connect:', err);
        setError('Failed to connect to server');
        setIsConnecting(false);
      }
    };
    connect();

    // Set up message listeners
    const unsubMatch = gameSocket.on('match_found', (data) => {
      console.log('Match found:', data);
      setIsSearching(false);
      toast.success('Match found!');
      onStartGame({
        room: data.room,
        role: data.role,
        isOnline: true
      });
    });

    const unsubQueued = gameSocket.on('matchmaking_queued', (data) => {
      console.log('Queued for matchmaking:', data);
      toast.info(data.message);
    });

    const unsubRoomCreated = gameSocket.on('room_created', (data) => {
      console.log('Room created:', data);
      setCreatedRoom(data.room);
      toast.success(`Room created! Code: ${data.room.code}`);
    });

    const unsubRoomJoined = gameSocket.on('room_joined', (data) => {
      console.log('Room joined:', data);
      setJoinedRoom(data.room);
      toast.success('Joined room!');
      onStartGame({
        room: data.room,
        role: data.role,
        isOnline: true
      });
    });

    const unsubPlayerJoined = gameSocket.on('player_joined', (data) => {
      console.log('Player joined:', data);
      toast.success(`${data.guest_name} joined!`);
      onStartGame({
        room: data.room,
        role: 'host',
        isOnline: true
      });
    });

    const unsubError = gameSocket.on('error', (data) => {
      console.error('Server error:', data);
      setError(data.message);
      toast.error(data.message);
    });

    const unsubCancelled = gameSocket.on('matchmaking_cancelled', () => {
      setIsSearching(false);
      toast.info('Matchmaking cancelled');
    });

    return () => {
      unsubMatch();
      unsubQueued();
      unsubRoomCreated();
      unsubRoomJoined();
      unsubPlayerJoined();
      unsubError();
      unsubCancelled();
    };
  }, [onStartGame]);

  const handleQuickMatch = () => {
    setMode('quickmatch');
    setIsSearching(true);
    setError('');
    gameSocket.quickMatch(playerName);
  };

  const handleCancelSearch = () => {
    gameSocket.cancelMatchmaking();
    setIsSearching(false);
    setMode('menu');
  };

  const handleCreateRoom = () => {
    setMode('create');
    setError('');
    gameSocket.createRoom(playerName);
  };

  const handleJoinRoom = () => {
    if (!roomCode || roomCode.length < 4) {
      setError('Please enter a valid room code');
      return;
    }
    setError('');
    gameSocket.joinRoom(roomCode.toUpperCase(), playerName);
  };

  const copyRoomCode = () => {
    if (createdRoom) {
      navigator.clipboard.writeText(createdRoom.code);
      setCopied(true);
      toast.success('Room code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBack = () => {
    if (mode === 'quickmatch' && isSearching) {
      gameSocket.cancelMatchmaking();
    }
    if (mode !== 'menu') {
      setMode('menu');
      setCreatedRoom(null);
      setError('');
    } else {
      onBack();
    }
  };

  if (isConnecting) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground">Connecting to server...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Online Play</h2>
          <p className="text-sm text-muted-foreground">Playing as {playerName}</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'menu' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Quick Match */}
            <Card 
              className="p-6 cursor-pointer hover:bg-muted/50 transition-all hover:scale-[1.02]"
              onClick={handleQuickMatch}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                  <Swords className="h-7 w-7 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-foreground">Quick Match</h3>
                  <p className="text-sm text-muted-foreground">Find a random opponent</p>
                </div>
                <Globe className="h-5 w-5 text-muted-foreground" />
              </div>
            </Card>

            {/* Create Room */}
            <Card 
              className="p-6 cursor-pointer hover:bg-muted/50 transition-all hover:scale-[1.02]"
              onClick={handleCreateRoom}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                  <UserPlus className="h-7 w-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-foreground">Create Room</h3>
                  <p className="text-sm text-muted-foreground">Invite a friend with code</p>
                </div>
                <Link className="h-5 w-5 text-muted-foreground" />
              </div>
            </Card>

            {/* Join Room */}
            <Card 
              className="p-6 cursor-pointer hover:bg-muted/50 transition-all hover:scale-[1.02]"
              onClick={() => setMode('join')}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <Users className="h-7 w-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-foreground">Join Room</h3>
                  <p className="text-sm text-muted-foreground">Enter a room code</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {mode === 'quickmatch' && (
          <motion.div
            key="quickmatch"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="p-8 text-center space-y-6">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                <div className="absolute inset-2 rounded-full bg-primary/30 animate-pulse" />
                <div className="absolute inset-4 rounded-full bg-primary flex items-center justify-center">
                  <Swords className="h-8 w-8 text-primary-foreground" />
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold text-foreground">Finding Opponent...</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Searching for players around the world
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">This may take a moment</span>
              </div>

              <Button 
                variant="outline" 
                onClick={handleCancelSearch}
                className="w-full"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel Search
              </Button>
            </Card>
          </motion.div>
        )}

        {mode === 'create' && (
          <motion.div
            key="create"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="p-8 text-center space-y-6">
              {createdRoom ? (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto">
                    <Check className="h-8 w-8 text-green-500" />
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">Room Created!</h3>
                    <p className="text-sm text-muted-foreground mt-2">
                      Share this code with your friend
                    </p>
                  </div>

                  <div className="relative">
                    <div className="text-4xl font-mono font-bold tracking-[0.3em] text-primary bg-primary/10 rounded-xl p-4">
                      {createdRoom.code}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={copyRoomCode}
                    >
                      {copied ? (
                        <Check className="h-5 w-5 text-green-500" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Waiting for opponent to join...</span>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>Creating room...</span>
                </div>
              )}
            </Card>
          </motion.div>
        )}

        {mode === 'join' && (
          <motion.div
            key="join"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="p-8 space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold text-foreground">Join Room</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Enter the room code from your friend
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="ENTER CODE"
                  className="text-center text-2xl font-mono tracking-[0.2em] h-14"
                  maxLength={6}
                />
                
                {error && (
                  <p className="text-sm text-destructive text-center">{error}</p>
                )}

                <Button 
                  onClick={handleJoinRoom}
                  className="w-full h-12"
                  disabled={roomCode.length < 4}
                >
                  <Users className="h-5 w-5 mr-2" />
                  Join Room
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OnlineLobby;
