// script.js - Logic for API Consumption

const chatMessages = document.getElementById('chat-messages');
const inputForm = document.getElementById('input-form');
const userInput = document.getElementById('user-input');

// ⚠️ IMPORTANT: Set this to the correct URL of your Spring Boot API
const API_URL = 'http://localhost:8080/api/chat'; 

/**
 * Creates and appends a message bubble to the chat.
 */
function appendMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll
    return messageDiv;
}

/**
 * Adds a loading indicator while waiting for the AI response.
 */
function addLoadingIndicator() {
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'bot-message');
    loadingDiv.innerHTML = `
        <div class="loading-dot"></div>
        <div class="loading-dot"></div>
        <div class="loading-dot"></div>
        <span style="margin-left: 5px;">AI is thinking...</span>
    `;
    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return loadingDiv;
}

/**
 * Handles the form submission event.
 */
inputForm.addEventListener('submit', async (e) => {
    e.preventDefault(); 

    const userQuestion = userInput.value.trim();
    if (!userQuestion) return; 

    // 1. Show user message and clear input
    appendMessage(userQuestion, 'user');
    userInput.value = '';
    
    // 2. Show loading state
    const loadingIndicator = addLoadingIndicator();

    try {
        // 3. POST request to the Spring Boot backend
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            // Matches the backend's expected JSON payload: {"question": "..."}
            body: JSON.stringify({ question: userQuestion }),
        });

        if (!response.ok) {
            // Read error response if available for better debugging
            const errorText = await response.text(); 
            throw new Error(`Server returned status ${response.status}. Details: ${errorText.substring(0, 50)}...`);
        }

        // The backend returns: {"answer": "..."}
        const data = await response.json();
        const botAnswer = data.answer || 'I received a response, but it was empty.';

        // 4. Update the loading indicator with the final answer
        loadingIndicator.textContent = botAnswer;
        loadingIndicator.innerHTML = botAnswer; // Use innerHTML to ensure any hidden loading elements are cleared

    } catch (error) {
        console.error('Error fetching chat response:', error);
        // 4. Display a clear error message in the chat
        loadingIndicator.innerHTML = `
            <span style="color: #a30000; font-weight: 500;">❌ Connection Error:</span>
            <span style="font-size: 0.9em; margin-top: 5px; display: block;">${error.message}</span>
            <span style="font-size: 0.8em; margin-top: 5px; display: block; color: #555;">Check your Spring Boot console for stack trace details.</span>
        `;
        loadingIndicator.style.backgroundColor = '#f8d7da'; // Light red background
        loadingIndicator.style.color = '#721c24'; // Dark red text
        loadingIndicator.style.border = '1px solid #f5c6cb';
    } finally {
        chatMessages.scrollTop = chatMessages.scrollHeight; 
        userInput.focus(); 
    }
});