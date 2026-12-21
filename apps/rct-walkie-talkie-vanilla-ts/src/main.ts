import './style.css';

// src/main.ts
type SignalingMessage =
  | { offer: RTCSessionDescriptionInit }
  | { answer: RTCSessionDescriptionInit }
  | { ice: RTCIceCandidateInit };

const ipLan = import.meta.env.IP_LAN || 'localhost';

const ws = new WebSocket(`wss://${ipLan}:8080`);
const pc = new RTCPeerConnection();

const statusEl = document.getElementById('status') as HTMLParagraphElement;
const pttBtn = document.getElementById('ptt') as HTMLButtonElement;
const remoteAudio = document.getElementById('remoteAudio') as HTMLAudioElement;

let localTrack: MediaStreamTrack | null = null;
let dataChannel: RTCDataChannel | null = null;

function playBip(freq = 1800): void {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  osc.frequency.value = freq;
  osc.connect(ctx.destination);
  osc.start();
  setTimeout(() => osc.stop(), 120);
}

function setupChannel(ch: RTCDataChannel): void {
  dataChannel = ch;
  dataChannel.onopen = () => {
    pttBtn.disabled = false;
    statusEl.innerText = '🟢 Conectado em P2P direto!';
    playBip(2000);
  };
  dataChannel.onmessage = (e: MessageEvent<string>) => {
    if (e.data === 'BEEP') playBip(1500);
  };
}

pc.ontrack = (e: RTCTrackEvent) => {
  remoteAudio.srcObject = e.streams[0];
};

pc.onicecandidate = (e: RTCPeerConnectionIceEvent) => {
  if (e.candidate) {
    ws.send(JSON.stringify({ ice: e.candidate.toJSON() } satisfies SignalingMessage));
  }
};

pc.ondatachannel = (e: RTCDataChannelEvent) => setupChannel(e.channel);

ws.onmessage = async (event: MessageEvent<string>) => {
  const msg: SignalingMessage = JSON.parse(event.data);

  if ('offer' in msg) {
    await pc.setRemoteDescription(msg.offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    ws.send(JSON.stringify({ answer } satisfies SignalingMessage));
  } else if ('answer' in msg) {
    await pc.setRemoteDescription(msg.answer);
  } else if ('ice' in msg) {
    await pc.addIceCandidate(msg.ice);
  }
};

async function start(isCaller: boolean): Promise<void> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  localTrack = stream.getAudioTracks()[0];
  console.log('initiate, stream', stream)
  localTrack.enabled = false;
  pc.addTrack(localTrack, stream);

  if (isCaller) {
    setupChannel(pc.createDataChannel('bipe'));
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    ws.send(JSON.stringify({ offer } satisfies SignalingMessage));
  }
  statusEl.innerText = '⏳ Negociando P2P...';
}

const speakStart = (): void => {
  if (!pttBtn.disabled && localTrack && dataChannel?.readyState === 'open') {
    localTrack.enabled = true;
    playBip(1800);
    dataChannel.send('BEEP');
  }
};

const stopSpeak = (): void => {
  if (!pttBtn.disabled && localTrack && dataChannel?.readyState === 'open') {
    localTrack.enabled = false;
    dataChannel.send('BEEP');
  }
};

document.getElementById('join')?.addEventListener('click', () => start(false));
document.getElementById('call')?.addEventListener('click', () => start(true));

pttBtn.addEventListener('mousedown', speakStart);
pttBtn.addEventListener('mouseup', stopSpeak);
pttBtn.addEventListener('touchstart', (e) => { e.preventDefault(); speakStart(); });
pttBtn.addEventListener('touchend', stopSpeak);

