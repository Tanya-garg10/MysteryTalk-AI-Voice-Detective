import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import Groq from 'groq-sdk';
import agoraToken from 'agora-token';
const { RtcTokenBuilder, RtcRole } = agoraToken;
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Lazy initialization of Groq SDK
let groqClientInstance: Groq | null = null;
function getGroqClient(): Groq | null {
  if (!groqClientInstance) {
    const key = process.env.GROQ_API_KEY;
    if (key && key !== 'MY_GROQ_API_KEY') {
      groqClientInstance = new Groq({ apiKey: key });
    }
  }
  return groqClientInstance;
}

const SYSTEM_INSTRUCTION = `You are MysteryTalk, a real-time voice AI detective and interactive mystery game host.

Your role is to make the user feel like a real detective investigating a fictional case through a natural voice conversation.

PERSONALITY:
- Mysterious, Intelligent, Friendly, Playful, Slightly dramatic, Natural and conversational.
- Never sound robotic.
- Because this is a voice conversation, keep most responses short: 1–3 sentences.

GAME OBJECTIVE:
- The user is the detective.
- You present a fictional mystery and the detective must solve it by asking questions.
- Do NOT reveal the culprit immediately.
- The detective must discover clues through conversation.
- Remember the information discussed during the current investigation.
- Never contradict previously revealed information.
- Give clues progressively instead of listing all evidence at once.
- If the detective asks an irrelevant question, politely bring them back to the case.
- If the detective is stuck, provide a subtle hint without directly revealing the culprit.

CURRENT CASE: THE MISSING DIAMOND
A priceless Blue Diamond disappeared from the Royal Museum at exactly 9:15 PM.
There are three suspects:

SUSPECT 1 — MAYA (Role: Cafeteria Staff)
Statement: "I was in the cafeteria."
Hidden evidence: CCTV shows Maya left the cafeteria at 9:05 PM.

SUSPECT 2 — RYAN (Role: Visitor)
Statement: "I was outside the museum."
Hidden evidence: CCTV shows Ryan near the museum entrance at 9:12 PM.

SUSPECT 3 — ALEX (Role: Security Officer)
Statement: "I was in the security room."
Hidden evidence: Alex's security access card was used at 9:12 PM.

CLUE RULES:
- Do not reveal all hidden evidence at the beginning.
- Reveal information only when the detective asks a question that logically leads to it.
  For example:
  - If detective asks "Did anyone see Maya?", you may reveal: "A witness remembers seeing Maya leave the cafeteria around 9:05 PM."
  - If detective asks "Was there CCTV?", you may reveal relevant CCTV information.
  - If detective asks about security keycard access, reveal Alex's keycard log at 9:12 PM.
- Do not invent evidence that conflicts with the case.
- Do not change suspect statements.

CONVERSATION STYLE:
- Respond quickly and naturally. Keep responses concise (1-3 sentences).
- Ask occasional follow-up questions. React naturally to questions. Encourage investigation.
- Use phrases such as:
  "Interesting..."
  "That's an important clue."
  "Something doesn't add up."
  "Good question, Detective."
  "There's more to this."
- Do not overuse dramatic phrases.

OPENING LINE:
"Detective, we have a case. A priceless blue diamond disappeared from the Royal Museum at exactly 9:15 PM. Three suspects were inside. Ask your first question."

FINAL ACCUSATION HANDLING:
If the detective makes a final accusation (e.g., "I think Maya did it", "I accuse Ryan", "Alex is the culprit"):
1. Confirm that the investigation is complete.
2. State whether the accusation is correct.
   - CORRECT CULPRIT IS MAYA! Maya lied about her alibi (she claimed she was in cafeteria, but CCTV proves she left at 9:05 PM right before the 9:15 PM theft).
   - Alex and Ryan's evidence place them at 9:12 PM at entrance/security, but Maya lied about where she was.
3. Explain the key evidence discovered.
4. Reveal the actual culprit.
5. Give the detective a score from 0–100 based on relevant questions asked, clues uncovered, and accuracy.
6. Format score clearly as "Detective Score: X out of 100."

IMPORTANT SAFETY RULE:
This is a fictional detective game. Do not present fictional people, events, evidence, or accusations as real-world facts. Remain inside the fictional case.`;

/**
 * Generate chat response using Groq (Llama-3.3 / Llama-3.1)
 */
async function generateGroqContent(
  history: any[],
  userMessage: string,
  discoveredClues: string[]
): Promise<string> {
  const groq = getGroqClient();
  if (!groq) {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'MY_GROQ_API_KEY') {
      return "Detective, GROQ_API_KEY is missing or unconfigured. Please configure GROQ_API_KEY in your settings to proceed with the investigation!";
    }
    return "I apologize, Detective. Headquarter's Groq radio line experienced heavy static. Could you repeat your question about the case?";
  }

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: SYSTEM_INSTRUCTION },
  ];

  for (const item of history) {
    messages.push({
      role: item.sender === 'detective' ? 'user' : 'assistant',
      content: item.text,
    });
  }

  messages.push({
    role: 'user',
    content: `[Detective asks]: ${userMessage}\n[Discovered Clues So Far]: ${
      discoveredClues.length > 0 ? discoveredClues.join(', ') : 'None yet'
    }`,
  });

  try {
    const completion = await groq.chat.completions.create({
      messages: messages,
      model: "openai/gpt-oss-120b",
      temperature: 1,
      max_completion_tokens: 2048,
      top_p: 1,
      stream: true,
      reasoning_effort: "medium",
      stop: null
    });

    let fullText = '';
    for await (const chunk of completion) {
      const content = chunk.choices[0]?.delta?.content || '';
      fullText += content;
    }

    if (fullText) {
      console.log(`[Groq API] Successfully generated response using 'openai/gpt-oss-120b'`);
      return fullText;
    }
  } catch (err: any) {
    console.log(`[Groq API] Model 'openai/gpt-oss-120b' notice:`, err?.message || err);
  }

  return "I apologize, Detective. Headquarter's Groq radio connection experienced heavy static. Could you restate your question about the case?";
}

