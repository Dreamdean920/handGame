import React, { createContext, useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import Peer from 'simple-peer';

interface SocketContextProps {
  socket: Socket | null;
  me: string;
  users: { [key: string]: string };
  callUser: (id: string) => void;
  answerCall: () => void;
  callAccepted: boolean;
  callEnded: boolean;
  receivingCall: boolean;
  caller: string;
  callerSignal: any;
  stream: MediaStream | undefined;
  connectionRef: React.MutableRefObject<Peer.Instance | undefined>;
  dataChannel: React.MutableRefObject<any>;
  callStatus: 'idle' | 'calling' | 'accepted';
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextProps>({} as SocketContextProps);

const ContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [me, setMe] = useState('');
  const [users, setUsers] = useState({});
  const [stream, setStream] = useState<MediaStream>();
  const [receivingCall, setReceivingCall] = useState(false);
  const [caller, setCaller] = useState('');
  const [callerSignal, setCallerSignal] = useState();
  const [callAccepted, setCallAccepted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'accepted'>('idle');
  const [isConnected, setIsConnected] = useState(false);
  
  const connectionRef = useRef<Peer.Instance>();
  const dataChannel = useRef<any>(null);

  useEffect(() => {
    // Assuming server is on port 5000, adjust if needed. 
    // For LAN, might need window.location.hostname
    const newSocket = io(`http://${window.location.hostname}:5000`);
    setSocket(newSocket);

    newSocket.on('connect', () => {
        setMe(newSocket.id || '');
        newSocket.emit('join', `Warrior-${newSocket.id?.substr(0, 4)}`);
    });

    newSocket.on('allUsers', (users) => {
        setUsers(users);
    });

    newSocket.on('hey', (data) => {
      setReceivingCall(true);
      setCaller(data.from);
      setCallerSignal(data.signal);
    });
    
    return () => {
        newSocket.disconnect();
    }
  }, []);

  const callUser = (id: string) => {
    setCallStatus('calling');
    const peer = new Peer({ initiator: true, trickle: false, stream: stream });

    peer.on('signal', (data) => {
      socket?.emit('callUser', {
        userToCall: id,
        signalData: data,
        from: me,
        name: "Me"
      });
    });

    peer.on('connect', () => {
        console.log("Peer Connected (Initiator)");
        setIsConnected(true);
        dataChannel.current = peer;
    });
    
    peer.on('close', () => {
        console.log("Peer Connection Closed (Initiator)");
        setIsConnected(false);
        setCallStatus('idle');
    });

    peer.on('data', (data) => {
         console.log("Context: Received data (Initiator)", data);
    });
    
    // Add error handling
    peer.on('error', (err) => {
        console.error("Peer error (Initiator):", err);
        setIsConnected(false);
        setCallStatus('idle'); // Reset on error
    });

    socket?.on('callAccepted', (signal) => {
      setCallAccepted(true);
      setCallStatus('accepted');
      peer.signal(signal);
    });

    connectionRef.current = peer;
  };

  const answerCall = () => {
    setCallAccepted(true);
    setCallStatus('accepted');
    const peer = new Peer({ initiator: false, trickle: false, stream: stream });

    peer.on('signal', (data) => {
      socket?.emit('acceptCall', { signal: data, to: caller });
    });

     peer.on('connect', () => {
        console.log("Peer Connected (Receiver)");
        setIsConnected(true);
        dataChannel.current = peer;
    });

    peer.on('close', () => {
        console.log("Peer Connection Closed (Receiver)");
        setIsConnected(false);
        setCallStatus('idle');
    });

    peer.on('data', (data) => {
         console.log("Context: Received data (Receiver)", data);
    });
    
    // Add error handling
    peer.on('error', (err) => {
        console.error("Peer error (Receiver):", err);
        setIsConnected(false);
    });

    peer.signal(callerSignal);
    connectionRef.current = peer;
  };

  return (
    <SocketContext.Provider value={{
      socket,
      me,
      users,
      callUser,
      answerCall,
      callAccepted,
      callEnded,
      receivingCall,
      caller,
      callerSignal,
      stream,
      connectionRef,
      dataChannel,
      callStatus,
      isConnected
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export { ContextProvider, SocketContext };

