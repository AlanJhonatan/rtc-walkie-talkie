import { Mic, PhoneCall, PhoneOff, Radio, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useUserIdentity } from '@/hooks/useUserIdentity';
import { useWalkieTalkie } from '@/hooks/useWalkieTalkie';

export function App() {
  const { identity, setName } = useUserIdentity();
  const {
    wsConnected,
    users,
    activePeer,
    connectionState,
    isSpeaking,
    remoteAudioRef,
    callUser,
    startSpeaking,
    stopSpeaking,
    hangUp,
  } = useWalkieTalkie(identity);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <audio ref={remoteAudioRef} autoPlay />

      <div className="w-full max-w-md space-y-4">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="size-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">Walkie-Talkie P2P</h1>
          </div>
          <Badge variant={wsConnected ? 'default' : 'destructive'}>
            {wsConnected ? 'Online' : 'Desconectado'}
          </Badge>
        </header>

        {connectionState === 'connected' && activePeer ? (
          <Card className="border-primary/40">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Radio className="size-7" />
              </div>
              <CardTitle className="text-2xl">{activePeer.name}</CardTitle>
              <CardDescription className="flex items-center justify-center gap-2">
                <span className="inline-block size-2 rounded-full bg-emerald-500 animate-pulse" />
                Conectado em P2P direto
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                size="lg"
                className={`w-full h-32 text-lg font-bold select-none touch-none transition-transform ${
                  isSpeaking ? 'scale-95 bg-emerald-500 hover:bg-emerald-500 text-black' : ''
                }`}
                onMouseDown={startSpeaking}
                onMouseUp={stopSpeaking}
                onMouseLeave={stopSpeaking}
                onTouchStart={(e) => {
                  e.preventDefault();
                  startSpeaking();
                }}
                onTouchEnd={stopSpeaking}
              >
                <Mic className="size-6" />
                {isSpeaking ? 'FALANDO...' : 'SEGURAR PARA FALAR'}
              </Button>

              <Button variant="destructive" className="w-full" onClick={hangUp}>
                <PhoneOff className="size-4" />
                Encerrar Canal
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Seu Perfil</CardTitle>
                <CardDescription>Como outros operadores veem você na rede</CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  value={identity.name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome de operador"
                  maxLength={24}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="size-4 text-primary" />
                    Operadores Online
                  </CardTitle>
                  <Badge variant="secondary">{users.length}</Badge>
                </div>
                <CardDescription>
                  {connectionState === 'negotiating'
                    ? `Conectando com ${activePeer?.name ?? 'operador'}...`
                    : 'Clique em um operador para abrir o canal P2P'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {users.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Nenhum outro operador online no momento.
                  </p>
                ) : (
                  users.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between rounded-lg border p-3 bg-background/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="size-2 rounded-full bg-emerald-500" />
                        <span className="font-medium text-sm">{user.name}</span>
                      </div>
                      <Button
                        size="sm"
                        disabled={connectionState === 'negotiating'}
                        onClick={() => void callUser(user)}
                      >
                        <PhoneCall className="size-3.5" />
                        Chamar
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
