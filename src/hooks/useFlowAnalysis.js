/**
 * Module 1 & 2: Command Handler + Code Extractor Hook
 * Custom React hook that orchestrates the full flow analysis pipeline:
 * 1. Validates input code
 * 2. Calls the AI service
 * 3. Formats the response
 * 4. Manages state (loading, error, results)
 */

import { useState, useCallback } from 'react';
import { analyzeCode } from '../services/aiService';
import { formatResponse, getErrorMessage } from '../services/formatter';

/**
 * @typedef {Object} FlowResult
 * @property {string[]} humanFlow - Array of human-readable flow steps
 * @property {string[]} developerFlow - Array of developer-focused flow steps
 * @property {string} raw - Raw LLM response text
 */

/**
 * @typedef {Object} UseFlowAnalysisReturn
 * @property {FlowResult|null} result - The parsed flow analysis result
 * @property {boolean} isLoading - Whether analysis is in progress
 * @property {object|null} error - Error details object or null
 * @property {Function} analyze - Function to trigger analysis with code string
 * @property {Function} reset - Clears current result and error state
 */

/**
 * useFlowAnalysis hook — the central orchestrator of the FlowLens pipeline.
 * @returns {UseFlowAnalysisReturn}
 */
export const useFlowAnalysis = () => {
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Runs the full analysis pipeline on the provided code string.
     * @param {string} code - Code to analyze
     */
    const analyze = useCallback(async (code) => {
        // Guard: ensure code is not empty
        const trimmedCode = (code || '').trim();
        if (!trimmedCode) {
            setError(getErrorMessage('NO_CODE_SELECTED'));
            setResult(null);
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            // Step 1: Send to AI service
            const rawResponse = await analyzeCode(trimmedCode);

            // Step 2: Parse and format the response
            const formatted = formatResponse(rawResponse);

            // Step 3: Check if we got meaningful output
            if (formatted.humanFlow.length === 0 && formatted.developerFlow.length === 0) {
                setError(getErrorMessage('EMPTY_RESPONSE'));
            } else {
                setResult(formatted);
            }
        } catch (err) {
            // Extract code (before colon) and optional detail (after colon)
            const [errorCode, ...rest] = (err.message || 'UNKNOWN_ERROR').split(':');
            const detail = rest.join(':').trim(); // the actual API message if any
            const errorMsg = getErrorMessage(errorCode.trim());
            // Append the raw API detail so user can see exactly what Google said
            if (detail) {
                errorMsg.detail = detail;
            }
            setError(errorMsg);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Resets both result and error states.
     */
    const reset = useCallback(() => {
        setResult(null);
        setError(null);
    }, []);

    return { result, isLoading, error, analyze, reset };
};
