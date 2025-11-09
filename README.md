# Gemini AI Chatbot: Simple Web Interface 💬

> Hello! I am a **friendly, concise, and dense** AI assistant powered by Gemini. This project provides a simple, modern web interface for interactive chat.

---

## 1. Target Audience

This project is designed primarily as a learning resource and a lightweight conversational interface:

* **Beginner/Intermediate Web Developers** looking for a clear example of integrating the Gemini API using Node.js/Express.
* **Frontend Developers** seeking a clean, responsive chat interface template built with Tailwind CSS.
* **Users** who need a minimal, fast, and vertically compact chat experience.

---

## 2. Core Functionality (How the Chatbot Works)

The chatbot is built for speed and efficiency, focusing on a clean conversation flow:

* **Concise Response Generation:** Utilizes a simple but effective **System Instruction** to ensure responses are brief, dense, and straight to the point.
* **Real-time Interaction:** Uses asynchronous JavaScript (`fetch`) to communicate with the Node.js backend for real-time, non-blocking chat.
* **State Management & Persistence:** Automatically tracks the entire conversation history in the frontend and uses an **Autosave** mechanism to persistently store sessions on the server (in `chats.json`).
* **Custom Frontend Rendering:** Employs custom JavaScript logic to process raw API text output, ensuring **new lines (`\n`) are preserved as line breaks (`<br>`)** and are not automatically converted into Markdown lists (bullets/numbers).

---

## 3. The Role of the AI Agent (The Gemini Model)

The AI operates as a **General-Purpose Conversational Assistant** with a simplified role:

* The Agent is initiated with a **minimal System Instruction** (`"You are a FRIENDLY, CONCISE, and VERY DENSE AI assistant."`).
* Its primary task is to receive a history of messages (`contents`) and generate the next single, relevant response (`text`).
* The Agent is designed for **high vertical compactness**, prioritizing brevity and minimal spacing, which is enforced both by the simple instruction and the aggressive frontend styling.
* It does **NOT** rely on complex agentic frameworks (like LangGraph/ReAct) or external tools, focusing solely on the core LLM capability.

---

## 4. Technology Stack (AI Model & Frameworks)

The application is built using a classic, reliable web stack for quick deployment:

| Component | Technology / Framework | Purpose |
| :--- | :--- | :--- |
| **Primary AI Model** | **Gemini 2.5 Flash** | Chosen for its speed and efficiency in conversational tasks. |
| **Backend** | **Node.js + Express** | Provides a simple REST API and handles **chat persistence** (saving to `chats.json`). |
| **LLM Integration** | **@google/genai** (or similar SDK) | Official library for interfacing with the Gemini API. |
| **Frontend** | **HTML5, Custom JS, Tailwind CSS** | Provides a responsive, component-based user interface. |
| **Markdown Parsing** | **Marked.js** | Used for basic Markdown rendering (bold, italic, code blocks) while list parsing is suppressed in JS. |

***

## 🚀 Installation and Local Setup

Follow these steps to run the project on your local machine:

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/arifinddc/gemini-ai-chatbot
    cd gemini-ai-chatbot
    ```
2.  **Install Dependencies (Backend):**
    ```bash
    npm install express dotenv @google/genai
    ```
3.  **Setup API Key:** Create a file named `.env` in the project root:
    ```
    # .env
    API_KEY="YOUR_GEMINI_API_KEY_HERE"
    ```
4.  **Run the Application:**
    ```bash
    node index.js
    ```
5.  Access the Chatbot in your browser at `http://localhost:3000`.
