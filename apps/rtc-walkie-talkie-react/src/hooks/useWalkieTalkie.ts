import { useCallback, useEffect, useRef, useState } from 'react';
import type { UserIdentity } from './useUserIdentity';

export interface OnlineUser {
  id: string;
  name: string;
}

export type ConnectionState = 'idle' | 'negotiating' | 'connected';

type SignalingMessage =
  | { type: 'users-list'; users: OnlineUser[] }
  | { offer: RTCSessionDescriptionInit; from?: string }
  | { answer: RTCSessionDescriptionInit; from?: string }
  | { ice: RTCIceCandidateInit; from?: string };

function playBip(freq = 1800): void {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  osc.frequency.value = freq;
  osc.connect(ctx.destination);
  osc.start();
  setTimeout(() => {
    osc.stop();
    void ctx.close();
  }, 120);
}

export function useWalkieTalkie(identity: UserIdentity) {
  const [wsConnected, setWsConnected] = useState(false);
  const [users, setUsers] = useState<OnlineUser[]>([]);
  const [activePeer, setActivePeer] = useState<OnlineUser | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const localTrackRef = useRef<MediaStreamTrack | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const targetUserIdRef = useRef<string | null>(null);
  const usersRef = useRef<OnlineUser[]>([]);

  useEffect(() => {
    usersRef.current = users;
  }, [users]);

  const cleanupPeer = useCallback(() => {
    dataChannelRef.current?.close();
    dataChannelRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    localTrackRef.current?.stop();
    localTrackRef.current = null;
    targetUserIdRef.current = null;
    setIsSpeaking(false);
    setActivePeer(null);
    setConnectionState('idle');
  }, []);

  const setupChannel = useCallback((ch: RTCDataChannel) => {
    dataChannelRef.current = ch;
    ch.onopen = () => {
      setConnectionState('connected');
      playBip(2000);
    };
    ch.onclose = () => {
      cleanupPeer();
    };
    ch.onmessage = (e: MessageEvent<string>) => {
      if (e.data === 'BEEP') playBip(1500);
    };
  }, [cleanupPeer]);

  const createPeerConnection = useCallback(
    (targetId: string) => {
      const pc = new RTCPeerConnection();
      pcRef.current = pc;
      targetUserIdRef.current = targetId;

      pc.ontrack = (e: RTCTrackEvent) => {
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = e.streams[0];
        }
      };

      pc.onicecandidate = (e: RTCPeerConnectionIceEvent) => {
        if (e.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({ ice: e.candidate.toJSON(), to: targetId }),
          );
        }
      };

      pc.ondatachannel = (e: RTCDataChannelEvent) => {
        setupChannel(e.channel);
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          cleanupPeer();
        }
      };

      return pc;
    },
    [cleanupPeer, setupChannel],
  );

  const attachLocalAudio = useCallback(async (pc: RTCPeerConnection) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const track = stream.getAudioTracks()[0];
    track.enabled = false;
    localTrackRef.current = track;
    pc.addTrack(track, stream);
  }, []);

  useEffect(() => {
    const host = import.meta.env.VITE_IP_LAN || window.location.hostname || 'localhost';
    const ws = new WebSocket(`wss://${host}:8080`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsConnected(true);
      ws.send(JSON.stringify({ type: 'register', id: identity.id, name: identity.name }));
    };

    ws.onclose = () => {
      setWsConnected(false);
    };

    ws.onmessage = async (event: MessageEvent<string>) => {
      const msg = JSON.parse(event.data) as SignalingMessage;

      if ('type' in msg && msg.type === 'users-list') {
        setUsers(msg.users.filter((u) => u.id !== identity.id));
        return;
      }

      if ('offer' in msg && msg.from) {
        const callerId = msg.from;
        const caller = usersRef.current.find((u) => u.id === callerId) ?? {
          id: callerId,
          name: 'Operador',
        };
        setActivePeer(caller);
        setConnectionState('negotiating');

        const pc = createPeerConnection(callerId);
        await attachLocalAudio(pc);
        await pc.setRemoteDescription(msg.offer);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify({ answer, to: callerId }));
      } else if ('answer' in msg) {
        await pcRef.current?.setRemoteDescription(msg.answer);
      } else if ('ice' in msg) {
        await pcRef.current?.addIceCandidate(msg.ice);
      }
    };

    return () => {
      ws.close();
      cleanupPeer();
    };
  }, [attachLocalAudio, cleanupPeer, createPeerConnection, identity.id]);

  // Sync name updates to the server without reconnecting the WebSocket
  useEffect(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ type: 'register', id: identity.id, name: identity.name }),
      );
    }
  }, [identity.id, identity.name]);

  const callUser = useCallback(
    async (user: OnlineUser) => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

      setActivePeer(user);
      setConnectionState('negotiating');

      const pc = createPeerConnection(user.id);
      await attachLocalAudio(pc);
      setupChannel(pc.createDataChannel('bipe'));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      wsRef.current.send(JSON.stringify({ offer, to: user.id }));
    },
    [attachLocalAudio, createPeerConnection, setupChannel],
  );

  const startSpeaking = useCallback(() => {
    if (localTrackRef.current && dataChannelRef.current?.readyState === 'open') {
      localTrackRef.current.enabled = true;
      setIsSpeaking(true);
      playBip(1800);
      dataChannelRef.current.send('BEEP');
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (localTrackRef.current && dataChannelRef.current?.readyState === 'open') {
      localTrackRef.current.enabled = false;
      setIsSpeaking(false);
      dataChannelRef.current.send('BEEP');
    }
  }, []);

  return {
    wsConnected,
    users,
    activePeer,
    connectionState,
    isSpeaking,
    remoteAudioRef,
    callUser,
    startSpeaking,
    stopSpeaking,
    hangUp: cleanupPeer,
  };
}