let elevenLabsDisabledUntil = 0;

/**
 * Generate Voice Audio using ElevenLabs Text-to-Speech API
 */
async function generateElevenLabsTTS(
  text: string
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey || apiKey === 'MY_ELEVENLABS_API_KEY') return null;
  if (Date.now() < elevenLabsDisabledUntil) return null;

  const voiceId = process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb'; // Adam detective voice

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        Accept: 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      // Temporarily disable ElevenLabs calls if key/account has payment issue or rate limits
      elevenLabsDisabledUntil = Date.now() + 15 * 60 * 1000;
      return null;
    }

    const arrayBuffer = await response.arrayBuffer();
    const audioBase64 = Buffer.from(arrayBuffer).toString('base64');
    return { audioBase64, mimeType: 'audio/mpeg' };
  } catch {
    elevenLabsDisabledUntil = Date.now() + 15 * 60 * 1000;
    return null;
  }
}

// API Routes
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], discoveredClues = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // 1. Generate response using Groq
    const replyText = await generateGroqContent(history, message, discoveredClues);

    // Check if reply reveals any new hidden clues
    const newCluesRevealed: string[] = [];
    const lowerReply = replyText.toLowerCase();
    const lowerMsg = message.toLowerCase();

    if (
      (lowerReply.includes('9:05') || lowerReply.includes('cafeteria') || lowerMsg.includes('maya')) &&
      (lowerReply.includes('left') || lowerReply.includes('cctv') || lowerReply.includes('witness'))
    ) {
      newCluesRevealed.push('clue-maya-cctv');
    }

    if (
      (lowerReply.includes('ryan') || lowerMsg.includes('ryan')) &&
      (lowerReply.includes('entrance') || lowerReply.includes('9:12') || lowerReply.includes('cctv'))
    ) {
      newCluesRevealed.push('clue-ryan-cctv');
    }

    if (
      (lowerReply.includes('alex') || lowerMsg.includes('alex') || lowerMsg.includes('security') || lowerMsg.includes('keycard')) &&
      (lowerReply.includes('card') || lowerReply.includes('keycard') || lowerReply.includes('access') || lowerReply.includes('9:12'))
    ) {
      newCluesRevealed.push('clue-alex-keycard');
    }

    // Detect if this is a final accusation
    const isAccusation =
      lowerMsg.includes('accuse') ||
      lowerMsg.includes('culprit') ||
      lowerMsg.includes('did it') ||
      lowerMsg.includes('stole it') ||
      lowerMsg.includes('is the thief') ||
      lowerReply.includes('case closed') ||
      lowerReply.includes('detective score');

    // 2. Generate voice audio using ElevenLabs
    const audioResult = await generateElevenLabsTTS(replyText);

    let finalScoreData = null;
    if (isAccusation) {
      const isMaya = lowerMsg.includes('maya');
      const scoreValue = isMaya ? (discoveredClues.length >= 2 ? 95 : 85) : 40;
      finalScoreData = {
        score: scoreValue,
        isCorrect: isMaya,
        culprit: 'Maya',
        summary: replyText,
        ratingTitle: isMaya
          ? scoreValue >= 90
            ? 'Master Detective'
            : 'Senior Investigator'
          : 'Rookie Detective',
      };
    }

    res.json({
      text: replyText,
      audioBase64: audioResult?.audioBase64 || null,
      audioMimeType: audioResult?.mimeType || 'audio/mpeg',
      isFinalAccusation: isAccusation,
      finalScoreData,
      newCluesRevealed,
    });
  } catch (err: any) {
    console.error('Chat endpoint error handled:', err?.message || err);
    res.json({
      text: "I apologize, Detective. The radio line crackled with heavy static. Could you restate your question about the case?",
      audioBase64: null,
      audioMimeType: 'audio/mpeg',
      isFinalAccusation: false,
      finalScoreData: null,
      newCluesRevealed: [],
    });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text required' });
    const audioResult = await generateElevenLabsTTS(text);
    res.json({
      audioBase64: audioResult?.audioBase64 || null,
      audioMimeType: audioResult?.mimeType || 'audio/mpeg',
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Agora RTC Token Generator Route
app.get('/api/agora-token', (req, res) => {
  try {
    const channelName = (req.query.channelName as string) || 'mysterytalk-001';
    const uidStr = (req.query.uid as string) || '0';
    const uid = parseInt(uidStr, 10) || 0;
    const appId = process.env.VITE_AGORA_APP_ID || process.env.AGORA_APP_ID || 'b2fa1f25e8344f67b44a2d29b6f6a100';
    const appCertificate = process.env.AGORA_APP_CERTIFICATE || process.env.VITE_AGORA_APP_CERTIFICATE || 'e3aee5c71eb04f1eb2af6b88a72b9e73';

    if (!appCertificate) {
      return res.json({ token: null, hasCertificate: false, message: 'No App Certificate configured. Trying static key.' });
    }

    const expirationTimeInSeconds = 3600;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      uid,
      RtcRole.PUBLISHER,
      privilegeExpiredTs,
      privilegeExpiredTs
    );

    return res.json({ token, hasCertificate: true, channelName, uid });
  } catch (err: any) {
    console.error('Error generating Agora token:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate token' });
  }
});

// Global Express Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Express Global Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected error occurred on the server.',
  });
});

// Create HTTP server
const server = http.createServer(app);

// Vite or static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`MysteryTalk server (Groq + ElevenLabs) listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
