import React, { useContext, useEffect, useState } from 'react';
import { SocketContext } from '../SocketContext';
import LocalHand from './LocalHand';
import RemoteHand from './RemoteHand';

const GameRoom: React.FC = () => {
  const { dataChannel, callEnded, isConnected } = useContext(SocketContext);
  const [remoteLandmarks, setRemoteLandmarks] = useState<any[]>([]);

  useEffect(() => {
    const channel = dataChannel.current;
    
    if (!isConnected) {
        console.log("Waiting for Peer connection...");
        return;
    }
    
    console.log("GameRoom mounted/updated with connected channel");

    const handleData = (data: any) => {
        // Debug log to confirm data reception
        console.log("Received raw data:", data);

        try {
            // Expecting JSON string of landmarks
            let text;
            // Handle different data types that simple-peer might emit
            if (typeof data === 'string') {
                text = data;
            } else if (data instanceof ArrayBuffer) {
                text = new TextDecoder("utf-8").decode(data);
            } else if (data instanceof Uint8Array) { // Handle Uint8Array directly
                text = new TextDecoder("utf-8").decode(data);
            } else if (data.toString) {
                 text = data.toString();
            } else {
                console.warn("Unknown data format received:", data);
                return;
            }
            
            // Debug log decoded text
            // console.log("Decoded text:", text); 

            const parsed = JSON.parse(text);
            setRemoteLandmarks(parsed);
        } catch (e) {
            console.error("Error parsing remote data", e);
        }
    };

    if (channel) {
        console.log("Setting up data listener on channel:", channel);
        // Remove previous listeners to avoid duplicates
        if (channel.removeAllListeners) {
             channel.removeAllListeners('data');
        }
        channel.on('data', handleData);
    } else {
        console.warn("No data channel available in GameRoom useEffect even though isConnected is true");
    }

    return () => {
        if (channel && channel.removeListener) {
            channel.removeListener('data', handleData);
        }
    };
  }, [dataChannel, isConnected]); // Depend on isConnected to re-run setup

  const handleLocalFrame = (landmarks: any[]) => {
     const channel = dataChannel.current;
     // Use isConnected for reliable check or try-catch
     if (isConnected && channel) {
         // Send landmarks to peer
         // Simple-peer supports sending strings/buffers
         try {
            // Limit precision to reduce size
            const minimalLandmarks = landmarks.map(hand => 
                hand.map((p: any) => ({ x: Math.round(p.x * 1000) / 1000, y: Math.round(p.y * 1000) / 1000 }))
            );
            
            const json = JSON.stringify(minimalLandmarks);
            channel.send(json);
         } catch (e) {
             console.error("Error sending data", e);
         }
     } else {
         // console.warn("Channel not connected, cannot send frame");
     }
  };

  if (callEnded) {
      return <div className="text-white text-center mt-20">Battle Ended. Refresh to return to lobby.</div>
  }

  return (
    <div className="flex flex-col h-screen w-full bg-ink-black">
      {/* Split Screen Layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Top/Left: Remote Player (Enemy) */}
        <div className="flex-1 relative border-b-4 md:border-b-0 md:border-r-4 border-slayer-red">
            <RemoteHand landmarksData={remoteLandmarks} />
        </div>

        {/* Bottom/Right: Local Player (You) */}
        <div className="flex-1 relative">
            <LocalHand onFrame={handleLocalFrame} />
        </div>
      </div>
    </div>
  );
};

export default GameRoom;

