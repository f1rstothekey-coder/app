import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GameCanvas from '../components/GameCanvas';
import Scoreboard from '../components/Scoreboard';
import GameControls from '../components/GameControls';
import GameRules from '../components/GameRules';
import MapSelector from '../components/MapSelector';
import ProfileScreen from '../components/ProfileScreen';
import CustomizationScreen from '../components/CustomizationScreen';
import LeaderboardScreen from '../components/LeaderboardScreen';
import PlayerNameModal from '../components/PlayerNameModal';
import OnlineLobby from '../components/OnlineLobby';
import GameModeSelector from '../components/GameModeSelector';
import PassAndPlayScreen from '../components/PassAndPlayScreen';
import AuthModal from '../components/AuthModal';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Play, RotateCcw, Info, User, Palette, Trophy, Edit2, Globe, Users, Bot, LogIn, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { updateGameStats, getUserData, initializeUserData } from '../utils/gameProgress';
import { updateChallengeProgress } from '../utils/dailyChallenges';
import { updateLeaderboard } from '../utils/leaderboard';
import { AI_LEVELS, calculateAIShot, getAIThinkingMessage, getAITauntMessage } from '../utils/aiOpponent';
import gameSocket from '../services/gameSocket';
import { useAuth } from '../contexts/AuthContext';

