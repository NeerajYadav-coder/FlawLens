/**
 * Module 4: Formatter
 * Parses and structures the raw LLM response into clean,
 * separated Human Flow and Developer Flow sections.
 */

/**
 * Known section names that Gemini will output (lowercase for comparison).
 */
const KNOWN_SECTIONS = ['human flow', 'developer flow'];

/**
 * Given a raw line from Gemini's output, strips ALL common markdown
 * formatting characters and returns the normalised lowercase text.
 * Handles every known header style:
 *   [Human Flow]         → "human flow"
 *   ## Human Flow        → "human flow"
 *   **Human Flow**       → "human flow"
 *   **[Human Flow]**     → "human flow"
 *   ## **[Human Flow]**  → "human flow"
 */
const getHeaderLabel = (line) => {
    // Strip: [ ] * # : backticks and trim whitespace
    const cleaned = line
        .trim()
        .replace(/[[\]`*#:]/g, '')
        .trim()
        .toLowerCase();
    return KNOWN_SECTIONS.includes(cleaned) ? cleaned : null;
};

/**
 * Parses a section's text into an array of clean bullet point strings.
 * Handles bullet points that start with "-", "*", numbers, or plain lines.
 * @param {string} text - Raw section text
 * @returns {string[]} - Array of cleaned step strings
 */
const parseSteps = (text) => {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        // Strip leading bullet markers
        .map((line) => line.replace(/^[-*•▸→]\s+/, '').replace(/^\d+\.\s+/, '').trim())
        .filter((line) => line.length > 0);
};

/**
 * Extracts a named section from the LLM response using a line-by-line
 * state machine that is immune to Gemini's formatting variations.
 * Strategy: strip ALL formatting from each line and exact-match the
 * section name — no fragile regex needed.
 *
 * @param {string} text        – Full raw response text
 * @param {string} sectionName – e.g. "Human Flow"
 * @returns {string}           – Raw body text of the section
 */
const extractSection = (text, sectionName) => {
    const target = sectionName.toLowerCase();
    const lines = text.split('\n');
    let inSection = false;
    const sectionLines = [];

    for (const line of lines) {
        const label = getHeaderLabel(line);

        if (label !== null) {
            // This line is a known section header
            if (label === target) {
                inSection = true;   // start collecting content
                continue;           // skip the header line itself
            } else if (inSection) {
                break;              // hit a DIFFERENT known section → stop
            }
            continue;               // different section header before ours → skip
        }

        // Regular content line
        if (inSection) {
            sectionLines.push(line);
        }
    }

    return sectionLines.join('\n').trim();
};

/**
 * Main formatter function — parses the raw LLM output into
 * a structured object with humanFlow and developerFlow arrays.
 * @param {string} rawText - Raw AI response text
 * @returns {{ humanFlow: string[], developerFlow: string[], raw: string }}
 */
export const formatResponse = (rawText) => {
    if (!rawText || rawText.trim() === '') {
        return {
            humanFlow: [],
            developerFlow: [],
            raw: '',
            error: 'EMPTY_RESPONSE',
        };
    }

    // DEBUG — open browser DevTools > Console to inspect Gemini's raw output
    console.group('[FlowLens] Raw Gemini Response');
    console.log(rawText);
    console.groupEnd();

    const humanFlowRaw = extractSection(rawText, 'Human Flow');
    const developerFlowRaw = extractSection(rawText, 'Developer Flow');

    console.group('[FlowLens] Parsed Sections');
    console.log('humanFlowRaw:', humanFlowRaw);
    console.log('developerFlowRaw:', developerFlowRaw);
    console.groupEnd();

    // Fallback: if sections not found, try splitting by double newline
    if (!humanFlowRaw && !developerFlowRaw) {
        const halves = rawText.split(/\n{2,}/);
        const midpoint = Math.floor(halves.length / 2);
        return {
            humanFlow: parseSteps(halves.slice(0, midpoint).join('\n')),
            developerFlow: parseSteps(halves.slice(midpoint).join('\n')),
            raw: rawText,
            fallback: true,
        };
    }

    return {
        humanFlow: parseSteps(humanFlowRaw),
        developerFlow: parseSteps(developerFlowRaw),
        raw: rawText,
    };
};

/**
 * Returns a human-readable error message based on error code.
 * @param {string} errorCode - The error code thrown by aiService
 * @returns {{ title: string, description: string, action: string }}
 */
export const getErrorMessage = (errorCode) => {
    const messages = {
        API_KEY_MISSING: {
            title: 'API Key Not Configured',
            description: 'Please add your Gemini API key to the .env file as VITE_GEMINI_API_KEY.',
            action: 'Open .env file and add your key, then restart the dev server.',
        },
        API_KEY_INVALID: {
            title: 'Invalid API Key',
            description: 'Your Gemini API key was rejected. Please check it is correct.',
            action: 'Get your key at aistudio.google.com/app/apikey',
        },
        MODEL_NOT_FOUND: {
            title: 'Model Not Found (404)',
            description: 'The Gemini model "gemini-2.0-flash" was not found. It may have been renamed.',
            action: 'Try updating VITE_GEMINI_MODEL in your .env file.',
        },
        API_RATE_LIMITED: {
            title: 'Rate Limit Reached',
            description: 'Too many requests. Gemini is throttling your API key.',
            action: 'Wait a moment and try again.',
        },
        API_SERVER_ERROR: {
            title: 'Gemini Server Error',
            description: 'Google Gemini servers are experiencing issues.',
            action: 'Try again in a few minutes.',
        },
        CONTENT_BLOCKED: {
            title: 'Content Blocked',
            description: 'Gemini safety filters blocked this code snippet.',
            action: 'Try with a different code snippet.',
        },
        NETWORK_ERROR: {
            title: 'Network Error',
            description: 'Could not reach the Gemini API. Check your internet connection.',
            action: 'Check your connection and try again.',
        },
        EMPTY_RESPONSE: {
            title: 'Empty Response',
            description: 'The AI returned an empty response.',
            action: 'Try again with a different code snippet.',
        },
        NO_CODE_SELECTED: {
            title: 'No Code Selected',
            description: 'Please paste or type some code in the editor first.',
            action: 'Enter code in the editor panel on the left.',
        },
    };

    const found = messages[errorCode];
    if (found) return found;

    // Generic fallback
    return {
        title: 'Analysis Failed',
        description: `An unexpected error occurred: ${errorCode}`,
        action: 'Please try again.',
    };
};
