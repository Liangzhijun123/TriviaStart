import React, { useState, useEffect } from 'react';
import { Player, TileData } from './types';
import Tile from './Tile';
import { boardTiles } from './mockData';

interface BoardProps {
  players: Player[];
  highlightedTile?: number;
  onTileClick?: (tileId: number) => void;
}

const Board: React.FC<BoardProps> = ({ players, highlightedTile, onTileClick }) => {
  const [animatingPlayer, setAnimatingPlayer] = useState<string | null>(null);

  // Group players by their position
  const getPlayersOnTile = (tileId: number): Player[] => {
    return players.filter(player => player.position === tileId);
  };

  // Create a spiral path for the board layout
  const createSpiralPath = () => {
    const gridSize = 6; // 6x6 grid for 30+ tiles
    const path: { row: number; col: number; tileIndex: number }[] = [];
    
    // Create a spiral pattern starting from bottom-left
    let row = 5, col = 0, direction = 0; // 0: right, 1: up, 2: left, 3: down
    const directions = [
      { dr: 0, dc: 1 },  // right
      { dr: -1, dc: 0 }, // up
      { dr: 0, dc: -1 }, // left
      { dr: 1, dc: 0 }   // down
    ];
    
    const visited = Array(6).fill(null).map(() => Array(6).fill(false));
    
    for (let i = 0; i < Math.min(30, gridSize * gridSize); i++) {
      path.push({ row, col, tileIndex: i });
      visited[row][col] = true;
      
      // Calculate next position
      const nextRow = row + directions[direction].dr;
      const nextCol = col + directions[direction].dc;
      
      // Check if we need to turn
      if (nextRow < 0 || nextRow >= gridSize || 
          nextCol < 0 || nextCol >= gridSize || 
          visited[nextRow][nextCol]) {
        direction = (direction + 1) % 4;
      }
      
      row += directions[direction].dr;
      col += directions[direction].dc;
    }
    
    return path;
  };

  const spiralPath = createSpiralPath();

  // Animate player movement
  useEffect(() => {
    const currentTurnPlayer = players.find(p => p.isCurrentTurn);
    if (currentTurnPlayer && highlightedTile !== undefined) {
      setAnimatingPlayer(currentTurnPlayer.id);
      const timer = setTimeout(() => {
        setAnimatingPlayer(null);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [highlightedTile, players]);

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      {/* Board Title */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          🎯 Subreddit Showdown Board
        </h2>
        <p className="text-gray-600">Roll the dice and answer questions to reach the finish!</p>
      </div>

      {/* Game Board */}
      <div className="bg-gradient-to-br from-yellow-100 via-purple-100 to-blue-100 rounded-3xl p-8 shadow-2xl border-4 border-purple-300 relative overflow-hidden">
        <div className="relative">
          {/* Grid Container */}
          <div className="grid grid-cols-6 gap-3 sm:gap-4">
            {spiralPath.map(({ row, col, tileIndex }) => {
              const tile = boardTiles[tileIndex];
              const playersOnTile = getPlayersOnTile(tileIndex);
              const isHighlighted = highlightedTile === tileIndex;
              
              return (
                <div
                  key={`${row}-${col}`}
                  className="flex justify-center items-center"
                  style={{
                    gridRow: row + 1,
                    gridColumn: col + 1,
                  }}
                >
                  <Tile
                    tile={tile}
                    players={playersOnTile}
                    isHighlighted={isHighlighted}
                  />
                </div>
              );
            })}
          </div>

          {/* Animated path indicator */}
          {highlightedTile !== undefined && (
            <div className="absolute inset-0 pointer-events-none">
              <div
                className="absolute w-6 h-6 bg-gradient-to-br from-yellow-300 to-orange-500 rounded-full animate-ping shadow-lg"
                style={{
                  top: `${(spiralPath[highlightedTile]?.row || 0) * 16.67 + 8.33}%`,
                  left: `${(spiralPath[highlightedTile]?.col || 0) * 16.67 + 8.33}%`,
                }}
              />
              <div
                className="absolute w-4 h-4 bg-yellow-400 rounded-full animate-bounce"
                style={{
                  top: `${(spiralPath[highlightedTile]?.row || 0) * 16.67 + 9.33}%`,
                  left: `${(spiralPath[highlightedTile]?.col || 0) * 16.67 + 9.33}%`,
                }}
              />
            </div>
          )}
        </div>

        {/* Board Legend */}
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
          <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 shadow-md">
            <span>🏁</span>
            <span className="font-medium">Start</span>
          </div>
          <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 shadow-md">
            <span>⭐</span>
            <span className="font-medium">Special</span>
          </div>
          <div className="flex items-center space-x-2 bg-white rounded-full px-3 py-1 shadow-md">
            <span>🏆</span>
            <span className="font-medium">Finish</span>
          </div>
        </div>
      </div>

      {/* Game Progress */}
      <div className="mt-4 text-center text-sm text-gray-600">
        <p>First player to reach tile 30 wins! 🎉</p>
      </div>
    </div>
  );
};

export default Board;