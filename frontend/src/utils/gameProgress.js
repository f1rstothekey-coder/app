// Game Progress & User Data Management
const STORAGE_KEY = 'arenaMarbles_userProgress';
const PLAYER_ID_KEY = 'arenaMarbles_playerId';

// Get the backend URL from environment
const getBackendUrl = () => {
  return process.env.REACT_APP_BACKEND_URL || '';
};

// Generate a unique player ID
const generatePlayerId = () => {
  return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Get or create player ID (checks multiple storage locations)
export const getPlayerId = () => {
  // Try localStorage first
  let playerId = localStorage.getItem(PLAYER_ID_KEY);
  
  // Try sessionStorage as backup
  if (!playerId) {
    playerId = sessionStorage.getItem(PLAYER_ID_KEY);
    if (playerId) {
      console.log('[getPlayerId] Restored from sessionStorage');
      localStorage.setItem(PLAYER_ID_KEY, playerId);
    }
  }
  
  // Generate new if not found anywhere
  if (!playerId) {
    playerId = generatePlayerId();
    console.log('[getPlayerId] Generated new player ID:', playerId);
  }
  
  // Save to both storages for redundancy
  localStorage.setItem(PLAYER_ID_KEY, playerId);
  sessionStorage.setItem(PLAYER_ID_KEY, playerId);
  
  return playerId;
};

// Check if running in Capacitor
const isCapacitor = () => {
  return typeof window !== 'undefined' && window.Capacitor !== undefined;
};

// Storage helper - uses Capacitor Preferences on mobile, localStorage on web
const storage = {
  async get(key) {
    if (isCapacitor()) {
      try {
        const { Preferences } = await import('@capacitor/preferences');
        const { value } = await Preferences.get({ key });
        return value;
      } catch (e) {
        console.log('Capacitor Preferences not available, using localStorage');
      }
    }
    return localStorage.getItem(key);
  },
  
  async set(key, value) {
    if (isCapacitor()) {
      try {
        const { Preferences } = await import('@capacitor/preferences');
        await Preferences.set({ key, value });
        return;
      } catch (e) {
        console.log('Capacitor Preferences not available, using localStorage');
      }
    }
    localStorage.setItem(key, value);
  },
  
  // Sync version for backwards compatibility
  getSync(key) {
    return localStorage.getItem(key);
  },
  
  setSync(key, value) {
    localStorage.setItem(key, value);
  }
};

// ============================================================================
// BACKEND SYNC FUNCTIONS
// ============================================================================

// Save player data to backend
export const syncToBackend = async (data) => {
  try {
    const backendUrl = getBackendUrl();
    if (!backendUrl) {
      console.log('[syncToBackend] No backend URL configured');
      return false;
    }
    
    const playerId = getPlayerId();
    const response = await fetch(`${backendUrl}/api/player/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        playerId: playerId,
        data: data
      })
    });
    
    const result = await response.json();
    if (result.success) {
      console.log('[syncToBackend] Successfully synced to backend');
      return true;
    } else {
      console.error('[syncToBackend] Failed:', result.error);
      return false;
    }
  } catch (error) {
    console.error('[syncToBackend] Error:', error);
    return false;
  }
};

// Load player data from backend
export const loadFromBackend = async () => {
  try {
    const backendUrl = getBackendUrl();
    if (!backendUrl) {
      console.log('[loadFromBackend] No backend URL configured');
      return null;
    }
    
    const playerId = getPlayerId();
    const response = await fetch(`${backendUrl}/api/player/${playerId}`);
    const result = await response.json();
    
    if (result.success && result.data) {
      console.log('[loadFromBackend] Loaded from backend, playerName:', result.data.playerName);
      return result.data;
    } else {
      console.log('[loadFromBackend] No data found on backend');
      return null;
    }
  } catch (error) {
    console.error('[loadFromBackend] Error:', error);
    return null;
  }
};

// Tier system configuration
export const TIERS = {
  BRONZE: { name: 'Bronze', minWins: 0, color: 'hsl(30 50% 50%)' },
  SILVER: { name: 'Silver', minWins: 5, color: 'hsl(0 0% 70%)' },
  GOLD: { name: 'Gold', minWins: 15, color: 'hsl(45 90% 55%)' },
  PLATINUM: { name: 'Platinum', minWins: 30, color: 'hsl(200 50% 70%)' },
  DIAMOND: { name: 'Diamond', minWins: 50, color: 'hsl(180 80% 60%)' },
  MASTER: { name: 'Master', minWins: 100, color: 'hsl(280 70% 60%)' }
};

// Map unlock requirements
export const MAP_UNLOCK_REQUIREMENTS = {
  classic: { wins: 0, tier: 'BRONZE' },
  openField: { wins: 0, tier: 'BRONZE' },
  corridor: { wins: 0, tier: 'BRONZE' },
  splitpath: { wins: 0, tier: 'BRONZE' }, // Easy map - unlocked by default
  symmetrical: { wins: 2, tier: 'BRONZE' },
  crossroads: { wins: 6, tier: 'SILVER' },
  fortress: { wins: 8, tier: 'SILVER' },
  diagonal: { wins: 10, tier: 'SILVER' },
  diamond: { wins: 12, tier: 'SILVER' },
  hourglass: { wins: 14, tier: 'SILVER' },
  asteroid: { wins: 16, tier: 'GOLD' },
  pyramid: { wins: 18, tier: 'GOLD' },
  maze: { wins: 20, tier: 'GOLD' },
  towers: { wins: 22, tier: 'GOLD' },
  pinball: { wins: 25, tier: 'GOLD' },
  ring: { wins: 28, tier: 'PLATINUM' },
  zigzag: { wins: 32, tier: 'PLATINUM' },
  chaos: { wins: 36, tier: 'PLATINUM' },
  spinner: { wins: 40, tier: 'PLATINUM' },
  vortex: { wins: 45, tier: 'DIAMOND' },
  snakepit: { wins: 50, tier: 'DIAMOND' }
};

// Initial user data structure
const getInitialUserData = () => ({
  playerName: '', // Player's display name
  stats: {
    gamesPlayed: 0,
    gamesWon: 0,
    totalPoints: 0,
    player1Wins: 0,
    player2Wins: 0,
    highestScore: 0,
    favoriteMap: 'classic',
    totalHits: 0,
    perfectGames: 0 // Games won with opponent at 0
  },
  unlockedMaps: ['classic', 'openField', 'corridor', 'splitpath'],
  unlockedCustomizations: {
    colors: ['hsl(150 40% 60%)', 'hsl(200 45% 65%)'], // Default colors
    skins: ['default'],
    trails: ['none'] // Only 'none' unlocked by default - others earned via achievements
  },
  currentCustomization: {
    player1Color: 'hsl(150 40% 60%)',
    player2Color: 'hsl(200 45% 65%)',
    player1Skin: 'default',
    player2Skin: 'default',
    player1Trail: 'none',
    player2Trail: 'none'
  },
  achievements: {},
  dailyChallenges: {
    lastReset: null,
    todaysChallenges: [],
    completedToday: []
  },
  createdAt: Date.now(),
  lastPlayed: Date.now()
});

// Get user data from localStorage
export const getUserData = () => {
  try {
    // Try localStorage first, then sessionStorage as backup
    let data = localStorage.getItem(STORAGE_KEY);
    
    if (!data) {
      // Try sessionStorage backup
      data = sessionStorage.getItem(STORAGE_KEY);
      if (data) {
        console.log('[getUserData] Restored from sessionStorage backup');
        localStorage.setItem(STORAGE_KEY, data); // Restore to localStorage
      }
    }
    
    console.log('[getUserData] Raw localStorage data:', data ? 'exists' : 'null');
    
    if (!data) {
      console.log('[getUserData] No data found, creating initial data');
      const initialData = getInitialUserData();
      saveUserData(initialData);
      return initialData;
    }
    
    const parsed = JSON.parse(data);
    console.log('[getUserData] Parsed playerName:', parsed.playerName);
    
    // Merge with initial data to ensure all fields exist
    const initialData = getInitialUserData();
    const merged = {
      ...initialData,
      ...parsed,
      stats: { ...initialData.stats, ...parsed.stats },
      unlockedCustomizations: { 
        ...initialData.unlockedCustomizations, 
        ...parsed.unlockedCustomizations 
      },
      currentCustomization: { 
        ...initialData.currentCustomization, 
        ...parsed.currentCustomization 
      },
      dailyChallenges: { 
        ...initialData.dailyChallenges, 
        ...parsed.dailyChallenges 
      }
    };
    
    console.log('[getUserData] Merged playerName:', merged.playerName);
    return merged;
  } catch (error) {
    console.error('Error loading user data:', error);
    return getInitialUserData();
  }
};

// Save user data to localStorage (and backup) + sync to backend
export const saveUserData = (data) => {
  try {
    const jsonData = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, jsonData);
    // Also save to sessionStorage as backup
    sessionStorage.setItem(STORAGE_KEY, jsonData);
    console.log('[saveUserData] Saved playerName:', data.playerName);
    
    // Async sync to backend (fire and forget)
    syncToBackend(data).catch(err => {
      console.log('[saveUserData] Backend sync failed (will retry on next save):', err);
    });
  } catch (error) {
    console.error('Error saving user data:', error);
  }
};

// Initialize user data - tries backend first, then localStorage
export const initializeUserData = async () => {
  try {
    // First, try to load from backend
    const backendData = await loadFromBackend();
    
    if (backendData && backendData.playerName) {
      console.log('[initializeUserData] Found data on backend, syncing to local');
      // Save backend data to localStorage
      const jsonData = JSON.stringify(backendData);
      localStorage.setItem(STORAGE_KEY, jsonData);
      sessionStorage.setItem(STORAGE_KEY, jsonData);
      return backendData;
    }
    
    // If no backend data, check localStorage
    const localData = localStorage.getItem(STORAGE_KEY);
    if (localData) {
      const parsed = JSON.parse(localData);
      if (parsed.playerName) {
        console.log('[initializeUserData] Using local data, syncing to backend');
        // Sync local data to backend
        await syncToBackend(parsed);
        return parsed;
      }
    }
    
    // No data anywhere, return initial data
    console.log('[initializeUserData] No existing data found');
    return getInitialUserData();
  } catch (error) {
    console.error('[initializeUserData] Error:', error);
    return getUserData(); // Fallback to sync method
  }
};

// Get current tier based on wins
export const getCurrentTier = (wins) => {
  const tierKeys = Object.keys(TIERS).reverse();
  for (const key of tierKeys) {
    if (wins >= TIERS[key].minWins) {
      return { key, ...TIERS[key] };
    }
  }
  return { key: 'BRONZE', ...TIERS.BRONZE };
};

// Check if map is unlocked
export const isMapUnlocked = (mapId, userWins) => {
  const requirement = MAP_UNLOCK_REQUIREMENTS[mapId];
  if (!requirement) return true;
  return userWins >= requirement.wins;
};

// Get next unlock info
export const getNextUnlock = (currentWins) => {
  const lockedMaps = Object.entries(MAP_UNLOCK_REQUIREMENTS)
    .filter(([mapId, req]) => currentWins < req.wins)
    .sort((a, b) => a[1].wins - b[1].wins);
  
  if (lockedMaps.length === 0) return null;
  
  return {
    mapId: lockedMaps[0][0],
    winsNeeded: lockedMaps[0][1].wins - currentWins,
    totalRequired: lockedMaps[0][1].wins
  };
};

// Update stats after game
export const updateGameStats = (winner, player1Score, player2Score, mapId) => {
  const userData = getUserData();
  
  userData.stats.gamesPlayed += 1;
  userData.stats.gamesWon += 1;
  userData.stats.totalPoints += player1Score + player2Score;
  userData.stats.totalHits += player1Score + player2Score;
  
  if (winner === 1) {
    userData.stats.player1Wins += 1;
    if (player2Score === 0) userData.stats.perfectGames += 1;
  } else {
    userData.stats.player2Wins += 1;
    if (player1Score === 0) userData.stats.perfectGames += 1;
  }
  
  const winnerScore = winner === 1 ? player1Score : player2Score;
  if (winnerScore > userData.stats.highestScore) {
    userData.stats.highestScore = winnerScore;
  }
  
  // Track favorite map
  if (!userData.stats.mapPlayCount) userData.stats.mapPlayCount = {};
  userData.stats.mapPlayCount[mapId] = (userData.stats.mapPlayCount[mapId] || 0) + 1;
  
  const mostPlayedMap = Object.entries(userData.stats.mapPlayCount)
    .sort((a, b) => b[1] - a[1])[0];
  userData.stats.favoriteMap = mostPlayedMap ? mostPlayedMap[0] : mapId;
  
  userData.lastPlayed = Date.now();
  
  // Check for map unlocks
  checkMapUnlocks(userData);
  
  // Check achievements
  checkAchievements(userData);
  
  saveUserData(userData);
  return userData;
};

// Check and unlock maps
const checkMapUnlocks = (userData) => {
  const wins = userData.stats.gamesWon;
  Object.entries(MAP_UNLOCK_REQUIREMENTS).forEach(([mapId, req]) => {
    if (wins >= req.wins && !userData.unlockedMaps.includes(mapId)) {
      userData.unlockedMaps.push(mapId);
    }
  });
};

// Achievement definitions
export const ACHIEVEMENTS = {
  firstWin: {
    id: 'firstWin',
    name: 'First Victory',
    description: 'Win your first game',
    icon: '🏆',
    reward: { type: 'color', value: 'hsl(45 90% 55%)' }, // Gold
    check: (stats) => stats.gamesWon >= 1
  },
  fiveWins: {
    id: 'fiveWins',
    name: 'Getting Good',
    description: 'Win 5 games',
    icon: '🎯',
    reward: { type: 'color', value: 'hsl(0 70% 60%)' }, // Red
    check: (stats) => stats.gamesWon >= 5
  },
  tenWins: {
    id: 'tenWins',
    name: 'Veteran',
    description: 'Win 10 games',
    icon: '⭐',
    reward: { type: 'trail', value: 'glow' },
    check: (stats) => stats.gamesWon >= 10
  },
  perfectGame: {
    id: 'perfectGame',
    name: 'Flawless',
    description: 'Win a game without letting opponent score',
    icon: '💎',
    reward: { type: 'color', value: 'hsl(180 80% 60%)' }, // Diamond
    check: (stats) => stats.perfectGames >= 1
  },
  twentyWins: {
    id: 'twentyWins',
    name: 'Champion',
    description: 'Win 20 games',
    icon: '👑',
    reward: { type: 'color', value: 'hsl(280 70% 60%)' }, // Purple
    check: (stats) => stats.gamesWon >= 20
  },
  fiftyWins: {
    id: 'fiftyWins',
    name: 'Legend',
    description: 'Win 50 games',
    icon: '🔥',
    reward: { type: 'trail', value: 'fire' },
    check: (stats) => stats.gamesWon >= 50
  },
  hundredHits: {
    id: 'hundredHits',
    name: 'Sharpshooter',
    description: 'Land 100 total hits',
    icon: '🎪',
    reward: { type: 'color', value: 'hsl(30 90% 50%)' }, // Orange
    check: (stats) => stats.totalHits >= 100
  },
  allMapsUnlocked: {
    id: 'allMapsUnlocked',
    name: 'World Explorer',
    description: 'Unlock all maps',
    icon: '🗺️',
    reward: { type: 'trail', value: 'rainbow' },
    check: (stats, unlockedMaps) => unlockedMaps.length >= Object.keys(MAP_UNLOCK_REQUIREMENTS).length
  }
};

// Check and unlock achievements
const checkAchievements = (userData) => {
  const newlyUnlocked = [];
  
  Object.values(ACHIEVEMENTS).forEach((achievement) => {
    if (!userData.achievements[achievement.id]) {
      const unlocked = achievement.check(userData.stats, userData.unlockedMaps);
      if (unlocked) {
        userData.achievements[achievement.id] = {
          unlockedAt: Date.now(),
          claimed: false
        };
        
        // Add reward to unlocked customizations
        if (achievement.reward.type === 'color') {
          if (!userData.unlockedCustomizations.colors.includes(achievement.reward.value)) {
            userData.unlockedCustomizations.colors.push(achievement.reward.value);
          }
        } else if (achievement.reward.type === 'trail') {
          if (!userData.unlockedCustomizations.trails.includes(achievement.reward.value)) {
            userData.unlockedCustomizations.trails.push(achievement.reward.value);
          }
        }
        
        newlyUnlocked.push(achievement);
      }
    }
  });
  
  return newlyUnlocked;
};

// Get all achievements with unlock status
export const getAllAchievements = () => {
  const userData = getUserData();
  return Object.values(ACHIEVEMENTS).map(achievement => ({
    ...achievement,
    unlocked: !!userData.achievements[achievement.id],
    unlockedAt: userData.achievements[achievement.id]?.unlockedAt
  }));
};

// Reset progress (for testing)
export const resetProgress = () => {
  const initialData = getInitialUserData();
  saveUserData(initialData);
  return initialData;
};
