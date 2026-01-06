import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { 
  Trophy, Target, Zap, Star, Award, TrendingUp, 
  Calendar, X, Lock, Check 
} from 'lucide-react';
import { 
  getUserData, 
  getCurrentTier, 
  TIERS,
  getNextUnlock,
  getAllAchievements 
} from '../utils/gameProgress';
import { getTodaysChallenges } from '../utils/dailyChallenges';

const ProfileScreen = ({ onClose }) => {
  const [userData, setUserData] = useState(getUserData());
  const [activeTab, setActiveTab] = useState('stats'); // stats, achievements, challenges
  const currentTier = getCurrentTier(userData.stats.gamesWon);
  const nextUnlock = getNextUnlock(userData.stats.gamesWon);
  const achievements = getAllAchievements();
  const todaysChallenges = getTodaysChallenges();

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

  const stats = [
    { icon: Trophy, label: 'Games Won', value: userData.stats.gamesWon },
    { icon: Target, label: 'Games Played', value: userData.stats.gamesPlayed },
    { icon: Zap, label: 'Total Hits', value: userData.stats.totalHits },
    { icon: Star, label: 'Perfect Games', value: userData.stats.perfectGames },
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
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Tier Badge */}
        <Card className="p-6 mb-6 bg-gradient-to-br from-primary/10 to-secondary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold shadow-lg"
                style={{ backgroundColor: currentTier.color }}
              >
                {currentTier.name.substring(0, 1)}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground">{currentTier.name} Tier</h3>
                <p className="text-sm text-muted-foreground">
                  {userData.stats.gamesWon} wins
                </p>
              </div>
            </div>
            <Award className="h-12 w-12 text-primary" />
          </div>
          
          {nextTier && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress to {nextTier.name}</span>
                <span className="font-medium text-foreground">
                  {userData.stats.gamesWon} / {nextTier.minWins} wins
                </span>
              </div>
              <Progress value={tierProgress} className="h-2" />
            </div>
          )}
          
          {!nextTier && (
            <Badge className="bg-primary/20 text-primary border-primary/30">
              Maximum Tier Reached! 🏆
            </Badge>
          )}
        </Card>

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
                  <stat.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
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

            {/* Win Rate */}
            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-3">Performance</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Win Rate</span>
                    <span className="font-medium text-foreground">
                      {userData.stats.gamesPlayed > 0 
                        ? Math.round((userData.stats.gamesWon / userData.stats.gamesPlayed) * 100)
                        : 0}%
                    </span>
                  </div>
                  <Progress 
                    value={userData.stats.gamesPlayed > 0 
                      ? (userData.stats.gamesWon / userData.stats.gamesPlayed) * 100 
                      : 0} 
                    className="h-2" 
                  />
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
          </motion.div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <p className="text-sm text-muted-foreground mb-4">
              {achievements.filter(a => a.unlocked).length} / {achievements.length} unlocked
            </p>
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
