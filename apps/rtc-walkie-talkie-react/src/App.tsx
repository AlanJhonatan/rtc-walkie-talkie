import { useState } from 'react';
import { ChannelDetailsScreen } from './components/ChannelDetailsScreen';
import { HomeScreen } from './components/HomeScreen';
import { OnChannelScreen } from './components/OnChannelScreen';
import { MOCK_CHANNELS, type Channel } from './data/mockChannels';

type Screen = 'home' | 'channel' | 'details';

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [displayName, setDisplayName] = useState('Alex');
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [volume, setVolume] = useState(75);
  const [muted, setMuted] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleJoinChannel = (channel: Channel) => {
    setSelectedChannel(channel);
    setScreen('channel');
  };

  const handleLeaveChannel = () => {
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
    <div className="min-h-dvh w-full bg-[var(--bg-brand)]">
      <div className="mx-auto min-h-dvh w-full max-w-md border-x-2 border-[#0C0C0C]">
        {screen === 'home' && (
          <HomeScreen
            displayName={displayName}
            onSaveDisplayName={setDisplayName}
            channels={MOCK_CHANNELS}
            onJoinChannel={handleJoinChannel}
          />
        )}

        {screen === 'channel' && selectedChannel && (
          <OnChannelScreen
            channel={selectedChannel}
            displayName={displayName}
            volume={volume}
            muted={muted}
            onVolumeChange={handleVolumeChange}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenDetails={() => setScreen('details')}
            onLeave={handleLeaveChannel}
          />
        )}

        {screen === 'details' && selectedChannel && (
          <ChannelDetailsScreen
            channel={selectedChannel}
            displayName={displayName}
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
      </div>
    </div>
  );
}

export default App;
