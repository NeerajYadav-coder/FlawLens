/**
 * CodeEditor Component
 * The left panel — code input area with line numbers and syntax feel.
 * Provides a textarea-based code editor with character/line count.
 */

import { useRef, useCallback } from 'react';

/**
 * @param {Object} props
 * @param {string} props.value - Current code string
 * @param {Function} props.onChange - Called when code changes
 * @param {boolean} props.isLoading - Disables editor during analysis
 */
const CodeEditor = ({ value, onChange, isLoading }) => {
    const textareaRef = useRef(null);

    const lineCount = value ? value.split('\n').length : 1;
    const charCount = value ? value.length : 0;

    /**
     * Handle paste events — auto-focuses and marks text as selected
     */
    const handleKeyDown = useCallback(
        (e) => {
            // Allow Tab key to insert spaces instead of switching focus
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = e.target.selectionStart;
                const end = e.target.selectionEnd;
                const newValue = value.substring(0, start) + '  ' + value.substring(end);
                onChange(newValue);
                // Restore cursor position after React re-renders
                requestAnimationFrame(() => {
                    if (textareaRef.current) {
                        textareaRef.current.selectionStart = start + 2;
                        textareaRef.current.selectionEnd = start + 2;
                    }
                });
            }
        },
        [value, onChange]
    );

    const handleClear = useCallback(() => {
        onChange('');
        textareaRef.current?.focus();
    }, [onChange]);

    return (
        <div className="code-editor-wrapper">
            {/* Editor Header */}
            <div className="editor-header">
                <div className="editor-header-left">
                    <div className="editor-dots">
                        <span className="dot dot-red"></span>
                        <span className="dot dot-yellow"></span>
                        <span className="dot dot-green"></span>
                    </div>
                    <span className="editor-label">Code Input</span>
                </div>
                <div className="editor-header-right">
                    <span className="editor-meta">
                        {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {charCount} chars
                    </span>
                    {value && (
                        <button
                            id="clear-code-btn"
                            className="clear-btn"
                            onClick={handleClear}
                            title="Clear code"
                            disabled={isLoading}
                        >
                            ✕ Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Line Numbers + Textarea */}
            <div className="editor-body">
                <div className="line-numbers" aria-hidden="true">
                    {Array.from({ length: lineCount }, (_, i) => (
                        <span key={i + 1} className="line-number">
                            {i + 1}
                        </span>
                    ))}
                </div>
                <textarea
                    ref={textareaRef}
                    id="code-textarea"
                    className="code-textarea"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`// Paste or type your code here...\n\n// Example:\nasync function fetchUser(id) {\n  const res = await fetch(\`/api/users/\${id}\`);\n  const data = await res.json();\n  return data;\n}`}
                    spellCheck={false}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    disabled={isLoading}
                    aria-label="Code input area"
                    aria-describedby="code-input-hint"
                />
            </div>

            {/* Hint text */}
            <p id="code-input-hint" className="sr-only">
                Paste or type any code snippet. Press Tab to indent. Then click Explain Flow to analyze.
            </p>
        </div>
    );
};

export default CodeEditor;
