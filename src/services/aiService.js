/**
 * Module 3: AI Service — Google Gemini API
 * Handles all communication with the Gemini generative AI API.
 * Priority: localStorage key (set via Settings) > .env VITE_GEMINI_API_KEY
 *
 * Gemini REST endpoint (no SDK needed):
 * POST https://generativelanguage.googleapis.com/v1/models/{model}:generateContent?key=API_KEY
 */

/**
 * Returns the correct Gemini API base URL.
 * All current models (gemini-2.x, gemini-2.5.x, gemini-3.x) use v1.
 * Older gemini-1.x models used v1beta but those are no longer available.
 */
const getBaseUrl = () =>
    'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Resolves the API key with priority:
 * 1. localStorage (user set via UI Settings modal)
 * 2. .env VITE_GEMINI_API_KEY environment variable
 */
const getApiKey = () => {
    const localKey =
        typeof localStorage !== 'undefined'
            ? localStorage.getItem('fl_api_key')
            : null;
    if (localKey && localKey.trim()) return localKey.trim();
    return import.meta.env.VITE_GEMINI_API_KEY || '';
};

const getModel = () =>
    import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash';

/**
 * Checks whether an API key is configured.
 * Gemini keys start with "AIza" and are 39 characters long.
 * @returns {boolean}
 */
export const hasApiKey = () => {
    const key = getApiKey();
    return Boolean(
        key &&
        key !== 'your_gemini_api_key_here' &&
        key.trim().length > 10
    );
};

/**
 * Builds the structured prompt for FlowLens analysis.
 * @param {string} code - The code snippet to analyze
 * @returns {string}
 */
const buildPrompt = (code) => `Explain this code as part of a complete system flow.

CRITICAL RULES (MUST FOLLOW):
1. ALWAYS start from a user action (e.g., user clicks button)
2. Show how the system begins from that action
3. Clearly show where THIS code runs in that flow
4. Continue the flow step-by-step until final result is shown to user
5. Every single step MUST use the literal arrow character (→) to show movement
6. Format every step as a chain: action → reaction → result
7. Keep steps short and simple (max 12–15 words)
8. DO NOT explain line-by-line
9. DO NOT write like documentation
10. DO NOT start directly from code — always start from user
11. Both sections MUST be included — do not skip either one
12. Step count should match code complexity — use as many steps as needed

FLOW STRUCTURE TO FOLLOW:
User → System trigger → This code runs → API/logic → Response → Final output to user

Output format — use EXACTLY these two headers, nothing else:

[Human Flow]
- Very simple language, storytelling style
- Every step MUST be a chain using arrows (→)
- Non-technical person should understand

[Developer Flow]
- Same flow but slightly technical
- Every step MUST be a chain using arrows (→)
- Mention function names and key steps (call, send, get, return)

Code:
\`\`\`
${code}
\`\`\``;

/**
 * Sends the code to Gemini and returns the raw response text.
 * @param {string} code - The selected code to analyze
 * @returns {Promise<string>} - The raw AI response text
 * @throws {Error} - Classified error code string
 */
export const analyzeCode = async (code) => {
    const apiKey = getApiKey();

    // Guard: key must exist and not be placeholder
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
        throw new Error('API_KEY_MISSING');
    }

    const model = getModel();
    const prompt = buildPrompt(code);

    const url = `${getBaseUrl()}/${model}:generateContent?key=${apiKey}`;

    console.log(`[FlowLens] Requesting: ${url.split('?')[0]}`);

    let response;
    try {
        response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: prompt }],
                    },
                ],
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 3000,
                    topP: 0.85,
                },
                safetySettings: [
                    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                ],
            }),
        });
    } catch (networkError) {
        throw new Error('NETWORK_ERROR');
    }

    // Handle non-OK HTTP responses
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const statusCode = response.status;
        const apiMessage = errorData?.error?.message || JSON.stringify(errorData);

        // Always log the full error so it's visible in browser console
        console.error(`[FlowLens] Gemini API error ${statusCode}:`, errorData);

        if (statusCode === 400) throw new Error(`API_BAD_REQUEST: ${apiMessage}`);
        if (statusCode === 401 || statusCode === 403) throw new Error('API_KEY_INVALID');
        if (statusCode === 404) throw new Error('MODEL_NOT_FOUND');
        if (statusCode === 429) throw new Error(`API_RATE_LIMITED: ${apiMessage}`);
        if (statusCode >= 500) throw new Error('API_SERVER_ERROR');

        throw new Error(`API_ERROR_${statusCode}: ${apiMessage || 'Unknown error'}`);
    }

    const data = await response.json();

    // Extract text from Gemini's response structure
    const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!text.trim()) {
        // Check if blocked by safety filters
        const blockReason = data?.candidates?.[0]?.finishReason;
        if (blockReason === 'SAFETY') throw new Error('CONTENT_BLOCKED');
        throw new Error('EMPTY_RESPONSE');
    }

    return text;
};