export default function GamePage() {
  // Auth state
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const [gameState, setGameState] = useState('menu'); // menu, modeSelect, mapSelect, playing, paused, online
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [showRules, setShowRules] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showPlayerName, setShowPlayerName] = useState(false);
  const [showPassAndPlay, setShowPassAndPlay] = useState(false); // Hot seat transition screen
  const [resetTrigger, setResetTrigger] = useState(0);
  const [selectedMap, setSelectedMap] = useState('classic');
  const [marbleCustomization, setMarbleCustomization] = useState(getUserData().currentCustomization);
  const [pointCap, setPointCap] = useState(10); // Points needed to win
  const [playerName, setPlayerName] = useState(getUserData().playerName || '');
  const [isLoading, setIsLoading] = useState(true); // Loading state for data sync
  
  // Get display name from auth user or local storage
  const displayName = isAuthenticated && user ? user.displayName : playerName;
  
  // Initialize user data from backend on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await initializeUserData();
        if (data) {
          setPlayerName(data.playerName || '');
          setMarbleCustomization(data.currentCustomization);
          console.log('[GamePage] Initialized with playerName:', data.playerName);
        }
      } catch (error) {
        console.error('[GamePage] Failed to initialize data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Update player name when auth user changes
  useEffect(() => {
    if (isAuthenticated && user?.displayName) {
      setPlayerName(user.displayName);
    }
  }, [isAuthenticated, user]);
  
  // Online multiplayer state
  const [isOnlineGame, setIsOnlineGame] = useState(false);
  const [onlineRoom, setOnlineRoom] = useState(null);
  const [playerRole, setPlayerRole] = useState(null); // 'host' or 'guest'
  const [opponentName, setOpponentName] = useState('');
  
  // AI mode state
  const [isAIGame, setIsAIGame] = useState(false);
  const [aiDifficulty, setAIDifficulty] = useState('medium');
  const [pendingAIShot, setPendingAIShot] = useState(null);
  const aiTurnTimerRef = useRef(null);
  const aiTurnProcessedRef = useRef(false); // Track if AI turn is already being processed
  
  // Derived state: AI is thinking when it's AI's turn and no pending shot yet
  const aiThinking = isAIGame && gameState === 'playing' && currentPlayer === 2 && !pendingAIShot;

  const startGame = () => {
    setGameState('playing');
    setScores({ player1: 0, player2: 0 });
    setCurrentPlayer(1);
    setResetTrigger(prev => prev + 1);
    if (isAIGame) {
      const level = AI_LEVELS[aiDifficulty.toUpperCase()];
      toast.success(`Game Started vs ${level.icon} ${level.name} AI! You begin`);
    } else {
      toast.success('Game Started! Player 1 begins');
    }
  };

  const showModeSelection = () => {
    setIsOnlineGame(false);
    setIsAIGame(false);
    setGameState('modeSelect');
  };

  const handleModeSelect = (mode) => {
    if (mode.type === 'local') {
      setIsAIGame(false);
      setGameState('mapSelect');
    } else if (mode.type === 'ai') {
      setIsAIGame(true);
      setAIDifficulty(mode.difficulty);
      setGameState('mapSelect');
    }
  };

  const showMapSelection = () => {
    setIsOnlineGame(false);
    setGameState('mapSelect');
  };

  const handleMapSelect = (mapId) => {
    setSelectedMap(mapId);
  };

  const confirmMapAndStart = () => {
    startGame();
  };

  const resetGame = () => {
    if (isOnlineGame) {
      gameSocket.leaveRoom();
    }
    setGameState('menu');
    setScores({ player1: 0, player2: 0 });
    setCurrentPlayer(1);
    setResetTrigger(prev => prev + 1);
    setIsOnlineGame(false);
    setOnlineRoom(null);
    setPlayerRole(null);
    setOpponentName('');
    toast.info('Game Reset');
  };

  // Online multiplayer handlers
  const showOnlineLobby = () => {
    // Re-read player name from localStorage in case it was updated
    const currentName = getUserData().playerName || '';
    setPlayerName(currentName);
    
    // Ensure player has a name for online play
    if (!currentName) {
      setShowPlayerName(true);
      toast.info('Please set your name first!');
      return;
    }
    setGameState('online');
  };

  const handleOnlineGameStart = ({ room, role, isOnline }) => {
    setIsOnlineGame(isOnline);
    setOnlineRoom(room);
    setPlayerRole(role);
    setSelectedMap(room.selected_map || 'classic');
    setPointCap(room.point_cap || 10);
    setOpponentName(role === 'host' ? room.guest_name : room.host_name);
    
    // Start the game
    setGameState('playing');
    setScores({ player1: 0, player2: 0 });
    setCurrentPlayer(1);
    setResetTrigger(prev => prev + 1);
    toast.success(`Game started against ${role === 'host' ? room.guest_name : room.host_name}!`);
  };

  // WebSocket event listeners for online play
  useEffect(() => {
    if (!isOnlineGame) return;

    const unsubOpponentShot = gameSocket.on('opponent_shot', (data) => {
      console.log('Opponent shot:', data);
      // The opponent's shot will be handled by syncing marble positions
    });

    const unsubScoreUpdate = gameSocket.on('score_update', (data) => {
      console.log('Score update:', data);
      const { scores: newScores, scorer } = data;
      setScores({
        player1: newScores.host,
        player2: newScores.guest
      });
      const scorerName = scorer === playerRole ? 'You' : opponentName;
      toast.success(`${scorerName} scored!`);
    });

    const unsubTurnChange = gameSocket.on('turn_change', (data) => {
      console.log('Turn change:', data);
      const isMyTurn = data.current_turn === playerRole;
      setCurrentPlayer(isMyTurn ? 1 : 2);
    });

    const unsubGameOver = gameSocket.on('game_over', (data) => {
      console.log('Game over:', data);
      const { winner, final_scores } = data;
      const didWin = winner === playerRole;
      
      setScores({
        player1: final_scores.host,
        player2: final_scores.guest
      });
      
      toast.success(didWin ? '🎉 You Win!' : '😢 You Lost', {
        description: `Final score: ${final_scores.host} - ${final_scores.guest}`,
        duration: 5000
      });
    });

    const unsubDisconnect = gameSocket.on('opponent_disconnected', (data) => {
      toast.error('Opponent disconnected', {
        description: 'The game has ended'
      });
      resetGame();
    });

    const unsubRematchRequest = gameSocket.on('rematch_request', (data) => {
      toast.info(`${opponentName} wants a rematch!`, {
        action: {
          label: 'Accept',
          onClick: () => gameSocket.acceptRematch()
        }
      });
    });

    const unsubRematchStarted = gameSocket.on('rematch_started', (data) => {
      setScores({ player1: 0, player2: 0 });
      setCurrentPlayer(1);
      setResetTrigger(prev => prev + 1);
      toast.success('Rematch started!');
    });

    return () => {
      unsubOpponentShot();
      unsubScoreUpdate();
      unsubTurnChange();
      unsubGameOver();
      unsubDisconnect();
      unsubRematchRequest();
      unsubRematchStarted();
    };
  }, [isOnlineGame, playerRole, opponentName]);

  const handleHit = (scoringPlayer) => {
    // Use the passed player if provided, otherwise fall back to currentPlayer
    const playerWhoScored = scoringPlayer || currentPlayer;
    const hitPlayer = playerWhoScored === 1 ? 'player1' : 'player2';
    
    console.log('=== HIT DETECTED ===');
    console.log('Scoring player (passed):', scoringPlayer);
    console.log('Current player:', currentPlayer);
    console.log('Player who scores:', playerWhoScored);
    console.log('Incrementing score for:', hitPlayer);
    console.log('Current scores before:', scores);
    
    setScores(prev => {
      const newScores = {
        ...prev,
        [hitPlayer]: prev[hitPlayer] + 1
      };
      
      console.log('New scores after hit:', newScores);
      
      // Check if game is won (reached point cap)
      if (newScores[hitPlayer] >= pointCap) {
        handleGameEnd(playerWhoScored, newScores);
      }
      
      return newScores;
    });
    
    toast.success(`Player ${playerWhoScored} scored!`, {
      description: `+1 point • ${pointCap - (scores[hitPlayer] + 1)} to win`,
    });
  };

  const handleGameEnd = (winner, finalScores) => {
    // Update game stats
    const userData = updateGameStats(
      winner,
      finalScores.player1,
      finalScores.player2,
      selectedMap
    );
    
    // Update leaderboard if player has a name
    if (userData.playerName) {
      updateLeaderboard(userData.playerName);
    }
    
    // Update daily challenges
    const completedChallenges = updateChallengeProgress({
      won: true,
      mapId: selectedMap,
      winnerScore: finalScores[`player${winner}`],
      loserScore: finalScores[`player${winner === 1 ? 2 : 1}`],
      gamesPlayedToday: userData.stats.gamesPlayed
    });
    
    // Show game over notification
    toast.success(`Player ${winner} Wins!`, {
      description: `${finalScores.player1} - ${finalScores.player2}`,
      duration: 5000
    });
    
    // Show completed challenges
    if (completedChallenges.length > 0) {
      setTimeout(() => {
        completedChallenges.forEach(challenge => {
          toast.success(`Challenge Completed!`, {
            description: challenge.description,
            duration: 4000
          });
        });
      }, 1000);
    }
    
    // Reset for next game
    setTimeout(() => {
      setGameState('mapSelect');
      setScores({ player1: 0, player2: 0 });
      setCurrentPlayer(1);
    }, 3000);
  };

  const switchTurn = useCallback(() => {
    console.log('=== SWITCHING TURN ===');
    console.log('From player:', currentPlayer);
    
    const newPlayer = currentPlayer === 1 ? 2 : 1;
    
    // Show Pass and Play screen for local 2-player mode (not AI, not online)
    if (!isAIGame && !isOnlineGame) {
      setShowPassAndPlay(true);
    }
    
    setCurrentPlayer(newPlayer);
    console.log('To player:', newPlayer);
  }, [currentPlayer, isAIGame, isOnlineGame]);

  // Handle Pass and Play confirmation
  const handlePassAndPlayReady = useCallback(() => {
    setShowPassAndPlay(false);
  }, []);

  // AI Turn Handler - triggered when it's the AI's turn (Player 2 in AI mode)
  useEffect(() => {
    // Clear any existing timer
    if (aiTurnTimerRef.current) {
      clearTimeout(aiTurnTimerRef.current);
      aiTurnTimerRef.current = null;
    }

    // Reset processing flag when it's player's turn
    if (currentPlayer === 1) {
      aiTurnProcessedRef.current = false;
      return;
    }

    // Only proceed if all conditions are met
    if (!isAIGame || gameState !== 'playing' || currentPlayer !== 2 || pendingAIShot) {
      return;
    }

    // Prevent re-triggering if already processing
    if (aiTurnProcessedRef.current) {
      console.log('AI turn already being processed, skipping');
      return;
    }

    console.log('AI Turn detected - preparing AI shot');
    aiTurnProcessedRef.current = true;

    const level = AI_LEVELS[aiDifficulty.toUpperCase()];
    const thinkingMessage = getAIThinkingMessage(aiDifficulty);
    
    toast.info(`${level.icon} ${thinkingMessage}`, { duration: level.reactionDelay });

    // Delay before AI takes shot (simulates thinking)
    aiTurnTimerRef.current = setTimeout(() => {
      // Double-check it's still AI's turn before setting pending shot
      if (currentPlayer === 2 && gameState === 'playing') {
        // Signal to GameCanvas that AI should shoot now
        setPendingAIShot({ ready: true, difficulty: aiDifficulty });
      }
    }, level.reactionDelay);

    return () => {
      if (aiTurnTimerRef.current) {
        clearTimeout(aiTurnTimerRef.current);
        aiTurnTimerRef.current = null;
      }
    };
  }, [isAIGame, gameState, currentPlayer, aiDifficulty, pendingAIShot]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-muted/20 to-accent/30">
      {/* Header */}
      <header className="w-full py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-primary shadow-lg" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Arena Marbles</h1>
              <p className="text-sm text-muted-foreground">2-Player Battle</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            {/* Player Name Display */}
            {playerName ? (
              <Button
                variant="outline"
                className="rounded-xl hidden sm:flex items-center gap-2"
                onClick={() => setShowPlayerName(true)}
              >
                <User className="h-4 w-4" />
                <span className="font-medium">{playerName}</span>
                <Edit2 className="h-3 w-3 opacity-50" />
              </Button>
            ) : (
              <Button
                variant="outline"
                className="rounded-xl hidden sm:flex items-center gap-2 animate-pulse"
                onClick={() => setShowPlayerName(true)}
              >
                <User className="h-4 w-4" />
                <span>Set Name</span>
              </Button>
            )}
            
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() => setShowProfile(true)}
            >
              <User className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() => setShowCustomization(true)}
            >
              <Palette className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-xl"
              onClick={() => setShowRules(!showRules)}
            >
              <Info className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-8 gap-8">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row items-start gap-8">
          {/* Scoreboard - Left Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="w-full lg:w-64 order-2 lg:order-1"
          >
            <Scoreboard
              scores={scores}
              currentPlayer={currentPlayer}
              gameState={gameState}
              pointCap={pointCap}
            />
          </motion.div>

          {/* Game Canvas - Center */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex-1 order-1 lg:order-2"
          >
            <GameCanvas
              gameState={gameState}
              currentPlayer={currentPlayer}
              onHit={handleHit}
              onTurnEnd={switchTurn}
              resetTrigger={resetTrigger}
              selectedMap={selectedMap}
              marbleCustomization={marbleCustomization}
              isAIGame={isAIGame}
              aiDifficulty={aiDifficulty}
              aiThinking={aiThinking}
              pendingAIShot={pendingAIShot}
              onAIShotExecuted={() => setPendingAIShot(null)}
            />
          </motion.div>

          {/* Controls - Right Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="w-full lg:w-64 order-3"
          >
            <GameControls
              gameState={gameState}
              onStart={startGame}
              onReset={resetGame}
              currentPlayer={currentPlayer}
            />
          </motion.div>
        </div>

        {/* Game Menu Overlay */}
        <AnimatePresence>
          {gameState === 'menu' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-md flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="card-game max-w-md w-full mx-4 text-center space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="text-4xl font-bold text-foreground">Arena Marbles</h2>
                  <p className="text-muted-foreground">2-Player Battle Arena</p>
                </div>

                <div className="space-y-4">
                  {/* Local Play */}
                  <Button
                    className="w-full btn-game btn-primary text-lg h-14"
                    onClick={showModeSelection}
                  >
                    <Users className="mr-2 h-5 w-5" />
                    Play Game
                  </Button>
                  
                  {/* Online Play */}
                  <Button
                    className="w-full btn-game text-lg h-14 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
                    onClick={showOnlineLobby}
                  >
                    <Globe className="mr-2 h-5 w-5" />
                    Play Online
                  </Button>
                  
                  {/* Login/Account Section */}
                  {isAuthenticated ? (
                    <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {user?.picture ? (
                            <img src={user.picture} alt="" className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-foreground">{user?.displayName}</p>
                            <p className="text-xs text-muted-foreground">
                              {user?.authMethod === 'google' ? 'Google Account' : 'Logged in'}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={logout}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <LogOut className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      className="w-full rounded-xl h-12 btn-game"
                      onClick={() => setShowAuthModal(true)}
                    >
                      <LogIn className="mr-2 h-4 w-4" />
                      Sign In / Create Account
                    </Button>
                  )}
                  
                  {/* Guest Name Button - only show if not logged in and no local name */}
                  {!isAuthenticated && !playerName && (
                    <Button
                      variant="outline"
                      className="w-full rounded-xl h-12 border-primary/50 animate-pulse"
                      onClick={() => setShowPlayerName(true)}
                    >
                      <User className="mr-2 h-4 w-4" />
                      Set Guest Name
                    </Button>
                  )}
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="rounded-xl h-12"
                      onClick={() => setShowLeaderboard(true)}
                    >
                      <Trophy className="mr-2 h-4 w-4" />
                      Leaderboard
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="rounded-xl h-12"
                      onClick={() => setShowProfile(true)}
                    >
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Button>
                  </div>
                  
                  <Button
                    variant="outline"
                    className="w-full rounded-xl text-base h-12"
                    onClick={() => setShowCustomization(true)}
                  >
                    <Palette className="mr-2 h-4 w-4" />
                    Customize Marbles
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full rounded-xl text-base h-12"
                    onClick={() => setShowRules(!showRules)}
                  >
                    <Info className="mr-2 h-4 w-4" />
                    How to Play
                  </Button>
                </div>

                <div className="pt-4 border-t border-border">
                  {playerName ? (
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">Playing as</p>
                      <Button
                        variant="ghost"
                        onClick={() => setShowPlayerName(true)}
                        className="text-foreground font-semibold hover:text-primary"
                      >
                        {playerName}
                        <Edit2 className="ml-2 h-3 w-3 opacity-50" />
                      </Button>
                    </div>
                  ) : !isAuthenticated ? (
                    <p className="text-sm text-muted-foreground text-center">
                      Sign in or set a guest name to join the leaderboard!
                    </p>
                  ) : null}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mode Selection Overlay */}
        <AnimatePresence>
          {gameState === 'modeSelect' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 p-4 overflow-y-auto"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full py-8 min-h-full flex items-center justify-center"
              >
                <GameModeSelector
                  onSelectMode={handleModeSelect}
                  onBack={() => setGameState('menu')}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map Selection Overlay */}
        <AnimatePresence>
          {gameState === 'mapSelect' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 p-4 overflow-y-auto"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full py-8 min-h-full"
              >
                <MapSelector
                  selectedMap={selectedMap}
                  onSelectMap={handleMapSelect}
                  onConfirm={confirmMapAndStart}
                  pointCap={pointCap}
                  onPointCapChange={setPointCap}
                  onBack={() => setGameState('modeSelect')}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Online Lobby Overlay */}
        <AnimatePresence>
          {gameState === 'online' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <OnlineLobby
                  playerName={playerName}
                  onStartGame={handleOnlineGameStart}
                  onBack={() => setGameState('menu')}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rules Panel */}
        <AnimatePresence>
          {showRules && (
            <GameRules onClose={() => setShowRules(false)} />
          )}
        </AnimatePresence>

        {/* Profile Screen */}
        <AnimatePresence>
          {showProfile && (
            <ProfileScreen 
              onClose={() => setShowProfile(false)} 
              onEditName={() => {
                setShowProfile(false);
                setShowPlayerName(true);
              }}
            />
          )}
        </AnimatePresence>

        {/* Customization Screen */}
        <AnimatePresence>
          {showCustomization && (
            <CustomizationScreen 
              onClose={() => setShowCustomization(false)}
              onApply={(customization) => setMarbleCustomization(customization)}
            />
          )}
        </AnimatePresence>

        {/* Leaderboard Screen */}
        <AnimatePresence>
          {showLeaderboard && (
            <LeaderboardScreen onClose={() => setShowLeaderboard(false)} />
          )}
        </AnimatePresence>

        {/* Player Name Modal */}
        <AnimatePresence>
          {showPlayerName && (
            <PlayerNameModal 
              onClose={() => {
                setShowPlayerName(false);
                // Refresh player name from storage
                setPlayerName(getUserData().playerName || '');
              }} 
            />
          )}
        </AnimatePresence>

        {/* Pass and Play Screen (Hot Seat Mode) */}
        <AnimatePresence>
          {showPassAndPlay && gameState === 'playing' && (
            <PassAndPlayScreen
              currentPlayer={currentPlayer}
              onReady={handlePassAndPlayReady}
              marbleCustomization={marbleCustomization}
            />
          )}
        </AnimatePresence>

        {/* Auth Modal */}
        <AnimatePresence>
          {showAuthModal && (
            <AuthModal 
              onClose={() => setShowAuthModal(false)}
              onSuccess={() => {
                // Refresh data after login
                if (user?.displayName) {
                  setPlayerName(user.displayName);
                }
              }}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 px-4 text-center text-sm text-muted-foreground">
        <p>Drag to aim • Release to launch • Hit opponent to score</p>
      </footer>
    </div>
  );
}