import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/ai` : 'http://localhost:5003/api/ai';

/**
 * Sends a prompt to the CareerEdge AI backend and returns the generated content.
 * 
 * @param {string} prompt - The user prompt to process
 * @param {string} [context] - Optional context to provide to the AI
 * @returns {Promise<string>} - The AI generated response
 * @throws {Error} - Throws error with descriptive message if the request fails
 */
export const askAI = async (prompt, context = '', userData = null, stage = '1') => {
  if (!prompt && !context) {
    throw new Error('Prompt or context is required to generate AI content.');
  }

  try {
    const response = await axios.post(API_URL, {
      prompt,
      context,
      userData,
      stage
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // IMPORTANT: Backend returns { success, response }
    if (response.data && response.data.success) {
      return response.data.response;
    } else {
      console.error("[AI Error]:", response.data);
      throw new Error(response.data.message || 'AI failed to generate a valid response.');
    }

  } catch (error) {
    console.error('Error calling CareerEdge AI:', error);

    const errorMessage = error.response?.data?.message
      || error.response?.data?.error
      || error.message
      || 'Could not connect to the CareerEdge AI service.';

    throw new Error(errorMessage);
  }
};
