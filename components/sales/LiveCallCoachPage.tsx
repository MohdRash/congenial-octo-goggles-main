
import React, { useState, useEffect, useRef, useMemo, useCallback, useContext } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, FunctionDeclaration, Type, Blob as GenAIBlob } from "@google/genai";
import { Deal, KnowledgeArticle } from '../../types';
import { UserContext } from '../../contexts/UserContext';
import Card from '../ui/Card';
import { SparklesIcon, BookOpenIcon } from '../ui/Icons';

interface LiveCallCoachPageProps {
  deals: Deal[];
  articles: KnowledgeArticle[];
}

type SessionState = 'idle' | 'connecting' | 'live' | 'ended' | 'error';
type TranscriptItem = { speaker: 'rep' | 'customer'; text: string };
type CoachingTip = { id: number; tip: string; sentiment: 'positive' | 'negative' | 'neutral' };

// --- Audio Helper Functions ---
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// --- Component ---
const LiveCallCoachPage: React.FC<LiveCallCoachPageProps> = ({ deals, articles }) => {
  const { currentUser } = useContext(UserContext);
  const myDeals = useMemo(() => deals.filter(d => d.ownerId === currentUser?.id), [deals, currentUser]);

  const [selectedDealId, setSelectedDealId] = useState<string | undefined>(myDeals[0]?.id);
  const [sessionState, setSessionState] = useState<SessionState>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [coachingTips, setCoachingTips] = useState<CoachingTip[]>([]);
  const [currentArticle, setCurrentArticle] = useState<KnowledgeArticle | null>(null);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const audioContextRefs = useRef<{ input: AudioContext | null, output: AudioContext | null, scriptProcessor: ScriptProcessorNode | null, mediaStream: MediaStream | null }>({
    input: null, output: null, scriptProcessor: null, mediaStream: null
  });
  const outputAudioState = useRef({ nextStartTime: 0, sources: new Set<AudioBufferSourceNode>() });

  // --- Tool Declarations ---
  const provideCoachingTipFunctionDeclaration: FunctionDeclaration = {
    name: 'provideCoachingTip',
    parameters: {
      type: Type.OBJECT,
      description: 'Provides a coaching tip to the sales rep based on the conversation.',
      properties: {
        tip: { type: Type.STRING, description: 'The coaching tip text.' },
        sentiment: { type: Type.STRING, description: "Sentiment of the tip: 'positive', 'negative', or 'neutral'." },
      },
      required: ['tip', 'sentiment'],
    },
  };

  const getKnowledgeArticleFunctionDeclaration: FunctionDeclaration = {
    name: 'getKnowledgeArticle',
    parameters: {
      type: Type.OBJECT,
      description: 'Searches the knowledge base for a relevant article.',
      properties: { topic: { type: Type.STRING, description: 'The topic or competitor to search for.' } },
      required: ['topic'],
    },
  };

  const startSession = useCallback(async () => {
    if (!selectedDealId || !process.env.API_KEY) {
        setErrorMessage(process.env.API_KEY ? 'Please select a deal.' : 'API Key is not configured.');
        setSessionState('error');
        return;
    }

    setSessionState('connecting');
    setTranscript([]);
    setCoachingTips([]);
    setCurrentArticle(null);
    setErrorMessage('');

    const selectedDeal = deals.find(d => d.id === selectedDealId);
    if (!selectedDeal) {
        setErrorMessage('Could not find selected deal.');
        setSessionState('error');
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContextRefs.current.mediaStream = stream;

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        sessionPromiseRef.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: () => {
                    setSessionState('live');
                    const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                    audioContextRefs.current.input = inputAudioContext;
                    const source = inputAudioContext.createMediaStreamSource(stream);
                    const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                    audioContextRefs.current.scriptProcessor = scriptProcessor;
                    
                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob: GenAIBlob = {
                            data: encode(new Uint8Array(new Int16Array(inputData.map(v => v * 32768)).buffer)),
                            mimeType: 'audio/pcm;rate=16000',
                        };
                        sessionPromiseRef.current?.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContext.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    // Handle transcription
                    if (message.serverContent?.inputTranscription) {
                        setTranscript(prev => [...prev, { speaker: 'rep', text: message.serverContent.inputTranscription.text }]);
                    }
                    if (message.serverContent?.outputTranscription) {
                        setTranscript(prev => [...prev, { speaker: 'customer', text: message.serverContent.outputTranscription.text }]);
                    }

                    // Handle audio output
                    const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (audioData) {
                        if (!audioContextRefs.current.output) {
                            audioContextRefs.current.output = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                        }
                        const outputCtx = audioContextRefs.current.output;
                        const state = outputAudioState.current;
                        
                        state.nextStartTime = Math.max(state.nextStartTime, outputCtx.currentTime);
                        const audioBuffer = await decodeAudioData(decode(audioData), outputCtx, 24000, 1);
                        const source = outputCtx.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(outputCtx.destination);
                        source.addEventListener('ended', () => state.sources.delete(source));
                        source.start(state.nextStartTime);
                        state.nextStartTime += audioBuffer.duration;
                        state.sources.add(source);
                    }

                    // Handle tool calls
                    if (message.toolCall) {
                        for (const fc of message.toolCall.functionCalls) {
                            let toolResponse: any = { result: "OK" };
                            if (fc.name === 'provideCoachingTip') {
                                setCoachingTips(prev => [...prev, { id: Date.now(), tip: fc.args.tip, sentiment: fc.args.sentiment }]);
                            } else if (fc.name === 'getKnowledgeArticle') {
                                const topic = fc.args.topic.toLowerCase();
                                const article = articles.find(a => a.title.toLowerCase().includes(topic) || a.tags.includes(topic));
                                if (article) {
                                    setCurrentArticle(article);
                                    toolResponse = { result: `Found article: ${article.title}. Summary: ${article.content.substring(0, 100)}...` };
                                } else {
                                    toolResponse = { result: `No article found for ${fc.args.topic}.` };
                                }
                            }
                            sessionPromiseRef.current?.then(session => session.sendToolResponse({
                                functionResponses: { id: fc.id, name: fc.name, response: toolResponse }
                            }));
                        }
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Session error:', e);
                    setErrorMessage('A connection error occurred.');
                    setSessionState('error');
                },
                onclose: (e: CloseEvent) => {
                    if (sessionState !== 'error') setSessionState('ended');
                },
            },
            config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                tools: [{ functionDeclarations: [provideCoachingTipFunctionDeclaration, getKnowledgeArticleFunctionDeclaration] }],
                systemInstruction: `You are a potential customer for a sales call simulation. The sales rep is practicing their pitch for the deal: "${selectedDeal.title}" with ${selectedDeal.companyName}, valued at $${selectedDeal.value}. Your goal is to act as a realistic customer, asking relevant questions and raising common objections based on the deal notes: "${selectedDeal.notes}". Use the provided tools to give feedback. Call 'provideCoachingTip' to give the rep feedback on their technique. Call 'getKnowledgeArticle' if they mention a competitor or topic you think is in the knowledge base.`,
            },
        });
    } catch (err) {
        console.error("Failed to start session:", err);
        setErrorMessage("Could not access microphone. Please check your browser permissions.");
        setSessionState('error');
    }
  }, [selectedDealId, deals, articles]);

  const endSession = useCallback(() => {
    sessionPromiseRef.current?.then(session => session.close());
    audioContextRefs.current.mediaStream?.getTracks().forEach(track => track.stop());
    audioContextRefs.current.scriptProcessor?.disconnect();
    audioContextRefs.current.input?.close();
    audioContextRefs.current.output?.close();
    outputAudioState.current.sources.forEach(s => s.stop());
    sessionPromiseRef.current = null;
    audioContextRefs.current = { input: null, output: null, scriptProcessor: null, mediaStream: null };
    outputAudioState.current = { nextStartTime: 0, sources: new Set() };
    setSessionState('ended');
  }, []);

  useEffect(() => {
    return () => {
        // Cleanup on unmount
        if (sessionState === 'live' || sessionState === 'connecting') {
            endSession();
        }
    };
  }, [sessionState, endSession]);

  const getSentimentColor = (sentiment: CoachingTip['sentiment']) => {
      switch (sentiment) {
          case 'positive': return 'border-green-500 bg-green-50';
          case 'negative': return 'border-red-500 bg-red-50';
          default: return 'border-slate-400 bg-slate-50';
      }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">AI Call Coach</h1>
      
      {sessionState === 'idle' && (
          <Card>
              <h2 className="text-xl font-bold mb-4">Prepare Your Coaching Session</h2>
              <div className="max-w-md space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700">Select a Deal for Context</label>
                      <select
                          value={selectedDealId}
                          onChange={e => setSelectedDealId(e.target.value)}
                          className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md"
                      >
                          {myDeals.map(d => <option key={d.id} value={d.id}>{d.title} - {d.companyName}</option>)}
                      </select>
                  </div>
                  <button onClick={startSession} className="w-full px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                      Start Coaching Session
                  </button>
              </div>
          </Card>
      )}

      {(sessionState === 'connecting' || sessionState === 'live' || sessionState === 'ended' || sessionState === 'error') && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <div className="flex justify-between items-center">
                      <h2 className="text-xl font-bold">Live Transcript</h2>
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${sessionState === 'live' ? 'bg-red-500 animate-pulse' : 'bg-slate-400'}`}></span>
                        <span className="font-semibold">{sessionState.toUpperCase()}</span>
                      </div>
                    </div>
                    <div className="mt-4 h-96 overflow-y-auto p-4 bg-slate-100 rounded-md space-y-4 no-scrollbar">
                        {transcript.map((item, index) => (
                            <div key={index} className={`flex ${item.speaker === 'rep' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-md p-3 rounded-lg ${item.speaker === 'rep' ? 'bg-blue-500 text-white' : 'bg-white'}`}>
                                    <p className="text-sm">{item.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                  </Card>
              </div>
              <div className="space-y-4">
                  <Card>
                      <h2 className="text-xl font-bold mb-4">Session Control</h2>
                      {sessionState === 'live' ? (
                          <button onClick={endSession} className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700">End Session</button>
                      ) : (
                          <button onClick={() => setSessionState('idle')} className="w-full px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700">New Session</button>
                      )}
                      {errorMessage && <p className="text-red-500 text-sm mt-2">{errorMessage}</p>}
                  </Card>
                  <Card>
                    <h2 className="text-xl font-bold mb-4 flex items-center"><SparklesIcon className="w-5 h-5 mr-2 text-indigo-600"/>AI Assistant</h2>
                    <div className="space-y-3 max-h-80 overflow-y-auto no-scrollbar">
                        {currentArticle && (
                            <div className="border-l-4 border-blue-500 bg-blue-50 p-3 rounded-r-lg">
                                <h4 className="font-bold flex items-center"><BookOpenIcon className="w-4 h-4 mr-2"/>Knowledge Base</h4>
                                <p className="font-semibold text-sm mt-1">{currentArticle.title}</p>
                                <p className="text-xs text-slate-600">{currentArticle.content.substring(0, 100)}...</p>
                            </div>
                        )}
                        {coachingTips.map(tip => (
                            <div key={tip.id} className={`border-l-4 p-3 rounded-r-lg ${getSentimentColor(tip.sentiment)}`}>
                                <h4 className="font-bold">Coaching Tip</h4>
                                <p className="text-sm mt-1">{tip.tip}</p>
                            </div>
                        ))}
                    </div>
                  </Card>
              </div>
          </div>
      )}
    </div>
  );
};

export default LiveCallCoachPage;