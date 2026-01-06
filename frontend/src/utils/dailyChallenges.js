// Daily Challenges System
import { getUserData, saveUserData } from './gameProgress';

export const CHALLENGE_TYPES = {
  WIN_ON_MAP: {
    id: 'WIN_ON_MAP',
    getDescription: (params) => `Win a game on ${params.mapName}`,
    check: (params, gameData) => 
      gameData.won && gameData.mapId === params.mapId,
    reward: { type: 'xp', value: 50 }
  },
  SCORE_POINTS: {
    id: 'SCORE_POINTS',
    getDescription: (params) => `Score ${params.points} points in a single game`,
    check: (params, gameData) => 
      gameData.winnerScore >= params.points,
    reward: { type: 'xp', value: 75 }
  },
  WIN_STREAK: {
    id: 'WIN_STREAK',
    getDescription: (params) => `Win ${params.streak} games in a row`,
    check: (params, gameData) => 
      gameData.currentStreak >= params.streak,
    reward: { type: 'xp', value: 100 }
  },
  PERFECT_GAME: {
    id: 'PERFECT_GAME',
    getDescription: () => 'Win without opponent scoring',
    check: (params, gameData) => 
      gameData.won && gameData.loserScore === 0,
    reward: { type: 'xp', value: 100 }
  },
  PLAY_GAMES: {
    id: 'PLAY_GAMES',
    getDescription: (params) => `Play ${params.count} games`,
    check: (params, gameData) => 
      gameData.gamesPlayedToday >= params.count,
    reward: { type: 'xp', value: 30 }
  }
};

// Generate random daily challenges
export const generateDailyChallenges = () => {
  const challenges = [];
  const maps = ['classic', 'openField', 'symmetrical', 'fortress', 'maze', 'chaos'];
  
  // Challenge 1: Win on specific map
  const randomMap = maps[Math.floor(Math.random() * maps.length)];
  challenges.push({
    id: `daily_1_${Date.now()}`,
    type: 'WIN_ON_MAP',
    params: { 
      mapId: randomMap, 
      mapName: getMapName(randomMap)
    },
    progress: 0,
    target: 1,
    completed: false
  });
  
  // Challenge 2: Score points
  const pointTargets = [5, 7, 10];
  const randomPoints = pointTargets[Math.floor(Math.random() * pointTargets.length)];
  challenges.push({
    id: `daily_2_${Date.now()}`,
    type: 'SCORE_POINTS',
    params: { points: randomPoints },
    progress: 0,
    target: 1,
    completed: false
  });
  
  // Challenge 3: Play games
  challenges.push({
    id: `daily_3_${Date.now()}`,
    type: 'PLAY_GAMES',
    params: { count: 3 },
    progress: 0,
    target: 3,
    completed: false
  });
  
  return challenges;
};

const getMapName = (mapId) => {
  const mapNames = {
    classic: 'Classic Arena',
    openField: 'Open Field',
    symmetrical: 'Perfect Balance',
    fortress: 'The Fortress',
    maze: 'Maze Runner',
    chaos: 'Chaos Arena'
  };
  return mapNames[mapId] || mapId;
};

// Check if daily challenges need reset
export const checkDailyChallengeReset = () => {
  const userData = getUserData();
  const now = new Date();
  const lastReset = userData.dailyChallenges.lastReset 
    ? new Date(userData.dailyChallenges.lastReset) 
    : null;
  
  // Check if it's a new day
  const needsReset = !lastReset || 
    now.getDate() !== lastReset.getDate() ||
    now.getMonth() !== lastReset.getMonth() ||
    now.getFullYear() !== lastReset.getFullYear();
  
  if (needsReset) {
    userData.dailyChallenges = {
      lastReset: now.toISOString(),
      todaysChallenges: generateDailyChallenges(),
      completedToday: []
    };
    saveUserData(userData);
  }
  
  return userData.dailyChallenges;
};

// Update challenge progress after game
export const updateChallengeProgress = (gameData) => {
  const userData = getUserData();
  const challenges = checkDailyChallengeReset();
  
  let updated = false;
  let completedChallenges = [];
  
  challenges.todaysChallenges.forEach(challenge => {
    if (challenge.completed) return;
    
    const challengeType = CHALLENGE_TYPES[challenge.type];
    if (!challengeType) return;
    
    if (challengeType.check(challenge.params, gameData)) {
      challenge.progress = Math.min(challenge.progress + 1, challenge.target);
      
      if (challenge.progress >= challenge.target) {
        challenge.completed = true;
        challenges.completedToday.push(challenge.id);
        completedChallenges.push(challenge);
      }
      
      updated = true;
    }
  });
  
  if (updated) {
    userData.dailyChallenges = challenges;
    saveUserData(userData);
  }
  
  return completedChallenges;
};

// Get today's challenges
export const getTodaysChallenges = () => {
  const challenges = checkDailyChallengeReset();
  return challenges.todaysChallenges.map(challenge => ({
    ...challenge,
    description: CHALLENGE_TYPES[challenge.type].getDescription(challenge.params),
    reward: CHALLENGE_TYPES[challenge.type].reward
  }));
};

// Claim challenge reward
export const claimChallengeReward = (challengeId) => {
  const userData = getUserData();
  const challenge = userData.dailyChallenges.todaysChallenges.find(
    c => c.id === challengeId
  );
  
  if (!challenge || !challenge.completed) return null;
  
  const challengeType = CHALLENGE_TYPES[challenge.type];
  const reward = challengeType.reward;
  
  // Process reward (currently just XP tracking)
  if (!userData.xp) userData.xp = 0;
  if (reward.type === 'xp') {
    userData.xp += reward.value;
  }
  
  saveUserData(userData);
  return reward;
};
