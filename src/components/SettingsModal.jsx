/**
 * SettingsModal Component
 * Allows user to enter Google Gemini API key at runtime (stored in localStorage
 * so the user doesn't have to enter it every time).
 */

import { useState, useEffect, useRef } from 'react';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the modal is visible
 * @param {Function} props.onClose - Called when modal should close
 * @param {Function} props.onSave - Called with the new API key string
 */
const SettingsModal = ({ isOpen, onClose, onSave }) => {
    const [keyInput, setKeyInput] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [saved, setSaved] = useState(false);
    const inputRef = useRef(null);

    // Focus input when modal opens
    useEffect(() => {
        if (isOpen) {
            // Load existing saved key if any
            const savedKey = localStorage.getItem('fl_api_key') || '';
            setKeyInput(savedKey);
            setSaved(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    const handleSave = () => {
        const trimmed = keyInput.trim();
        if (!trimmed || !trimmed.startsWith('AIza')) {
            return; // Gemini keys start with "AIza"
        }
        // Store in localStorage to persist across extension opens
        localStorage.setItem('fl_api_key', trimmed);
        onSave(trimmed);
        setSaved(true);
        setTimeout(() => {
            setSaved(false);
            onClose();
        }, 1200);
    };

    const isValid = keyInput.trim().startsWith('AIza') && keyInput.trim().length > 20;

    if (!isOpen) return null;

    return (
        <div
            className="modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-modal-title"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="modal-box">
                <div className="modal-header">
                    <h2 id="settings-modal-title" className="modal-title">
                        <span aria-hidden="true">⚙</span> Settings
                    </h2>
                    <button
                        id="close-settings-btn"
                        className="modal-close-btn"
                        onClick={onClose}
                        aria-label="Close settings"
                    >
                        ✕
                    </button>
                </div>

                <div className="modal-body">
                    <div className="settings-section">
                        <label htmlFor="api-key-input" className="settings-label">
                            Gemini API Key
                        </label>
                        <p className="settings-hint">
                            Your key is stored locally on your device — never sent anywhere except Google Gemini.
                        </p>
                        <div className="api-key-input-wrapper">
                            <input
                                ref={inputRef}
                                id="api-key-input"
                                type={showKey ? 'text' : 'password'}
                                className={`api-key-input ${isValid ? 'api-key-input--valid' : keyInput ? 'api-key-input--invalid' : ''}`}
                                value={keyInput}
                                onChange={(e) => setKeyInput(e.target.value)}
                                placeholder="AIzaSy..."
                                autoComplete="off"
                                spellCheck={false}
                                onKeyDown={(e) => e.key === 'Enter' && isValid && handleSave()}
                            />
                            <button
                                className="toggle-key-btn"
                                onClick={() => setShowKey((v) => !v)}
                                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                                type="button"
                            >
                                {showKey ? '🙈' : '👁'}
                            </button>
                        </div>
                        {keyInput && !isValid && (
                            <p className="settings-validation-error">
                                Gemini keys must start with "AIza" and be at least 20 characters.
                            </p>
                        )}
                    </div>

                    <div className="settings-section settings-section--info">
                        <p className="settings-info-text">
                            💡 Get your Gemini API key from{' '}
                            <a
                                href="https://aistudio.google.com/app/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="settings-link"
                            >
                                aistudio.google.com/app/apikey
                            </a>
                        </p>
                        <p className="settings-info-text">
                            💡 Alternatively, set <code>VITE_GEMINI_API_KEY</code> in your <code>.env</code> file
                            and restart the dev server.
                        </p>
                    </div>
                </div>

                <div className="modal-footer">
                    <button
                        id="cancel-settings-btn"
                        className="modal-cancel-btn"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        id="save-settings-btn"
                        className={`modal-save-btn ${saved ? 'modal-save-btn--saved' : ''}`}
                        onClick={handleSave}
                        disabled={!isValid}
                        aria-disabled={!isValid}
                    >
                        {saved ? '✓ Saved!' : 'Save Key'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
