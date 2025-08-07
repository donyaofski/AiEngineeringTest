// Donya's Cloudflare Worker
// Purpose: Handle travel itinerary requests using an LLM and Firestore

import { Hono } from 'hono';
import { nanoid } from 'nanoid';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const app = new Hono();

// -- Firebase Initialization --
let firestoreReady = false;
function setupFirestore() {
  if (firestoreReady) return;

  initializeApp({
    credential: cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });

  firestoreReady = true;
}

// -- Environment Config --
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID;
const FIREBASE_CLIENT_EMAIL = process.env.FIREBASE_CLIENT_EMAIL;
const FIREBASE_PRIVATE_KEY = process.env.FIREBASE_PRIVATE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const THEIR_API_KEY = process.env.THEIR_API_KEY;

// -- Endpoint: Generate Itinerary --
app.post('/generate', async (context) => {
  app.get('/', (context) => context.text('Hello from AI Itinerary Worker!'));

  const { destination, durationDays } = await context.req.json();
  const requestId = nanoid();

  setupFirestore();
  const db = getFirestore();

  // Store initial job in Firestore
  await db.collection('itineraries').doc(requestId).set({
    status: 'processing',
    destination,
    durationDays,
    createdAt: Timestamp.now(),
    completedAt: null,
    itinerary: [],
    error: null,
  });

  // Respond quickly with tracking ID
  context.status(202);
  context.json({ jobId: requestId });

  // Generate itinerary in background
  handleBackgroundItinerary(db, destination, durationDays, requestId);
});

async function handleBackgroundItinerary(db, place, days, jobId) {
  try {
    const promptMsg = `Plan a ${days}-day trip to ${place}. For each day, give a theme and list 3 time-based activities (morning, afternoon, evening). Reply in JSON.`;

    const llmResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${THEIR_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: 'You are a helpful travel assistant. Return only valid JSON.' },
          { role: 'user', content: promptMsg },
        ],
        temperature: 0.6,
      }),
    });

    const raw = await llmResponse.json();
    const parsed = JSON.parse(raw.choices[0].message.content);

    await db.collection('itineraries').doc(jobId).update({
      status: 'completed',
      itinerary: parsed,
      completedAt: Timestamp.now(),
    });
  } catch (error) {
    await db.collection('itineraries').doc(jobId).update({
      status: 'failed',
      error: error.message,
      completedAt: Timestamp.now(),
    });
  }
}

export default app.fetch;
