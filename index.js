// index.js

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs'; 

const app = express();

// Initialize the GoogleGenAI instance
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash"; 
const CHATS_FILE = 'chats.json'; 

// --- SIMPLE SYSTEM INSTRUCTION ---
const SYSTEM_INSTRUCTION = "You are a FRIENDLY, CONCISE, and **VERY DENSE** AI assistant.";

// --- UTILITY FOR DATA PERSISTENCE (DB Simulation) ---

function readChats() {
    try {
        if (!fs.existsSync(CHATS_FILE)) {
            return {};
        }
        const data = fs.readFileSync(CHATS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading chats.json:', error.message);
        return {};
    }
}

function writeChats(chats) {
    try {
        fs.writeFileSync(CHATS_FILE, JSON.stringify(chats, null, 4), 'utf8');
    } catch (error) {
        console.error('Error writing to chats.json:', error.message);
    }
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

// --- CHAT ENDPOINT ---
app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if (!Array.isArray(conversation)) {
            throw new Error('Conversation history must be an array!');
        }

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: contents,
            config: { 
                systemInstruction: SYSTEM_INSTRUCTION 
            }
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error('API Error:', e.message);
        res.status(500).json({ error: 'Server Internal Error: ' + e.message });
    }
});

// --- AUTOSAVE ENDPOINT (/api/save) ---
app.post('/api/save', (req, res) => {
    const { sessionId, conversation } = req.body;

    if (!sessionId || !Array.isArray(conversation)) {
        return res.status(400).json({ error: 'Missing sessionId or invalid conversation format.' });
    }

    try {
        const allChats = readChats();
        allChats[sessionId] = conversation;
        writeChats(allChats);

        console.log(`[Autosave] Session ${sessionId} saved successfully. Total sessions: ${Object.keys(allChats).length}`);
        res.status(200).json({ message: 'Chat history saved successfully.' });
    } catch (e) {
        console.error('Autosave Error:', e.message);
        res.status(500).json({ error: 'Autosave failed: ' + e.message });
    }
});