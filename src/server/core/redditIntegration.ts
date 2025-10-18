import { reddit } from '@devvit/web/server';
import { GameRoom, Player } from '../../shared/types/api';

/**
 * Reddit Integration for Trivia Board Game
 * Handles posting results, updating karma, and managing achievements
 */

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
};

const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_win',
    name: 'First Victory',
    description: 'Win your first trivia board game',
    icon: '🏆',
    rarity: 'common'
  },
  {
    id: 'perfect_game',
    name: 'Perfect Game',
    description: 'Answer all questions correctly in a single game',
    icon: '💯',
    rarity: 'rare'
  },
  {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Answer 5 questions in under 10 seconds each',
    icon: '⚡',
    rarity: 'epic'
  },
  {
    id: 'trivia_master',
    name: 'Trivia Master',
    description: 'Win 10 games in a row',
    icon: '👑',
    rarity: 'legendary'
  },
  {
    id: 'comeback_king',
    name: 'Comeback King',
    description: 'Win a game after being in last place',
    icon: '🔄',
    rarity: 'rare'
  }
];

/**
 * Post game results to Reddit as a comment or post
 */
export async function postGameResults(room: GameRoom, winner: Player): Promise<void> {
  try {
    // Get current subreddit context
    const subredditName = 'triviastart_dev'; // Your test subreddit
    
    // Create a results summary
    const leaderboard = room.players
      .sort((a, b) => b.position - a.position || b.score - a.score)
      .map((player, index) => `${index + 1}. ${player.username} - Position ${player.position + 1}, Score: ${player.score}`)
      .join('\n');

    const resultText = `
🎲 **Trivia Board Game Results** 🎯

**Winner:** ${winner.username} 🏆

**Final Leaderboard:**
${leaderboard}

**Game Stats:**
- Players: ${room.players.length}
- Duration: ${room.finishedAt && room.startedAt ? Math.round((room.finishedAt - room.startedAt) / 1000 / 60) : 'N/A'} minutes
- Room ID: ${room.id.slice(-6)}

Great game everyone! 🎉
    `.trim();

    // Try to post as a comment to the current post
    try {
      const currentPost = await reddit.getCurrentPost();
      if (currentPost) {
        await reddit.submitComment({
          id: currentPost.id,
          text: resultText
        });
        console.log('Posted game results as comment');
        return;
      }
    } catch (error) {
      console.warn('Could not post as comment, trying as post:', error);
    }

    // Fallback: create a new post
    try {
      await reddit.submitPost({
        title: `🎲 Trivia Board Game Results - ${winner.username} Wins!`,
        text: resultText,
        subredditName
      });
      console.log('Posted game results as new post');
    } catch (error) {
      console.error('Failed to post game results:', error);
    }

  } catch (error) {
    console.error('Error posting game results to Reddit:', error);
  }
}

/**
 * Update user karma based on game performance
 */
export async function updateUserKarma(
  username: string, 
  score: number, 
  position: number, 
  isWinner: boolean
): Promise<void> {
  try {
    // Calculate karma points based on performance
    let karmaPoints = 0;
    
    if (isWinner) {
      karmaPoints += 10; // Winner bonus
    }
    
    // Position-based karma
    if (position === 0) karmaPoints += 5; // 1st place
    else if (position === 1) karmaPoints += 3; // 2nd place
    else if (position === 2) karmaPoints += 1; // 3rd place
    
    // Score-based karma
    karmaPoints += Math.floor(score / 2); // 1 karma per 2 points scored
    
    if (karmaPoints > 0) {
      // In a real implementation, you might use Reddit's API to award karma
      // For now, we'll just log it
      console.log(`Awarding ${karmaPoints} karma to ${username} (Score: ${score}, Position: ${position + 1})`);
      
      // You could implement a custom karma system using Redis
      // await redis.incrBy(`user_karma:${username}`, karmaPoints);
    }
  } catch (error) {
    console.error(`Error updating karma for ${username}:`, error);
  }
}

/**
 * Check for achievements earned by a player
 */
export function checkAchievements(player: Player, room: GameRoom): Achievement[] {
  const earnedAchievements: Achievement[] = [];
  
  try {
    // Check for First Victory
    if (player.position >= room.players.length - 1) { // Winner
      earnedAchievements.push(ACHIEVEMENTS.find(a => a.id === 'first_win')!);
    }
    
    // Check for Perfect Game
    const correctAnswers = player.answers.filter(a => a.isCorrect).length;
    if (correctAnswers === player.answers.length && player.answers.length > 0) {
      earnedAchievements.push(ACHIEVEMENTS.find(a => a.id === 'perfect_game')!);
    }
    
    // Check for Speed Demon
    const fastAnswers = player.answers.filter(a => a.timeToAnswer < 10000).length; // Under 10 seconds
    if (fastAnswers >= 5) {
      earnedAchievements.push(ACHIEVEMENTS.find(a => a.id === 'speed_demon')!);
    }
    
    // Note: Comeback King and Trivia Master would require tracking game history
    // which would need to be implemented with Redis storage
    
  } catch (error) {
    console.error('Error checking achievements:', error);
  }
  
  return earnedAchievements.filter(Boolean);
}

/**
 * Send achievement notification to user
 */
export async function sendAchievementNotification(
  username: string, 
  achievement: Achievement
): Promise<void> {
  try {
    // In a real implementation, you might send a private message
    // or create a notification post
    console.log(`🏆 Achievement Unlocked for ${username}: ${achievement.name} - ${achievement.description}`);
    
    // You could implement Reddit PM notifications here
    // await reddit.sendPrivateMessage({
    //   to: username,
    //   subject: `Achievement Unlocked: ${achievement.name}`,
    //   text: `Congratulations! You've earned the "${achievement.name}" achievement: ${achievement.description} ${achievement.icon}`
    // });
    
  } catch (error) {
    console.error(`Error sending achievement notification to ${username}:`, error);
  }
}

/**
 * Get user's achievement history
 */
export async function getUserAchievements(username: string): Promise<Achievement[]> {
  try {
    // In a real implementation, you'd fetch from Redis
    // const achievementIds = await redis.smembers(`user_achievements:${username}`);
    // return ACHIEVEMENTS.filter(a => achievementIds.includes(a.id));
    
    // For now, return empty array
    return [];
  } catch (error) {
    console.error(`Error getting achievements for ${username}:`, error);
    return [];
  }
}

/**
 * Award achievement to user
 */
export async function awardAchievement(username: string, achievementId: string): Promise<void> {
  try {
    // Store in Redis
    // await redis.sadd(`user_achievements:${username}`, achievementId);
    
    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (achievement) {
      await sendAchievementNotification(username, achievement);
    }
  } catch (error) {
    console.error(`Error awarding achievement ${achievementId} to ${username}:`, error);
  }
}

/**
 * Get leaderboard for the subreddit
 */
export async function getSubredditLeaderboard(): Promise<Array<{username: string, karma: number, achievements: number}>> {
  try {
    // In a real implementation, you'd query Redis for all user karma
    // const users = await redis.keys('user_karma:*');
    // const leaderboard = [];
    // for (const userKey of users) {
    //   const username = userKey.replace('user_karma:', '');
    //   const karma = await redis.get(userKey);
    //   const achievements = await redis.scard(`user_achievements:${username}`);
    //   leaderboard.push({ username, karma: parseInt(karma || '0'), achievements });
    // }
    // return leaderboard.sort((a, b) => b.karma - a.karma).slice(0, 10);
    
    return [];
  } catch (error) {
    console.error('Error getting subreddit leaderboard:', error);
    return [];
  }
}