import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { X, User, Edit2, Check, RotateCcw, Search, ArrowLeft, AlertCircle } from 'lucide-react';
import { getUserData, saveUserData, getPlayerId } from '../utils/gameProgress';
import { updateLeaderboard } from '../utils/leaderboard';
import { toast } from 'sonner';

const PLAYER_ID_KEY = 'arenaMarbles_playerId';

// Get backend URL
const getBackendUrl = () => {
  return process.env.REACT_APP_BACKEND_URL || '';
};

const PlayerNameModal = ({ onClose }) => {
  const userData = getUserData();
  const currentPlayerId = getPlayerId();
  const [playerName, setPlayerName] = useState(userData.playerName || '');
  const [isEditing, setIsEditing] = useState(!userData.playerName);
  const [mode, setMode] = useState('normal'); // 'normal', 'recover'
  const [recoverName, setRecoverName] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [nameError, setNameError] = useState('');

  // Check if name is available
  const checkNameAvailability = async (name) => {
    try {
      const backendUrl = getBackendUrl();
      if (!backendUrl) return { available: true };
      
      const response = await fetch(
        `${backendUrl}/api/player/check-name/${encodeURIComponent(name)}?current_player_id=${currentPlayerId}`
      );
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error checking name:', error);
      return { available: true }; // Allow on error to not block user
    }
  };

  const handleSave = async () => {
    if (!playerName.trim()) {
      toast.error('Please enter a name');
      return;
    }
    
    if (playerName.length < 2 || playerName.length > 20) {
      toast.error('Name must be 2-20 characters');
      return;
    }

    // If the name hasn't changed, just close
    if (playerName.trim().toLowerCase() === userData.playerName?.toLowerCase()) {
      onClose();
      return;
    }

    setIsSaving(true);
    setNameError('');

    try {
      // Check if name is already taken
      const availability = await checkNameAvailability(playerName.trim());
      
      if (!availability.available) {
        setNameError('This name is already taken. Please choose a different name.');
        toast.error('Name already taken!');
        setIsSaving(false);
        return;
      }
      
      // Save to user data
      userData.playerName = playerName.trim();
      saveUserData(userData);
      
      // Always add to leaderboard when name is set
      updateLeaderboard(playerName.trim());
      
      toast.success('Name saved!');
      onClose();
    } catch (error) {
      toast.error('Error saving name');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  // Clear error when name changes
  const handleNameChange = (e) => {
    setPlayerName(e.target.value);
    if (nameError) setNameError('');
  };

  const handleSearchAccount = async () => {
    if (!recoverName.trim()) {
      toast.error('Please enter a name to search');
      return;
    }

    setIsSearching(true);
    setSearchResult(null);

    try {
      const backendUrl = getBackendUrl();
      if (!backendUrl) {
        toast.error('Backend not available');
        setIsSearching(false);
        return;
      }

      const response = await fetch(`${backendUrl}/api/player/by-name/${encodeURIComponent(recoverName.trim())}`);
      const result = await response.json();

      if (result.success && result.data) {
        setSearchResult(result.data);
        toast.success('Account found!');
      } else {
        setSearchResult(null);
        toast.error('No account found with that name');
      }
    } catch (error) {
      console.error('Error searching for account:', error);
      toast.error('Error searching for account');
    } finally {
      setIsSearching(false);
    }
  };

  const handleRecoverAccount = () => {
    if (!searchResult) return;

    try {
      // Update local player ID to match the recovered account
      const recoveredPlayerId = searchResult.playerId;
      localStorage.setItem(PLAYER_ID_KEY, recoveredPlayerId);
      sessionStorage.setItem(PLAYER_ID_KEY, recoveredPlayerId);

      // Save the recovered data to localStorage
      const STORAGE_KEY = 'arenaMarbles_userProgress';
      localStorage.setItem(STORAGE_KEY, JSON.stringify(searchResult));
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(searchResult));

      toast.success(`Welcome back, ${searchResult.playerName}!`, {
        description: `Recovered ${searchResult.stats?.gamesWon || 0} wins and ${searchResult.stats?.gamesPlayed || 0} games played`
      });

      // Close modal and trigger refresh
      onClose();
      
      // Reload to apply recovered data
      window.location.reload();
    } catch (error) {
      console.error('Error recovering account:', error);
      toast.error('Error recovering account');
    }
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
            {mode === 'recover' && (
              <Button variant="ghost" size="icon" onClick={() => { setMode('normal'); setSearchResult(null); }} className="rounded-xl mr-1">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <User className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">
              {mode === 'recover' ? 'Recover Account' : 'Player Name'}
            </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Normal Mode */}
        {mode === 'normal' && (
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
                      onChange={handleNameChange}
                      maxLength={20}
                      className={`text-lg ${nameError ? 'border-red-500 focus:border-red-500' : ''}`}
                      onKeyPress={(e) => e.key === 'Enter' && !isSaving && handleSave()}
                      autoFocus
                    />
                    {nameError ? (
                      <div className="flex items-center gap-1 mt-2 text-red-500">
                        <AlertCircle className="h-3 w-3" />
                        <p className="text-xs">{nameError}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-2">
                        {playerName.length}/20 characters • Names must be unique
                      </p>
                    )}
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
                        disabled={isSaving}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      onClick={handleSave}
                      className="flex-1 btn-game btn-primary rounded-xl"
                      disabled={!playerName.trim() || isSaving}
                    >
                      {isSaving ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      ) : (
                        <Check className="mr-2 h-4 w-4" />
                      )}
                      {isSaving ? 'Checking...' : 'Save Name'}
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Recover Account Button */}
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                  <RotateCcw className="h-5 w-5 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Lost your progress?</p>
                  <p className="text-xs text-muted-foreground">Recover your account by name</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMode('recover')}
                  className="rounded-lg"
                >
                  Recover
                </Button>
              </div>
            </Card>

            {/* Info */}
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground text-center">
                Your name will be displayed on the leaderboard and represents your achievements in the game.
              </p>
            </div>
          </div>
        )}

        {/* Recover Mode */}
        {mode === 'recover' && (
          <div className="space-y-4">
            <Card className="p-6">
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-3">
                    <Search className="h-8 w-8 text-blue-500" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Enter the name you used before to recover your account and stats.
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Your previous name
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter your name"
                      value={recoverName}
                      onChange={(e) => setRecoverName(e.target.value)}
                      maxLength={20}
                      className="text-lg flex-1"
                      onKeyPress={(e) => e.key === 'Enter' && handleSearchAccount()}
                      autoFocus
                    />
                    <Button
                      onClick={handleSearchAccount}
                      disabled={!recoverName.trim() || isSearching}
                      className="rounded-xl"
                    >
                      {isSearching ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Search className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Search Result */}
                {searchResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg bg-green-500/10 border border-green-500/30"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                        <User className="h-6 w-6 text-green-500" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{searchResult.playerName}</p>
                        <p className="text-sm text-muted-foreground">Account found!</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="p-2 rounded bg-background/50 text-center">
                        <p className="text-lg font-bold text-foreground">{searchResult.stats?.gamesWon || 0}</p>
                        <p className="text-xs text-muted-foreground">Wins</p>
                      </div>
                      <div className="p-2 rounded bg-background/50 text-center">
                        <p className="text-lg font-bold text-foreground">{searchResult.stats?.gamesPlayed || 0}</p>
                        <p className="text-xs text-muted-foreground">Games</p>
                      </div>
                    </div>

                    <Button
                      onClick={handleRecoverAccount}
                      className="w-full btn-game rounded-xl bg-green-600 hover:bg-green-700"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Recover This Account
                    </Button>
                  </motion.div>
                )}
              </div>
            </Card>

            {/* Warning */}
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <p className="text-xs text-amber-600 dark:text-amber-400 text-center">
                ⚠️ Recovering will replace any current progress on this device with the recovered account data.
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default PlayerNameModal;
