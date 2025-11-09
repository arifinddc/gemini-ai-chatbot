// public/scripts.js

const API_URL = '/api/chat';
const SAVE_URL = '/api/save'; 

const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const chatArea = document.getElementById('chatArea');

const conversationHistory = [];

let currentSessionId = '';

// --- UTILITY FUNCTIONS ---

function uuidv4() {
  return 'xxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function startNewSession() {
    currentSessionId = uuidv4();
    console.log(`New session started: ${currentSessionId}`);
}

function autoSaveChat() {
    fetch(SAVE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            sessionId: currentSessionId,
            conversation: conversationHistory,
        }),
    })
    .then(response => {
        if (!response.ok) {
            console.error('Autosave failed:', response.status);
        }
    })
    .catch(error => console.error('Autosave network error:', error));
}


// Simplified logic: Check for code blocks or formatting marks (like headers)
function isSimpleText(text) {
    const cleanText = text.trim();
    // If it contains a code block, header, or HTML, it's NOT simple text.
    if (cleanText.includes('```') || cleanText.includes('#') || cleanText.includes('<')) {
        return false;
    }
    return true; 
}


/**
 * Creates and appends a new message bubble to the chat area.
 */
function appendMessage(role, text, id = null, forceRawText = false) { 
    const messageWrapper = document.createElement('div');
    const messageBubble = document.createElement('div');
    
    messageBubble.classList.add('p-3', 'max-w-xs', 'md:max-w-md', 'break-words', 'shadow-md');

    if (role === 'user') {
        messageBubble.textContent = text;
        messageWrapper.classList.add('flex', 'justify-end');
        messageBubble.classList.add('user-message');
    } else {
        let cleanText = text.trim(); 
        
        if (forceRawText || isSimpleText(cleanText)) {
            // For simple text or error messages, just set textContent
            messageBubble.textContent = cleanText;
        } else {
            // For complex responses (code, bold, new lines, etc.)
            
            // Step 1: Replace all list markers (*, -, 1., etc.) with an empty string 
            // This prevents marked.js from creating <ul>/<li> elements.
            cleanText = cleanText.replace(/(\n|^)\s*([*-]|\d+\.)\s/g, '\n');
            
            // Step 2: Manually convert remaining single newlines (\n) to <br> 
            // to ensure items break line, instead of being merged into one paragraph.
            // (We keep marked.parse for bold and code block processing)
            const html = marked.parse(cleanText);

            // Marked.js still wraps in <p> if it doesn't see block-level elements. 
            // We use a regex to replace <p> with <br> inside the HTML structure if needed, 
            // but the main issue is the new lines.

            // The best way to handle non-list newlines without bullets is often 
            // to process them before marked.parse, or use a custom renderer.
            
            // If the content is NOT a code block, manually convert \n to <br> 
            if (!cleanText.includes('```')) {
                 messageBubble.innerHTML = cleanText.replace(/\n/g, '<br>');
            } else {
                 // If it is a code block, rely on marked.parse
                 messageBubble.innerHTML = marked.parse(cleanText);
            }
            
            messageBubble.classList.add('whitespace-pre-wrap'); 
        }

        messageWrapper.classList.add('flex', 'justify-start');
        messageBubble.classList.add('model-message');
    }

    if (id) {
        messageWrapper.id = id;
    }

    messageWrapper.appendChild(messageBubble);
    chatArea.appendChild(messageWrapper);
    
    chatArea.scrollTop = chatArea.scrollHeight;
}

function showLoading() {
    const loadingWrapper = document.createElement('div');
    loadingWrapper.id = 'loadingIndicator';
    loadingWrapper.classList.add('flex', 'justify-start');
    
    const loadingBubble = document.createElement('div');
    loadingBubble.classList.add('model-message', 'p-3');

    const dotPulse = document.createElement('div');
    dotPulse.classList.add('dot-pulse');
    
    dotPulse.textContent = 'Thinking...'; 
    
    loadingBubble.appendChild(dotPulse);
    loadingWrapper.appendChild(loadingBubble);
    chatArea.appendChild(loadingWrapper);
    chatArea.scrollTop = chatArea.scrollHeight;
}

function removeLoading() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    if (loadingIndicator) {
        loadingIndicator.remove();
    }
}

// --- MAIN FORM SUBMISSION HANDLER ---

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userText = userInput.value.trim();
    if (!userText) return;

    appendMessage('user', userText);
    conversationHistory.push({ role: 'user', text: userText });

    userInput.value = '';
    userInput.disabled = true;
    sendButton.disabled = true;

    showLoading();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                conversation: conversationHistory,
            }), 
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Server returned a non-JSON error.' }));
            
            if (response.status === 500) {
                 throw new Error(`Server Internal Error (500). Check .env file (API_KEY) and index.js server console. Message: ${errorData.error}`);
            }
            throw new Error(errorData.error || `HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        const modelText = data.result;

        if (!modelText) {
            throw new Error("Sorry, no response was received from the AI.");
        }

        removeLoading();
        // Normal model response uses the list detection and isSimpleText logic
        appendMessage('model', modelText, null, false); 
        
        conversationHistory.push({ role: 'model', text: modelText });

        autoSaveChat();

    } catch (error) {
        console.error('Fetch/Network Error:', error);
        
        removeLoading();
        conversationHistory.pop(); 

        let displayError;

        if (error instanceof TypeError && error.message.includes('fetch')) {
             displayError = '🚨 Connection/Network Error. ENSURE THE SERVER (index.js) IS RUNNING at http://localhost:3000.';
        } else if (error.message.includes('500')) {
             displayError = error.message; 
        } else {
             displayError = `🚨 An Unexpected Error Occurred: ${error.message}`;
        }
        
        // Error messages are forced to raw text
        appendMessage('model', displayError, null, true);
        
    } finally {
        userInput.disabled = false;
        sendButton.disabled = false;
        userInput.focus();
    }
});

// --- INITIALIZATION ---
startNewSession(); 

const initialMessageText = 'Hello! I am a chatbot powered by Gemini. Please start your conversation.'; 
appendMessage('model', initialMessageText, null, true);