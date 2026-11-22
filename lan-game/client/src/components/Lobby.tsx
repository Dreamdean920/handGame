import React, { useContext } from 'react';
import { SocketContext } from '../SocketContext';

const Lobby: React.FC = () => {
  const { users, me, callUser, receivingCall, answerCall, callAccepted, caller, callStatus } = useContext(SocketContext);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-ink-black text-paper-white font-sans">
      <h1 className="text-4xl font-display text-slayer-red mb-8">BATTLE LOBBY</h1>
      
      <div className="bg-gray-900 p-6 rounded-lg border-2 border-slayer-red shadow-lg w-96">
        <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2">Online Warriors</h2>
        <ul className="space-y-3">
          {Object.entries(users).map(([id, name]) => {
             if (id === me) return null;
             return (
                <li key={id} className="flex justify-between items-center bg-gray-800 p-3 rounded hover:bg-gray-700 transition">
                  <span className="font-semibold text-slayer-yellow">{name as string}</span>
                  <button 
                    onClick={() => callUser(id)}
                    className={`font-bold py-1 px-3 rounded text-sm font-display ${
                        callStatus === 'calling' 
                        ? 'bg-gray-500 cursor-not-allowed text-gray-300' 
                        : 'bg-slayer-red hover:bg-red-700 text-white'
                    }`}
                    disabled={callStatus === 'calling' || callAccepted}
                  >
                    {callStatus === 'calling' ? 'WAITING...' : 'CHALLENGE'}
                  </button>
                </li>
             );
          })}
          {Object.keys(users).length <= 1 && (
              <li className="text-gray-500 italic text-center py-4">Waiting for challengers...</li>
          )}
        </ul>
      </div>

      {/* My ID display */}
      <div className="mt-4 text-gray-500 text-sm">
         My ID: {me}
      </div>

      {/* Incoming Call Modal */}
      {receivingCall && !callAccepted && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className="bg-gray-900 border-4 border-slayer-yellow p-8 rounded-lg text-center animate-bounce">
            <h2 className="text-2xl font-display text-slayer-yellow mb-4">CHALLENGER APPROACHING!</h2>
            <p className="mb-6 text-lg">Warrior <span className="text-slayer-red font-bold">{users[caller as keyof typeof users] || caller}</span> wants to fight!</p>
            <div className="flex gap-4 justify-center">
                <button 
                    onClick={answerCall}
                    className="bg-slayer-green hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg text-xl font-display"
                >
                    ACCEPT
                </button>
                 <button 
                    onClick={() => window.location.reload()} // Simple reject by reload for now
                    className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg text-xl font-display"
                >
                    FLEE
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lobby;

