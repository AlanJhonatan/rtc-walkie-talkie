import { useEffect, useMemo, useState } from 'react';
import type { Channel, Participant } from './data/mockChannels';
import { ChannelDetailsScreen } from './features/channel-details/channel-details-screen';
import { HomeScreen } from './features/home/home-screen';
import { OnChannelScreen } from './features/on-channel/on-channel-screen';
import { useUserIdentity } from './hooks/useUserIdentity';
import { useWalkieTalkie } from './hooks/useWalkieTalkie';
import { MobileShell } from './layouts/mobile-shell';

type Screen = 'home' | 'channel' | 'details';

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const { identity, setName } = useUserIdentity();
  const {
    wsConnected,
    users,
    channels: serverChannels,
    isSpeaking,
    remoteSpeakerId,
    remoteAudioRef,
    joinChannel,
    leaveChannel,
    startSpeaking,
    stopSpeaking,
    hangUp,
  } = useWalkieTalkie(identity);

  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [volume, setVolume] = useState(75);
  const [muted, setMuted] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.volume = muted ? 0 : volume / 100;
      remoteAudioRef.current.muted = muted;
    }
  }, [muted, remoteAudioRef, volume]);

  const realParticipants: Participant[] = useMemo(() => {
    const remote: Participant[] = users.map((u) => ({
      id: u.id,
      name: u.name,
      role: 'Listening',
      online: true,
    }));
    return [
      ...remote,
      { id: 'current-user', name: identity.name, role: 'Listening', online: wsConnected },
    ];
  }, [identity.name, users, wsConnected]);

  const remoteSpeakerName = useMemo(() => {
    if (!remoteSpeakerId) return null;
    return users.find((u) => u.id === remoteSpeakerId)?.name ?? 'Operator';
  }, [remoteSpeakerId, users]);

  const liveChannels: Channel[] = useMemo(
    () =>
      serverChannels.map((ch) => ({
        id: ch.id,
        code: ch.code,
        name: ch.name,
        description: ch.description,
        activity: ch.participantCount > 0 ? 'Active now' : 'Empty',
        locked: ch.locked,
        participants: [],
      })),
    [serverChannels],
  );

  const handleJoinChannel = (channel: Channel, password?: string) => {
    joinChannel(channel.id, password);
    setSelectedChannel(channel);
    setScreen('channel');
  };

  const handleLeaveChannel = () => {
    leaveChannel();
    hangUp();
    setSelectedChannel(null);
    setScreen('home');
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    if (nextVolume > 0 && muted) {
      setMuted(false);
    }
  };

  return (
    <MobileShell>
      <audio ref={remoteAudioRef} autoPlay className="hidden" />

      {screen === 'home' && (
        <HomeScreen
          displayName={identity.name}
          wsConnected={wsConnected}
          onlineCount={users.length + (wsConnected ? 1 : 0)}
          onSaveDisplayName={setName}
          channels={liveChannels}
          onJoinChannel={handleJoinChannel}
        />
      )}

      {screen === 'channel' && selectedChannel && (
        <OnChannelScreen
          channel={selectedChannel}
          displayName={identity.name}
          wsConnected={wsConnected}
          participants={realParticipants}
          isTalking={isSpeaking}
          remoteSpeakerName={remoteSpeakerName}
          volume={volume}
          muted={muted}
          onStartTalking={startSpeaking}
          onStopTalking={stopSpeaking}
          onVolumeChange={handleVolumeChange}
          onToggleMute={() => setMuted((prev) => !prev)}
          onOpenDetails={() => setScreen('details')}
          onLeave={handleLeaveChannel}
        />
      )}

      {screen === 'details' && selectedChannel && (
        <ChannelDetailsScreen
          channel={selectedChannel}
          participants={realParticipants}
          volume={volume}
          muted={muted}
          notificationsEnabled={notificationsEnabled}
          onVolumeChange={handleVolumeChange}
          onToggleMute={() => setMuted((prev) => !prev)}
          onToggleNotifications={setNotificationsEnabled}
          onBackToChannel={() => setScreen('channel')}
          onLeaveChannel={handleLeaveChannel}
        />
      )}
    </MobileShell>
  );
}

export default App;
