import React, { useState } from 'react';
import { GameRoom, Player } from './types';
import { mockRooms } from './mockData';
import PlayerAvatar from './PlayerAvatar';
import { useCustomQuestions } from '../client/contexts/CustomQuestionContext';
import QuestionCreator from '../client/components/QuestionCreator';
import QuestionLibrary from '../client/components/QuestionLibrary';
import ModerationPanel from '../client/components/ModerationPanel';
import UserQuestionStats from '../client/components/UserQuestionStats';
import CustomQuestionGuide from '../client/components/CustomQuestionGuide';

interface LobbyProps {
  onJoinRoom: (roomId: string) => void;
  onCreateRoom: (roomName: string) => void;
  currentPlayer?: Player;
  isModerator?: boolean;
}

const Lobby: React.FC<LobbyProps> = ({ onJoinRoom, onCreateRoom, currentPlayer, isModerator = false }) => {
  const [rooms] = useState<GameRoom[]>(mockRooms);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showUserStats, setShowUserStats] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  
  const {
    questions,
    reports,
    isLoading,
    submitQuestion,
    loadQuestions,
    voteOnQuestion,
    reportQuestion,
    moderateQuestion,
    resolveReport,
    showCreator,
    showLibrary,
    showModerationPanel,
    setShowCreator,
    setShowLibrary,
    setShowModerationPanel,
  } = useCustomQuestions();

  const handleCreateRoom = async () => {
    if (!newRoomName.trim()) return;

    setIsCreating(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    onCreateRoom(newRoomName.trim());
    setNewRoomName('');
    setShowCreateForm(false);
    setIsCreating(false);
  };

  const getStatusBadge = (status: GameRoom['status']) => {
    const badges = {
      waiting: { color: 'bg-yellow-500', text: 'Waiting', icon: '⏳' },
      playing: { color: 'bg-green-500', text: 'Playing', icon: '🎮' },
      finished: { color: 'bg-gray-500', text: 'Finished', icon: '🏁' },
    };

    const badge = badges[status];
    return (
      <span
        className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-white text-sm font-bold ${badge.color}`}
      >
        <span>{badge.icon}</span>
        <span>{badge.text}</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* New Multiplayer System Banner */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl p-6 mb-8 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center space-x-2">
                <span>🚀</span>
                <span>New Multiplayer System Available!</span>
              </h2>
              <p className="text-blue-100 mb-4">
                Try our enhanced multiplayer lobby with individual room joining, real-time sync, and theme switching!
              </p>
              <a
                href="/multiplayer"
                className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
              >
                <span>🎮</span>
                <span>Try New Multiplayer</span>
              </a>
            </div>
            <div className="text-6xl opacity-20">🎯</div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2">Subreddit Showdown</h1>
          <p className="text-xl text-gray-600 mb-4">
            The ultimate multiplayer trivia board game experience!
          </p>

          {currentPlayer && (
            <div className="inline-flex items-center space-x-3 bg-white rounded-full px-6 py-3 shadow-lg border-2 border-gray-200">
              <PlayerAvatar player={currentPlayer} size="sm" />
              <span className="font-bold text-gray-800">Welcome, {currentPlayer.username}!</span>
            </div>
          )}
        </div>

        {/* Custom Questions Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border-2 border-purple-200">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center space-x-2">
                <span>🧠</span>
                <span>Custom Questions</span>
                <button
                  onClick={() => setShowGuide(true)}
                  className="ml-2 px-2 py-1 bg-blue-500 text-white text-sm rounded-full hover:bg-blue-600 transition-colors"
                  title="How it works"
                >
                  ?
                </button>
              </h2>
              <p className="text-gray-600">Create, review, and manage community trivia questions!</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => setShowCreator(true)}
              className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <span>✏️</span>
              <span>Create Question</span>
            </button>

            <button
              onClick={() => {
                loadQuestions();
                setShowLibrary(true);
              }}
              className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <span>📚</span>
              <span>Question Library</span>
            </button>

            {isModerator && (
              <button
                onClick={() => {
                  loadQuestions();
                  setShowModerationPanel(true);
                }}
                className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <span>🛡️</span>
                <span>Moderation</span>
              </button>
            )}

            <button
              onClick={() => setShowUserStats(true)}
              className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <span>📊</span>
              <span>My Stats</span>
            </button>
          </div>

          {isLoading && (
            <div className="mt-4 text-center">
              <div className="inline-flex items-center space-x-2 text-purple-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                <span>Loading...</span>
              </div>
            </div>
          )}
        </div>

        {/* Create Room Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border-2 border-gray-200">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Start Your Own Game</h2>
              <p className="text-gray-600">Create a new room and invite your friends to play!</p>
            </div>

            {!showCreateForm ? (
              <button
                onClick={() => setShowCreateForm(true)}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                🎮 Create New Room
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Enter room name..."
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none font-medium"
                  maxLength={30}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateRoom()}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateRoom}
                    disabled={!newRoomName.trim() || isCreating}
                    className="px-6 py-3 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isCreating ? '⏳' : '✓'}
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewRoomName('');
                    }}
                    className="px-6 py-3 bg-gray-500 text-white font-bold rounded-xl hover:bg-gray-600 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Available Rooms */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
            <span>🏠</span>
            <span>Available Rooms</span>
          </h2>

          {rooms.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏜️</div>
              <h3 className="text-xl font-bold text-gray-600 mb-2">No rooms available</h3>
              <p className="text-gray-500">Be the first to create a room and start playing!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200"
                >
                  {/* Room Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 mb-1">{room.name}</h3>
                      <p className="text-sm text-gray-600">Room ID: {room.id}</p>
                    </div>
                    {getStatusBadge(room.status)}
                  </div>

                  {/* Players */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-600">Players</span>
                      <span className="text-sm font-bold text-gray-800">
                        {room.players.length}/{room.maxPlayers}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {room.players.map((player) => (
                        <div key={player.id} className="flex items-center space-x-1">
                          <PlayerAvatar player={player} size="sm" />
                          <span className="text-xs font-medium text-gray-700">
                            {player.username}
                          </span>
                        </div>
                      ))}

                      {/* Empty slots */}
                      {Array.from({ length: room.maxPlayers - room.players.length }, (_, i) => (
                        <div
                          key={`empty-${i}`}
                          className="w-8 h-8 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center"
                        >
                          <span className="text-gray-400 text-xs">+</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Join Button */}
                  <button
                    onClick={() => onJoinRoom(room.id)}
                    disabled={room.players.length >= room.maxPlayers || room.status === 'finished'}
                    className={`
                      w-full py-3 px-4 rounded-xl font-bold transition-all duration-200
                      ${
                        room.players.length >= room.maxPlayers || room.status === 'finished'
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : room.status === 'waiting'
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:shadow-lg transform hover:scale-105'
                            : 'bg-gradient-to-r from-green-500 to-teal-600 text-white hover:from-green-600 hover:to-teal-700 hover:shadow-lg transform hover:scale-105'
                      }
                    `}
                  >
                    {room.players.length >= room.maxPlayers
                      ? '🚫 Room Full'
                      : room.status === 'finished'
                        ? '🏁 Game Finished'
                        : room.status === 'playing'
                          ? '🎮 Join Game'
                          : '🚀 Join Room'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Game Rules */}
        <div className="mt-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl p-6 shadow-xl">
          <h2 className="text-2xl font-bold mb-4 flex items-center space-x-2">
            <span>📋</span>
            <span>How to Play</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🎲</span>
                <div>
                  <h3 className="font-bold">Roll & Move</h3>
                  <p className="text-blue-100">Roll the dice to move around the board</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">❓</span>
                <div>
                  <h3 className="font-bold">Answer Questions</h3>
                  <p className="text-blue-100">Answer trivia questions to earn points</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🏆</span>
                <div>
                  <h3 className="font-bold">Reach the Finish</h3>
                  <p className="text-blue-100">First player to reach the end wins!</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">👥</span>
                <div>
                  <h3 className="font-bold">Multiplayer Fun</h3>
                  <p className="text-blue-100">Play with 2-6 friends in real-time</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Question Modals */}
      {showCreator && (
        <QuestionCreator
          onSubmit={submitQuestion}
          onCancel={() => setShowCreator(false)}
          isSubmitting={isLoading}
        />
      )}

      {showLibrary && (
        <QuestionLibrary
          onClose={() => setShowLibrary(false)}
          onCreateNew={() => {
            setShowLibrary(false);
            setShowCreator(true);
          }}
          questions={questions}
          onVote={voteOnQuestion}
          onReport={reportQuestion}
          currentUserId={currentPlayer?.id}
        />
      )}

      {showModerationPanel && isModerator && (
        <ModerationPanel
          onClose={() => setShowModerationPanel(false)}
          questions={questions}
          reports={reports}
          onModerateQuestion={moderateQuestion}
          onResolveReport={resolveReport}
          isModerator={isModerator}
        />
      )}

      {showUserStats && (
        <UserQuestionStats
          onClose={() => setShowUserStats(false)}
        />
      )}

      {showGuide && (
        <CustomQuestionGuide
          onClose={() => setShowGuide(false)}
        />
      )}
    </div>
  );
};

export default Lobby;
