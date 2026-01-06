import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { X, Trophy, Medal, Crown, TrendingUp, User } from 'lucide-react';
import { 
  getLeaderboard, 
  getTopPlayers, 
  getPlayerRank,
  updateLeaderboard,
  getLeaderboardStats
} from '../utils/leaderboard';
import { getUserData } from '../utils/gameProgress';
import { toast } from 'sonner';

const LeaderboardScreen = ({ onClose }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [activeTab, setActiveTab] = useState('global'); // global, near
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const userData = getUserData();
  const stats = getLeaderboardStats();

  useEffect(() => {
    loadLeaderboard();
    
    // Check if player has name
    if (userData.playerName) {
      setPlayerName(userData.playerName);
    } else if (userData.stats.gamesWon > 0) {
      setShowNameInput(true);
    }
  }, []);

  const loadLeaderboard = () => {
    const data = getTopPlayers(50);
    setLeaderboard(data);
  };

  const handleSaveName = () => {
    if (!playerName.trim()) {
      toast.error('Please enter a name');
      return;
    }
    
    if (playerName.length < 2 || playerName.length > 20) {
      toast.error('Name must be 2-20 characters');
      return;
    }
    
    updateLeaderboard(playerName.trim());
    loadLeaderboard();
    setShowNameInput(false);
    toast.success('Name saved! You\'re on the leaderboard!');
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
    return <span className="text-sm text-muted-foreground">#{rank}</span>;
  };

  const getRankBgColor = (rank) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-yellow-500/30';
    if (rank === 2) return 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border-gray-400/30';
    if (rank === 3) return 'bg-gradient-to-r from-amber-600/20 to-orange-500/20 border-amber-600/30';
    return '';
  };

  const isCurrentPlayer = (entryName) => {
    return userData.playerName && 
           entryName.toLowerCase() === userData.playerName.toLowerCase();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-background/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="card-game max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Trophy className="h-8 w-8 text-primary" />
            <div>
              <h2 className="text-3xl font-bold text-foreground">Leaderboard</h2>
              <p className="text-sm text-muted-foreground">
                {stats.totalPlayers} players competing
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Name Input */}
        <AnimatePresence>
          {showNameInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="p-4 bg-primary/5 border-primary/20">
                <h3 className="font-semibold text-foreground mb-2">Join the Leaderboard!</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Enter your name to appear on the leaderboard
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    maxLength={20}
                    className="flex-1"
                    onKeyPress={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <Button onClick={handleSaveName} className="btn-game btn-primary">
                    Save
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="p-3 text-center">
            <Trophy className="h-6 w-6 mx-auto mb-1 text-primary" />
            <p className="text-lg font-bold text-foreground">
              {stats.topPlayer?.playerName || '-'}
            </p>
            <p className="text-xs text-muted-foreground">Top Player</p>
          </Card>
          <Card className="p-3 text-center">
            <TrendingUp className="h-6 w-6 mx-auto mb-1 text-primary" />
            <p className="text-lg font-bold text-foreground">{stats.averageWinRate}%</p>
            <p className="text-xs text-muted-foreground">Avg Win Rate</p>
          </Card>
          <Card className="p-3 text-center">
            <User className="h-6 w-6 mx-auto mb-1 text-primary" />
            <p className="text-lg font-bold text-foreground">{stats.totalPlayers}</p>
            <p className="text-xs text-muted-foreground">Total Players</p>
          </Card>
        </div>

        {/* Current Player Card */}
        {userData.playerName && (
          <Card className="p-4 mb-6 bg-primary/5 border-primary/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                  <User className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{userData.playerName}</p>
                  <p className="text-sm text-muted-foreground">
                    {userData.stats.gamesWon} wins • {userData.stats.gamesPlayed} games
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">
                  #{getPlayerRank(userData.playerName) || '-'}
                </p>
                <p className="text-xs text-muted-foreground">Your Rank</p>
              </div>
            </div>
          </Card>
        )}

        {/* Leaderboard List */}
        <div className="space-y-2">
          <h3 className="font-semibold text-foreground mb-3">Top Players</h3>
          
          {leaderboard.length === 0 ? (
            <Card className="p-8 text-center">
              <Trophy className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No players yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Be the first to join the leaderboard!
              </p>
            </Card>
          ) : (
            leaderboard.map((entry, index) => {
              const rank = index + 1;
              const isCurrent = isCurrentPlayer(entry.playerName);
              
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className={`p-4 ${getRankBgColor(rank)} ${
                      isCurrent ? 'ring-2 ring-primary' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <div className="w-12 flex items-center justify-center">
                        {getRankIcon(rank)}
                      </div>
                      
                      {/* Player Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground truncate">
                            {entry.playerName}
                          </p>
                          {isCurrent && (
                            <Badge variant="default" className="text-xs">You</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {entry.gamesWon} wins • {entry.gamesPlayed} games
                        </p>
                      </div>
                      
                      {/* Stats */}
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">
                          {entry.winRate}%
                        </p>
                        <p className="text-xs text-muted-foreground">Win Rate</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        {userData.playerName && (
          <div className="mt-6 pt-4 border-t border-border">
            <Button
              variant="outline"
              className="w-full rounded-xl"
              onClick={() => setShowNameInput(true)}
            >
              Change Name
            </Button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default LeaderboardScreen;
