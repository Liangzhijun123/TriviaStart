import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      // Trivia Game Splash Screen Configuration
      appDisplayName: 'Trivia Showdown',
      backgroundUri: 'default-splash.png',
      buttonLabel: '🎯 Play Trivia!',
      description: 'Test your knowledge in this fast-paced multiplayer trivia game! Join rooms, answer questions, and compete for the top score. 5 questions, 30 seconds each - do you have what it takes?',
      entryUri: 'index.html',
      heading: '🧠 Trivia Showdown 🏆',
      appIconUri: 'default-icon.png',
    },
    postData: {
      gameState: 'initial',
      score: 0,
    },
    subredditName: subredditName,
    title: '🎯 Trivia Showdown - Test Your Knowledge!',
  });
};
