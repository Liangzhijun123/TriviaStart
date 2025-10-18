import { useEffect } from "react";
import { PlayerScore, Player } from "../../shared/types/api";
import { useGame, useLeaderboard } from "../contexts/GameContext";
import { useNavigation } from "../contexts/NavigationContext";

type ResultsProps = {
  leaderboard?: PlayerScore[];
  players?: Player[];
  currentPlayer?: string;
  onPlayAgain?: () => void;
  onReturnToLobby?: () => void;
};

export default function Results({ 
  leaderboard: propLeaderboard, 
  players: propPlayers, 
  currentPlayer: propCurrentPlayer, 
  onPlayAgain: propOnPlayAgain, 
  onReturnToLobby: propOnReturnToLobby 
}: ResultsProps = {}) {
  const game = useGame();
  const { leaderboard: contextLeaderboard, currentPlayerScore, winner } = useLeaderboard();
  const navigation = useNavigation();

  // Use props if provided (for backward compatibility), otherwise use context
  const leaderboard = propLeaderboard || contextLeaderboard;
  const players = propPlayers || game.room?.players || [];
  const currentPlayer = propCurrentPlayer || game.currentPlayer || '';

  // Initialize game if needed
  useEffect(() => {
    const roomId = navigation.getRoomId();
    const username = navigation.getUsername();
    
    if (roomId && username && !game.room) {
      game.initializeGame(roomId, username);
    }
  }, [navigation, game]);

  const handlePlayAgain = () => {
    if (propOnPlayAgain) {
      propOnPlayAgain();
    } else {
      const roomId = navigation.getRoomId();
      const username = navigation.getUsername();
      if (roomId && username) {
        game.resetGame();
        navigation.goToGame(roomId, username);
      }
    }
  };

  const handleReturnToLobby = () => {
    if (propOnReturnToLobby) {
      propOnReturnToLobby();
    } else {
      game.resetGame();
      navigation.clearGameState();
      navigation.goToLobby();
    }
  };
  // Use context winner and score if available, otherwise calculate from props
  const finalWinner = winner || leaderboard[0];
  const finalCurrentPlayerScore = currentPlayerScore || leaderboard.find(p => p.username === currentPlayer);
  
  const getMedalIcon = (position: number) => {
    switch (position) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${position}.`;
    }
  };

  const getPlayerDetails = (username: string) => {
    return players.find(p => p.username === username);
  };

  const calculateAccuracy = (player: Player) => {
    if (player.answers.length === 0) return 0;
    const correctAnswers = player.answers.filter(a => a.isCorrect).length;
    return Math.round((correctAnswers / player.answers.length) * 100);
  };

  const getAverageResponseTime = (player: Player) => {
    if (player.answers.length === 0) return 0;
    const totalTime = player.answers.reduce((sum, a) => sum + a.timeToAnswer, 0);
    return Math.round(totalTime / player.answers.length / 1000); // Convert to seconds
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6 text-center animate-fade-in" role="banner">
          <div className="text-4xl sm:text-6xl mb-4" aria-hidden="true">🎉</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Game Complete!</h1>
          
          {finalWinner && (
            <div className="mb-4">
              <p className="text-lg sm:text-xl text-gray-600 mb-2">
                Congratulations to our winner!
              </p>
              <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 bg-yellow-100 border-2 border-yellow-300 rounded-lg px-4 sm:px-6 py-3">
                <span className="text-2xl">👑</span>
                <span className="text-lg sm:text-xl font-bold text-yellow-800 text-center">
                  {finalWinner.username}
                </span>
                <span className="text-base sm:text-lg font-semibold text-yellow-700">
                  {finalWinner.score} points
                </span>
              </div>
            </div>
          )}

          {finalCurrentPlayerScore && (
            <div className="mb-4 p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-base sm:text-lg font-semibold text-blue-800 mb-2">
                Your Performance
              </p>
              <div className="flex flex-wrap justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-blue-700">
                <span>Position: {finalCurrentPlayerScore.position}</span>
                <span>Score: {finalCurrentPlayerScore.score} points</span>
                {(() => {
                  const playerDetails = getPlayerDetails(currentPlayer);
                  if (playerDetails) {
                    return (
                      <>
                        <span>Accuracy: {calculateAccuracy(playerDetails)}%</span>
                        <span>Avg Time: {getAverageResponseTime(playerDetails)}s</span>
                      </>
                    );
                  }
                  return null;
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Final Leaderboard */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6 animate-fade-in" role="main">
          <h2 id="final-leaderboard" className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            🏆 Final Leaderboard
          </h2>
          
          <div className="space-y-3" role="list" aria-labelledby="final-leaderboard">
            {leaderboard.map((player, index) => {
              const playerDetails = getPlayerDetails(player.username);
              const isCurrentPlayer = player.username === currentPlayer;
              
              return (
                <div
                  key={player.username}
                  className={`flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 rounded-lg border-2 transition-all gap-2 sm:gap-4 ${
                    isCurrentPlayer
                      ? 'bg-blue-50 border-blue-300 shadow-md'
                      : 'bg-gray-50 border-gray-200'
                  } ${index < 3 ? 'ring-2 ring-yellow-200' : ''}`}
                  role="listitem"
                >
                  <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                    <span 
                      className="text-xl sm:text-2xl font-bold text-gray-600 min-w-[2rem] sm:min-w-[3rem] text-center"
                      aria-label={`Position ${player.position}`}
                    >
                      {getMedalIcon(player.position)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span 
                        className={`text-base sm:text-lg font-semibold block truncate ${
                          isCurrentPlayer ? 'text-blue-800' : 'text-gray-800'
                        }`}
                      >
                        {player.username}
                        {isCurrentPlayer && ' (You)'}
                      </span>
                      {playerDetails && (
                        <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 mt-1" aria-label="Player statistics">
                          <span aria-label={`Accuracy ${calculateAccuracy(playerDetails)} percent`}>
                            Accuracy: {calculateAccuracy(playerDetails)}%
                          </span>
                          <span aria-label={`Average response time ${getAverageResponseTime(playerDetails)} seconds`}>
                            Avg Time: {getAverageResponseTime(playerDetails)}s
                          </span>
                          <span aria-label={`${playerDetails.answers.filter(a => a.isCorrect).length} correct out of 5 questions`}>
                            Correct: {playerDetails.answers.filter(a => a.isCorrect).length}/5
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right sm:text-right self-end sm:self-auto">
                    <div className="text-xl sm:text-2xl font-bold text-gray-800" aria-label={`${player.score} points`}>
                      {player.score}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500" aria-hidden="true">points</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 text-center animate-fade-in" role="region" aria-label="Game actions">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 justify-center">
            <button
              onClick={handlePlayAgain}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold touch-button focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              aria-describedby="play-again-help"
            >
              🎮 Play Again
            </button>
            <button
              onClick={handleReturnToLobby}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold touch-button focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-describedby="return-lobby-help"
            >
              🏠 Return to Lobby
            </button>
          </div>
          
          <div id="play-again-help" className="sr-only">
            Start a new game with the same players
          </div>
          <div id="return-lobby-help" className="sr-only">
            Return to the main lobby to join or create a different room
          </div>
          
          <div className="mt-4 text-xs sm:text-sm text-gray-500">
            <p>Thanks for playing! Share this game with your friends.</p>
            <p className="mt-2">🎯 Your results have been posted to Reddit! Check your karma and achievements.</p>
          </div>
        </div>
      </div>
    </div>
  );
}