// Leaderboard System
import { getUserData, saveUserData } from './gameProgress';

const LEADERBOARD_KEY = 'arenaMarbles_leaderboard';
const MAX_LEADERBOARD_ENTRIES = 100;

// Get backend URL
const getBackendUrl = () => {
  return process.env.REACT_APP_BACKEND_URL || '';
};

// Leaderboard entry structure
export const createLeaderboardEntry = (playerName, stats) => ({
  id: Date.now(),
  playerName: playerName || 'Player',
  gamesWon: stats.gamesWon,
  gamesPlayed: stats.gamesPlayed,
  totalPoints: stats.totalPoints,
  winRate: stats.gamesPlayed > 0 ? ((stats.gamesWon / stats.gamesPlayed) * 100).toFixed(1) : 0,
  perfectGames: stats.perfectGames,
  timestamp: Date.now()
});

// Fetch leaderboard from backend
export const fetchLeaderboardFromBackend = async () => {
  try {
    const backendUrl = getBackendUrl();
    if (!backendUrl) return null;
    
    const response = await fetch(`${backendUrl}/api/leaderboard`);
    const result = await response.json();
    
    if (result.success && result.leaderboard) {
      console.log('[fetchLeaderboard] Got', result.leaderboard.length, 'entries from backend');
      return result.leaderboard;
    }
    return null;
  } catch (error) {
    console.error('[fetchLeaderboard] Error:', error);
    return null;
  }
};

// Get local leaderboard
export const getLeaderboard = () => {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading leaderboard:', error);
    return [];
  }
};

// Get combined leaderboard (backend + local)
export const getCombinedLeaderboard = async () => {
  // Try backend first
  const backendLeaderboard = await fetchLeaderboardFromBackend();
  if (backendLeaderboard && backendLeaderboard.length > 0) {
    // Convert backend format to local format
    return backendLeaderboard.map((entry, index) => ({
      id: index,
      playerName: entry.name,
      gamesWon: entry.wins,
      gamesPlayed: entry.gamesPlayed,
      winRate: entry.gamesPlayed > 0 ? ((entry.wins / entry.gamesPlayed) * 100).toFixed(1) : 0,
      rank: entry.rank
    }));
  }
  
  // Fallback to local
  return getLeaderboard();
};

// Save leaderboard
const saveLeaderboard = (leaderboard) => {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
  } catch (error) {
    console.error('Error saving leaderboard:', error);
  }
};

// Add or update player in leaderboard
export const updateLeaderboard = (playerName) => {
  const userData = getUserData();
  const leaderboard = getLeaderboard();
  
  // Check if player already exists
  const existingIndex = leaderboard.findIndex(
    entry => entry.playerName.toLowerCase() === playerName.toLowerCase()
  );
  
  const newEntry = createLeaderboardEntry(playerName, userData.stats);
  
  if (existingIndex !== -1) {
    // Update existing entry
    leaderboard[existingIndex] = newEntry;
  } else {
    // Add new entry
    leaderboard.push(newEntry);
  }
  
  // Sort by wins, then by win rate
  leaderboard.sort((a, b) => {
    if (b.gamesWon !== a.gamesWon) {
      return b.gamesWon - a.gamesWon;
    }
    return parseFloat(b.winRate) - parseFloat(a.winRate);
  });
  
  // Keep only top entries
  const trimmedLeaderboard = leaderboard.slice(0, MAX_LEADERBOARD_ENTRIES);
  
  saveLeaderboard(trimmedLeaderboard);
  
  // Save player name to user data
  userData.playerName = playerName;
  saveUserData(userData);
  
  return trimmedLeaderboard;
};

// Get player's rank
export const getPlayerRank = (playerName) => {
  const leaderboard = getLeaderboard();
  const rank = leaderboard.findIndex(
    entry => entry.playerName.toLowerCase() === playerName.toLowerCase()
  );
  return rank !== -1 ? rank + 1 : null;
};

// Get top N players
export const getTopPlayers = (count = 10) => {
  const leaderboard = getLeaderboard();
  return leaderboard.slice(0, count);
};

// Get players near a specific player
export const getPlayersNear = (playerName, range = 2) => {
  const leaderboard = getLeaderboard();
  const playerIndex = leaderboard.findIndex(
    entry => entry.playerName.toLowerCase() === playerName.toLowerCase()
  );
  
  if (playerIndex === -1) return [];
  
  const start = Math.max(0, playerIndex - range);
  const end = Math.min(leaderboard.length, playerIndex + range + 1);
  
  return leaderboard.slice(start, end).map((entry, index) => ({
    ...entry,
    rank: start + index + 1
  }));
};

// Clear leaderboard (for testing)
export const clearLeaderboard = () => {
  localStorage.removeItem(LEADERBOARD_KEY);
};

// Get leaderboard statistics
export const getLeaderboardStats = () => {
  const leaderboard = getLeaderboard();
  
  if (leaderboard.length === 0) {
    return {
      totalPlayers: 0,
      averageWinRate: 0,
      topPlayer: null,
      mostGames: null
    };
  }
  
  const totalWinRate = leaderboard.reduce((sum, entry) => sum + parseFloat(entry.winRate), 0);
  const mostGamesPlayer = leaderboard.reduce((max, entry) => 
    entry.gamesPlayed > max.gamesPlayed ? entry : max
  );
  
  return {
    totalPlayers: leaderboard.length,
    averageWinRate: (totalWinRate / leaderboard.length).toFixed(1),
    topPlayer: leaderboard[0],
    mostGames: mostGamesPlayer
  };
};
