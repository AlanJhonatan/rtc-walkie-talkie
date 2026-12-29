import { useCallback, useEffect, useRef, useState } from 'react';
import beepReceiveFinish from '../assets/beep-receive-finish.mp3';
import beepReceiveStart from '../assets/beep-receive-start.mp3';
import beepSendStart from '../assets/beep-send-start.mp3';
import type { UserIdentity } from './useUserIdentity';

export interface OnlineUser {
  id: string;
  name: string;
}

export interface ChannelSummary {
  id: string;
  code: string;
  name: string;
  description: string;
  locked: boolean;
  participantCount: number;
}

export type ConnectionState = 'idle' | 'negotiating' | 'connected';

type ServerMessage =
  | { type: 'users-list'; users: OnlineUser[] }
  | { type: 'channels-list'; channels: ChannelSummary[] }
  | { type: 'channel-joined'; channelId: string }
  | { type: 'channel-error'; message: string }
  | { type: 'offer'; from: string; payload: RTCSessionDescriptionInit }
  | { type: 'answer'; from: string; payload: RTCSessionDescriptionInit }
  | { type: 'ice-candidate'; from: string; payload: RTCIceCandidateInit }
  | { type: 'ptt-start' | 'ptt-stop'; from: string };

function playSound(src: string): void {
  const audio = new Audio(src);
  void audio.play().catch(() => {
    // Ignore autoplay restrictions before user interaction
  });
}

export function useWalkieTalkie(identity: UserIdentity) {
  const [wsConnected, setWsConnected] = useState(false);
  const [users, setUsers] = useState<OnlineUser[]>([]);
  const [channels, setChannels] = useState<ChannelSummary[]>([]);
  const [activePeer, setActivePeer] = useState<OnlineUser | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [remoteSpeakerId, setRemoteSpeakerId] = useState<string | null>(null);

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
    };
    ch.onclose = () => {
      cleanupPeer();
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
            JSON.stringify({
              type: 'ice-candidate',
              to: targetId,
              payload: e.candidate.toJSON(),
            }),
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
      const msg = JSON.parse(event.data) as ServerMessage;

      if (msg.type === 'users-list') {
        setUsers(msg.users.filter((u) => u.id !== identity.id));
        return;
      }

      if (msg.type === 'channels-list') {
        setChannels(msg.channels);
        return;
      }

      if (msg.type === 'ptt-start') {
        setRemoteSpeakerId(msg.from);
        playSound(beepReceiveStart);
        return;
      }

      if (msg.type === 'ptt-stop') {
        setRemoteSpeakerId((prev) => (prev === msg.from ? null : prev));
        playSound(beepReceiveFinish);
        return;
      }

      if (msg.type === 'offer') {
        const callerId = msg.from;
        const caller = usersRef.current.find((u) => u.id === callerId) ?? {
          id: callerId,
          name: 'Operador',
        };
        setActivePeer(caller);
        setConnectionState('negotiating');

        const pc = createPeerConnection(callerId);
        await attachLocalAudio(pc);
        await pc.setRemoteDescription(msg.payload);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify({ type: 'answer', to: callerId, payload: answer }));
      } else if (msg.type === 'answer') {
        await pcRef.current?.setRemoteDescription(msg.payload);
      } else if (msg.type === 'ice-candidate') {
        await pcRef.current?.addIceCandidate(msg.payload);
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
      wsRef.current.send(JSON.stringify({ type: 'offer', to: user.id, payload: offer }));
    },
    [attachLocalAudio, createPeerConnection, setupChannel],
  );

  const startSpeaking = useCallback(() => {
    setIsSpeaking(true);
    playSound(beepSendStart);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'ptt-start' }));
    }
    if (localTrackRef.current && dataChannelRef.current?.readyState === 'open') {
      localTrackRef.current.enabled = true;
      dataChannelRef.current.send('BEEP');
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    setIsSpeaking(false);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'ptt-stop' }));
    }
    if (localTrackRef.current && dataChannelRef.current?.readyState === 'open') {
      localTrackRef.current.enabled = false;
      dataChannelRef.current.send('BEEP');
    }
  }, []);

  const joinChannel = useCallback((channelId: string, password?: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ type: 'join-channel', channelId, password }),
      );
    }
  }, []);

  const leaveChannel = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'leave-channel' }));
    }
  }, []);

  return {
    wsConnected,
    users,
    channels,
    activePeer,
    connectionState,
    isSpeaking,
    remoteSpeakerId,
    remoteAudioRef,
    callUser,
    joinChannel,
    leaveChannel,
    startSpeaking,
    stopSpeaking,
    hangUp: cleanupPeer,
  };
}
