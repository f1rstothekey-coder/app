import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { 
  Trophy, Target, Zap, Star, Award, TrendingUp, 
  Calendar, X, Lock, Check, User, Edit2, Copy, RefreshCw
} from 'lucide-react';
import { 
  getUserData, 
  getCurrentTier, 
  TIERS,
  getNextUnlock,
  getAllAchievements,
  getPlayerId,
  initializeUserData,
  saveUserData
} from '../utils/gameProgress';
import { getTodaysChallenges } from '../utils/dailyChallenges';
import { toast } from 'sonner';

const ProfileScreen = ({ onClose, onEditName }) => {
  const [userData, setUserData] = useState(getUserData());
  const [activeTab, setActiveTab] = useState('stats'); // stats, achievements, challenges
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showPlayerId, setShowPlayerId] = useState(false);
  
  const currentTier = getCurrentTier(userData.stats.gamesWon);
  const nextUnlock = getNextUnlock(userData.stats.gamesWon);
  const achievements = getAllAchievements();
  const todaysChallenges = getTodaysChallenges();
  const playerId = getPlayerId();

  // Refresh data from backend
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const freshData = await initializeUserData();
      if (freshData) {
        setUserData(freshData);
        toast.success('Profile refreshed!');
      }
    } catch (error) {
      toast.error('Failed to refresh');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Copy player ID to clipboard
  const copyPlayerId = () => {
    navigator.clipboard.writeText(playerId);
    toast.success('Player ID copied!');
  };

  const getNextTier = () => {
    const tierKeys = Object.keys(TIERS);
    const currentIndex = tierKeys.findIndex(key => key === currentTier.key);
    if (currentIndex < tierKeys.length - 1) {
      const nextKey = tierKeys[currentIndex + 1];
      return { key: nextKey, ...TIERS[nextKey] };
    }
    return null;
  };

  const nextTier = getNextTier();
  const tierProgress = nextTier 
    ? ((userData.stats.gamesWon - currentTier.minWins) / (nextTier.minWins - currentTier.minWins)) * 100
    : 100;

  const winRate = userData.stats.gamesPlayed > 0 
    ? Math.round((userData.stats.gamesWon / userData.stats.gamesPlayed) * 100)
    : 0;

  const stats = [
    { icon: Trophy, label: 'Games Won', value: userData.stats.gamesWon, color: 'text-yellow-500' },
    { icon: Target, label: 'Games Played', value: userData.stats.gamesPlayed, color: 'text-blue-500' },
    { icon: Zap, label: 'Total Hits', value: userData.stats.totalHits, color: 'text-orange-500' },
    { icon: Star, label: 'Perfect Games', value: userData.stats.perfectGames, color: 'text-purple-500' },
  ];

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
          <div>
            <h2 className="text-3xl font-bold text-foreground">Your Profile</h2>
            <p className="text-sm text-muted-foreground">Track your progress & achievements</p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="rounded-xl"
            >
              <RefreshCw className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Player Identity Card */}
        <Card className="p-6 mb-6 bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 border-primary/30">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold shadow-lg border-4 border-white/20"
              style={{ backgroundColor: currentTier.color }}
            >
              {userData.playerName ? userData.playerName.charAt(0).toUpperCase() : '?'}
            </div>
            
            {/* Name & Info */}
            <div className="flex-1">
              {userData.playerName ? (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-2xl font-bold text-foreground">{userData.playerName}</h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={onEditName}
                      className="h-7 w-7 p-0 rounded-full"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      className="text-sm font-semibold"
                      style={{ backgroundColor: `${currentTier.color}30`, color: currentTier.color, borderColor: currentTier.color }}
                    >
                      {currentTier.name} Tier
                    </Badge>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{winRate}% Win Rate</span>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-lg text-muted-foreground mb-2">No name set</p>
                  <Button onClick={onEditName} size="sm" className="rounded-lg">
                    <User className="mr-2 h-4 w-4" />
                    Set Your Name
                  </Button>
                </>
              )}
            </div>

            {/* Quick Stats */}
            <div className="hidden sm:flex gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">{userData.stats.gamesWon}</p>
                <p className="text-xs text-muted-foreground">Wins</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground">{userData.stats.gamesPlayed}</p>
                <p className="text-xs text-muted-foreground">Played</p>
              </div>
            </div>
          </div>

          {/* Player ID (collapsible) */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <button 
              onClick={() => setShowPlayerId(!showPlayerId)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              {showPlayerId ? '▼' : '▶'} Player ID (for support)
            </button>
            {showPlayerId && (
              <div className="mt-2 flex items-center gap-2">
                <code className="text-xs bg-black/20 px-2 py-1 rounded font-mono text-muted-foreground">
                  {playerId}
                </code>
                <Button variant="ghost" size="sm" onClick={copyPlayerId} className="h-6 w-6 p-0">
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </Card>

        {/* Tier Progress */}
        {nextTier && (
          <Card className="p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">Progress to {nextTier.name}</span>
              </div>
              <span className="text-sm font-medium text-foreground">
                {userData.stats.gamesWon} / {nextTier.minWins} wins
              </span>
            </div>
            <Progress value={tierProgress} className="h-3" />
            <p className="text-xs text-muted-foreground mt-2">
              Win {nextTier.minWins - userData.stats.gamesWon} more games to reach {nextTier.name} tier
            </p>
          </Card>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'stats' ? 'default' : 'outline'}
            onClick={() => setActiveTab('stats')}
            className="flex-1 rounded-xl"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Stats
          </Button>
          <Button
            variant={activeTab === 'achievements' ? 'default' : 'outline'}
            onClick={() => setActiveTab('achievements')}
            className="flex-1 rounded-xl"
          >
            <Award className="h-4 w-4 mr-2" />
            Achievements
          </Button>
          <Button
            variant={activeTab === 'challenges' ? 'default' : 'outline'}
            onClick={() => setActiveTab('challenges')}
            className="flex-1 rounded-xl"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Daily
          </Button>
        </div>

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <Card key={index} className="p-4 text-center">
                  <stat.icon className={`h-8 w-8 mx-auto mb-2 ${stat.color}`} />
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </Card>
              ))}
            </div>

            {/* Next Unlock */}
            {nextUnlock && (
              <Card className="p-4 bg-accent/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-foreground">Next Map Unlock</p>
                      <p className="text-sm text-muted-foreground">
                        Win {nextUnlock.winsNeeded} more {nextUnlock.winsNeeded === 1 ? 'game' : 'games'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">
                      {userData.stats.gamesWon} / {nextUnlock.totalRequired}
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {/* Win Rate Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-3">Performance</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Win Rate</span>
                    <span className="font-medium text-foreground">{winRate}%</span>
                  </div>
                  <Progress value={winRate} className="h-2" />
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Player 1 Wins</p>
                    <p className="text-lg font-bold text-primary">{userData.stats.player1Wins}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Player 2 Wins</p>
                    <p className="text-lg font-bold text-secondary">{userData.stats.player2Wins}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Account Info */}
            <Card className="p-4 bg-muted/30">
              <h3 className="font-semibold text-foreground mb-2 text-sm">Account Info</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Maps Unlocked</p>
                  <p className="font-medium text-foreground">{userData.unlockedMaps?.length || 4} / 21</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Achievements</p>
                  <p className="font-medium text-foreground">
                    {achievements.filter(a => a.unlocked).length} / {achievements.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Favorite Map</p>
                  <p className="font-medium text-foreground capitalize">
                    {userData.stats.favoriteMap || 'Classic'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Highest Score</p>
                  <p className="font-medium text-foreground">{userData.stats.highestScore || 0}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {achievements.filter(a => a.unlocked).length} / {achievements.length} unlocked
              </p>
              <Progress 
                value={(achievements.filter(a => a.unlocked).length / achievements.length) * 100} 
                className="w-32 h-2"
              />
            </div>
            {achievements.map((achievement) => (
              <Card 
                key={achievement.id}
                className={`p-4 ${achievement.unlocked ? 'bg-primary/5 border-primary/20' : 'opacity-60'}`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{achievement.name}</h4>
                      {achievement.unlocked && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                    <Badge variant={achievement.unlocked ? "default" : "outline"} className="text-xs">
                      Reward: {achievement.reward.type === 'color' ? 'New Color' : `${achievement.reward.value} Trail`}
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
          </motion.div>
        )}

        {/* Daily Challenges Tab */}
        {activeTab === 'challenges' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <p className="text-sm text-muted-foreground mb-4">
              Complete daily challenges to earn rewards!
            </p>
            {todaysChallenges.map((challenge) => (
              <Card 
                key={challenge.id}
                className={`p-4 ${challenge.completed ? 'bg-success/10 border-success/20' : ''}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium text-foreground">{challenge.description}</h4>
                      {challenge.completed && (
                        <Badge className="bg-success text-success-foreground">
                          Completed
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium text-foreground">
                          {challenge.progress} / {challenge.target}
                        </span>
                      </div>
                      <Progress 
                        value={(challenge.progress / challenge.target) * 100} 
                        className="h-2" 
                      />
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    +{challenge.reward.value} XP
                  </Badge>
                </div>
              </Card>
            ))}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ProfileScreen;
