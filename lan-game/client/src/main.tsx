import React, { useContext } from 'react';
import ReactDOM from 'react-dom/client';
import { ContextProvider, SocketContext } from './SocketContext';
import Lobby from './components/Lobby';
import GameRoom from './components/GameRoom';
import './index.css';

const AppContent: React.FC = () => {
    const { callAccepted, callEnded } = useContext(SocketContext);

    if (callAccepted && !callEnded) {
        return <GameRoom />;
    }

    return <Lobby />;
};

const App: React.FC = () => {
  return (
    <ContextProvider>
        <AppContent />
    </ContextProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

