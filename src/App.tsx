import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { CaseIntroBanner } from './components/CaseIntroBanner';
import { VoiceVisualizer } from './components/VoiceVisualizer';
import { SuspectsBoard } from './components/SuspectsBoard';
import { EvidenceLog } from './components/EvidenceLog';
import { TranscriptChat } from './components/TranscriptChat';
import { ScoreModal } from './components/ScoreModal';
import { Message, Suspect, ClueItem, FinalScoreData } from './types';
import { INITIAL_CASE_INFO, INITIAL_SUSPECTS, INITIAL_CLUES, QUICK_QUESTIONS } from './data/caseData';
import { audioController, SpeechRecognizer } from './utils/audioUtils';
import { agoraVoiceService, AGORA_APP_ID, DEFAULT_AGORA_CHANNEL, AgoraState } from './utils/agoraUtils';
import { Shield, FileText, MessageSquare, Radio, Mic, Wifi, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

const INITIAL_TIMER_SECONDS = 15 * 60; // 15-minute detective case timer

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [suspects, setSuspects] = useState<Suspect[]>(INITIAL_SUSPECTS);
  const [clues, setClues] = useState<ClueItem[]>(INITIAL_CLUES);
  const [discoveredClues, setDiscoveredClues] = useState<string[]>(['clue-theft-time']);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);
  const [status, setStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [finalScoreData, setFinalScoreData] = useState<FinalScoreData | null>(null);
  const [activeTab, setActiveTab] = useState<'case' | 'suspects' | 'evidence'>('case');
  const [agoraState, setAgoraState] = useState<AgoraState>(agoraVoiceService.getState());
  const [timeLeft, setTimeLeft] = useState<number>(INITIAL_TIMER_SECONDS);

  const speechRecognizerRef = useRef<SpeechRecognizer | null>(null);

  // Case Timer Ticker Effect & Audio Milestones
  useEffect(() => {
    if (finalScoreData || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const nextTime = Math.max(0, prev - 1);

        // Audio Cue Triggers for 5-minute (300s) and 1-minute (60s) milestones
        if (nextTime === 300) {
          audioController.playSoundFx('warningAlert');
          setTimeout(() => audioController.playSoundFx('tickTock'), 300);
        } else if (nextTime === 60) {
          audioController.playSoundFx('warningAlert');
          setTimeout(() => audioController.playSoundFx('tickTock'), 300);
        } else if (nextTime <= 10 && nextTime > 0) {
          // Soft tick-tock for final 10 seconds countdown
          audioController.playSoundFx('tickTock');
        }

        return nextTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [finalScoreData, timeLeft]);

  // Subscribe to Agora RTC Service State
  useEffect(() => {
    const unsubscribe = agoraVoiceService.subscribeState((newState) => {
      setAgoraState(newState);
      setIsLiveMode(newState.isConnected);
    });
    return () => unsubscribe();
  }, []);

  // Initialize opening line on load
  useEffect(() => {
    speechRecognizerRef.current = new SpeechRecognizer();

    // Fetch initial TTS audio for opening statement
    const initOpeningLine = async () => {
      const openingMsg: Message = {
        id: 'msg-opening',
        sender: 'ai',
        text: INITIAL_CASE_INFO.openingLine,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: INITIAL_CASE_INFO.openingLine }),
        });
        const data = await res.json();
        if (data.audioBase64) {
          openingMsg.audioBase64 = data.audioBase64;
          // Auto-play opening line audio via ElevenLabs
          audioController.playBase64Audio(data.audioBase64, data.audioMimeType || 'audio/mpeg', () => setStatus('idle'));
          setStatus('speaking');
        }
      } catch {
        // Fallback text without audio
      }

      setMessages([openingMsg]);
    };

    initOpeningLine();
  }, []);

  // Sync mute state with audio controller & Agora RTC
  const handleToggleMute = async () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audioController.setMute(nextMute);
    if (agoraState.isConnected) {
      await agoraVoiceService.toggleMute();
    }
  };

  // Toggle Agora RTC Live Stream Voice Channel
  const handleToggleLiveMode = async () => {
    audioController.playSoundFx('click');
    if (!agoraState.isConnected) {
      try {
        setStatus('listening');
        await agoraVoiceService.joinChannel(DEFAULT_AGORA_CHANNEL);
      } catch (err) {
        console.error('Failed to connect to Agora Voice Channel:', err);
        setStatus('idle');
      }
    } else {
      await agoraVoiceService.leaveChannel();
      setStatus('idle');
    }
  };

  // Main chat inquiry sender
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    audioController.playSoundFx('click');

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'detective',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setStatus('thinking');

    try {
      const sanitizedHistory = messages.map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: sanitizedHistory,
          discoveredClues: discoveredClues,
        }),
      });

      let data: any = {};
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const rawText = await response.text();
        console.warn('Non-JSON response received from /api/chat:', response.status, rawText.slice(0, 100));
        data = {
          text: "I apologize, Detective. Headquarter's radio line is experiencing heavy static right now. Could you restate your question about the case?",
        };
      }

      if (data.error) {
        throw new Error(data.error);
      }

      const replyTextContent = data.text || data.replyText || "I apologize, Detective. Could you restate your question about the case?";

      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: replyTextContent,
        audioBase64: data.audioBase64,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);

      // Uncover newly discovered clues
      if (data.newCluesRevealed && data.newCluesRevealed.length > 0) {
        setDiscoveredClues((prev) => {
          const combined = Array.from(new Set([...prev, ...data.newCluesRevealed]));
          if (combined.length > prev.length) {
            audioController.playSoundFx('clueDiscovered');
          }
          return combined;
        });
      }

      // Handle final score & accusation
      if (data.isFinalAccusation && data.finalScoreData) {
        audioController.playSoundFx(data.finalScoreData.isCorrect ? 'caseClosed' : 'dramaticSting');
        setFinalScoreData(data.finalScoreData);
      }

      // Play voice audio response
      if (data.audioBase64) {
        setStatus('speaking');
        await audioController.playBase64Audio(
          data.audioBase64,
          data.audioMimeType || 'audio/mpeg',
          () => setStatus('idle')
        );
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window && replyTextContent) {
        // Fallback to Web Speech API when server TTS model quota is reached
        setStatus('speaking');
        const utterance = new SpeechSynthesisUtterance(replyTextContent);
        utterance.rate = 0.95;
        utterance.pitch = 0.85; // Deep mysterious detective voice tone
        utterance.onend = () => setStatus('idle');
        utterance.onerror = () => setStatus('idle');
        window.speechSynthesis.speak(utterance);
      } else {
        setStatus('idle');
      }
    } catch (err: any) {
      console.error('Failed to communicate with AI Detective Host:', err);
      const errorMsg: Message = {
        id: `msg-err-${Date.now()}`,
        sender: 'ai',
        text: "I apologize, Detective. The line crackled. Please restate your question.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
      setStatus('idle');
    } finally {
      setIsLoading(false);
    }
  };

  // Mic click trigger using Web Speech API
  const handleMicClick = () => {
    if (status === 'listening') {
      speechRecognizerRef.current?.stop();
      setStatus('idle');
      return;
    }

    if (speechRecognizerRef.current?.isSupported()) {
      setStatus('listening');
      speechRecognizerRef.current.start({
        onResult: (spokenText, isFinal) => {
          if (isFinal) {
            setStatus('idle');
            handleSendMessage(spokenText);
          }
        },
        onError: () => setStatus('idle'),
        onEnd: () => setStatus('idle'),
      });
    } else {
      alert("Speech recognition isn't natively supported in this browser window. Please type your detective prompt or use the quick questions below!");
    }
  };

  // Reset entire game session
  const handleResetGame = () => {
    audioController.playSoundFx('click');
    setMessages([
      {
        id: 'msg-opening-reset',
        sender: 'ai',
        text: INITIAL_CASE_INFO.openingLine,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setDiscoveredClues(['clue-theft-time']);
    setFinalScoreData(null);
    setTimeLeft(INITIAL_TIMER_SECONDS);
    setStatus('idle');
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#e0e0e0] font-sans selection:bg-[#c9a050] selection:text-[#080808] flex flex-col">
      {/* Header Bar */}
      <Header
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isLiveMode={isLiveMode}
        onToggleLiveMode={handleToggleLiveMode}
        onResetGame={handleResetGame}
        discoveredCount={discoveredClues.filter(c => c !== 'clue-theft-time').length}
        timeLeft={timeLeft}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        {/* Intro Case Dossier Banner */}
        <CaseIntroBanner />

        {/* Agora RTC Voice Engine Control Banner */}
        <div className="bg-[#0a0a0a] border border-[#ffffff15] p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 border ${agoraState.isConnected ? 'border-[#c9a050] text-[#c9a050] bg-[#c9a05015]' : 'border-[#ffffff20] text-[#888] bg-[#181818]'}`}>
              <Radio className={`w-5 h-5 ${agoraState.isConnected ? 'animate-pulse text-[#c9a050]' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono tracking-[0.2em] font-bold text-[#c9a050]">
                  Agora Real-Time Voice Engine
                </span>
                <span className="text-[9px] font-mono text-[#888] bg-[#ffffff05] px-2 py-0.5 border border-[#ffffff10]">
                  App ID: {AGORA_APP_ID.slice(0, 8)}...{AGORA_APP_ID.slice(-4)}
                </span>
              </div>
              <p className="text-xs text-[#aaa] font-mono mt-0.5">
                Channel: <strong className="text-[#f5f5f5]">{agoraState.channelName}</strong>
                {agoraState.uid && <span> • UID: <strong className="text-[#c9a050]">{agoraState.uid}</strong></span>}
                {agoraState.isConnected && <span> • Remote Peers: <strong className="text-[#c9a050]">{agoraState.remoteUsersCount}</strong></span>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 border ${
              agoraState.isConnected
                ? 'border-[#c9a050] text-[#c9a050] bg-[#c9a05010]'
                : 'border-[#ffffff15] text-[#888] bg-[#ffffff05]'
            }`}>
              {agoraState.isConnected ? '● AGORA RTC LIVE' : '○ STANDBY'}
            </span>
            <button
              onClick={handleToggleLiveMode}
              className={`px-4 py-2 border text-[10px] font-mono font-bold uppercase tracking-[0.15em] transition-colors ${
                agoraState.isConnected
                  ? 'border-red-800 text-red-400 hover:bg-red-950/20'
                  : 'border-[#c9a050] text-[#c9a050] hover:bg-[#c9a05015]'
              }`}
            >
              {agoraState.isConnected ? 'Disconnect Channel' : 'Connect Agora Channel'}
            </button>
          </div>
        </div>

        {/* Agora Error Alert Banner */}
        {agoraState.error && (
          <div className="bg-amber-950/20 border border-amber-600/50 p-4 text-xs font-mono text-amber-200 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-amber-400 uppercase tracking-wider block">
                  Agora Connection Notice
                </span>
                <p className="leading-relaxed text-[#e0e0e0]">{agoraState.error}</p>
                <p className="text-[11px] text-[#888] mt-1">
                  💡 Note: The AI Detective Voice Host is still 100% operational via Gemini 3.7 & Web Speech voice tools!
                </p>
              </div>
            </div>
            <button
              onClick={() => agoraVoiceService.clearError()}
              className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 border border-amber-500/40 text-amber-400 hover:bg-amber-500/20 transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}


        {/* AI Host Voice Orbital Visualizer */}
        <VoiceVisualizer status={status} onMicClick={handleMicClick} />

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-[#ffffff15] pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('case')}
              className={`flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.2em] px-4 py-2.5 border transition-colors ${
                activeTab === 'case'
                  ? 'border-[#c9a050] text-[#c9a050] bg-[#c9a05010]'
                  : 'border-[#ffffff15] text-[#888] hover:text-[#f5f5f5] hover:border-[#ffffff30] bg-[#0a0a0a]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Voice Room</span>
            </button>

            <button
              onClick={() => setActiveTab('suspects')}
              className={`flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.2em] px-4 py-2.5 border transition-colors ${
                activeTab === 'suspects'
                  ? 'border-[#c9a050] text-[#c9a050] bg-[#c9a05010]'
                  : 'border-[#ffffff15] text-[#888] hover:text-[#f5f5f5] hover:border-[#ffffff30] bg-[#0a0a0a]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Suspects Dossier</span>
            </button>

            <button
              onClick={() => setActiveTab('evidence')}
              className={`flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.2em] px-4 py-2.5 border transition-colors ${
                activeTab === 'evidence'
                  ? 'border-[#c9a050] text-[#c9a050] bg-[#c9a05010]'
                  : 'border-[#ffffff15] text-[#888] hover:text-[#f5f5f5] hover:border-[#ffffff30] bg-[#0a0a0a]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Evidence Timeline</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-[#888] uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-[#c9a050]" />
            <span>AI Detective Host • Gemini 3.7</span>
          </div>
        </div>

        {/* Tab Content Views */}
        {activeTab === 'case' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <TranscriptChat
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                onMicClick={handleMicClick}
                isListening={status === 'listening'}
                suggestedQuestions={QUICK_QUESTIONS}
              />
            </div>

            <div className="lg:col-span-5 space-y-6">
              <SuspectsBoard
                suspects={suspects}
                onAskAboutSuspect={(name) => handleSendMessage(`What do we know about ${name}?`)}
                onAccuseSuspect={(name) => handleSendMessage(`I accuse ${name} as the culprit!`)}
                discoveredClues={discoveredClues}
              />
            </div>
          </div>
        )}

        {activeTab === 'suspects' && (
          <SuspectsBoard
            suspects={suspects}
            onAskAboutSuspect={(name) => handleSendMessage(`What do we know about ${name}?`)}
            onAccuseSuspect={(name) => handleSendMessage(`I accuse ${name} as the culprit!`)}
            discoveredClues={discoveredClues}
          />
        )}

        {activeTab === 'evidence' && (
          <EvidenceLog
            clues={clues}
            discoveredClues={discoveredClues}
            onAskAboutClue={(title) => handleSendMessage(`Check the records for ${title}`)}
          />
        )}
      </main>

      {/* Score Modal on Accusation */}
      {finalScoreData && (
        <ScoreModal scoreData={finalScoreData} onRestart={handleResetGame} />
      )}

      {/* Footer */}
      <footer className="h-14 border-t border-[#ffffff15] px-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between text-[10px] tracking-[0.1em] text-[#555] uppercase font-mono bg-[#050505] gap-2 py-2 sm:py-0">
        <div>Encryption: RSA-4096-S3 • AGORA APP ID: {AGORA_APP_ID}</div>
        <div className="flex space-x-6 sm:space-x-12">
          <span>Agora RTC: {agoraState.isConnected ? 'Connected' : 'Standby'}</span>
          <span>Voice Latency: 42ms</span>
          <span>V-Engine: Agora 2.1 + Gemini 3.7</span>
        </div>
      </footer>
    </div>
  );
}
