import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { X, User, Edit2, Check } from 'lucide-react';
import { getUserData, saveUserData } from '../utils/gameProgress';
import { updateLeaderboard } from '../utils/leaderboard';
import { toast } from 'sonner';

const PlayerNameModal = ({ onClose }) => {
  const userData = getUserData();
  const [playerName, setPlayerName] = useState(userData.playerName || '');
  const [isEditing, setIsEditing] = useState(!userData.playerName);

  const handleSave = () => {
    if (!playerName.trim()) {
      toast.error('Please enter a name');
      return;
    }
    
    if (playerName.length < 2 || playerName.length > 20) {
      toast.error('Name must be 2-20 characters');
      return;
    }
    
    // Save to user data
    userData.playerName = playerName.trim();
    saveUserData(userData);
    
    // Update leaderboard if player has wins
    if (userData.stats.gamesWon > 0) {
      updateLeaderboard(playerName.trim());
    }
    
    toast.success('Name saved!');
    onClose();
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
        className="card-game max-w-md w-full"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <User className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">Player Name</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {!isEditing && userData.playerName ? (
            <Card className="p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <User className="h-10 w-10 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground mb-2">{userData.playerName}</p>
              <p className="text-sm text-muted-foreground mb-4">Your current name</p>
              <Button
                variant="outline"
                onClick={() => setIsEditing(true)}
                className="w-full rounded-xl"
              >
                <Edit2 className="mr-2 h-4 w-4" />
                Change Name
              </Button>
            </Card>
          ) : (
            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Enter your player name
                  </label>
                  <Input
                    placeholder="Your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    maxLength={20}
                    className="text-lg"
                    onKeyPress={(e) => e.key === 'Enter' && handleSave()}
                    autoFocus
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    {playerName.length}/20 characters • This name will appear on the leaderboard
                  </p>
                </div>

                {userData.stats.gamesWon > 0 && (
                  <div className="p-3 rounded-lg bg-primary/10">
                    <p className="text-sm text-foreground">
                      💡 You have {userData.stats.gamesWon} wins! Set your name to join the leaderboard.
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  {userData.playerName && (
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 rounded-xl"
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    onClick={handleSave}
                    className="flex-1 btn-game btn-primary rounded-xl"
                    disabled={!playerName.trim()}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Save Name
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Info */}
          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground text-center">
              Your name will be displayed on the leaderboard and represents your achievements in the game.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PlayerNameModal;
