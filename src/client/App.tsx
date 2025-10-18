import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GameProvider } from "./contexts/GameContext";
import { NavigationProvider, NavigationGuard } from "./contexts/NavigationContext";
import { NotificationProvider } from "./components/Notifications";
import { ErrorBoundary, GameErrorBoundary } from "./components/ErrorBoundary";
import LoadingScreen from "./components/LoadingScreen";
import Lobby from "./components/Lobby";
import BoardGameRoom from "./components/BoardGameRoom";
import Results from "./components/Results";

// Loading fallback component
function LoadingFallback() {
  return <LoadingScreen message="Preparing your game..." showTips={false} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <NavigationProvider>
          <NotificationProvider>
            <GameProvider>
              <Routes>
                {/* Lobby - No authentication required */}
                <Route 
                  path="/" 
                  element={
                    <ErrorBoundary>
                      <Lobby />
                    </ErrorBoundary>
                  } 
                />
                
                {/* Game Room - Requires room ID and username */}
                <Route 
                  path="/game" 
                  element={
                    <NavigationGuard 
                      requireRoom={true} 
                      fallback={<LoadingFallback />}
                    >
                      <GameErrorBoundary>
                        <BoardGameRoom />
                      </GameErrorBoundary>
                    </NavigationGuard>
                  } 
                />
                
                {/* Results - Requires room ID and username */}
                <Route 
                  path="/results" 
                  element={
                    <NavigationGuard 
                      requireRoom={true} 
                      fallback={<LoadingFallback />}
                    >
                      <ErrorBoundary>
                        <Results />
                      </ErrorBoundary>
                    </NavigationGuard>
                  } 
                />
                
                {/* Catch-all route - redirect to lobby */}
                <Route path="*" element={<Lobby />} />
              </Routes>
            </GameProvider>
          </NotificationProvider>
        </NavigationProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
