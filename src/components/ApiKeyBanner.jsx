/**
 * ApiKeyBanner Component
 * Shows a dismissible banner warning when the API key is not configured.
 * Guides the user to set up their key in the Settings modal.
 */

import { useState } from 'react';

/**
 * @param {Object} props
 * @param {boolean} props.show - Whether to show the banner
 * @param {Function} props.onOpenSettings - Opens the settings modal
 */
const ApiKeyBanner = ({ show, onOpenSettings }) => {
    const [dismissed, setDismissed] = useState(false);

    if (!show || dismissed) return null;

    return (
        <div className="api-key-banner" role="alert" aria-live="polite">
            <span className="banner-icon" aria-hidden="true">🔑</span>
            <div className="banner-text">
                <strong>API Key Required:</strong> Add your Gemini API key to start analyzing code.
            </div>
            <button
                id="configure-api-key-btn"
                className="banner-btn"
                onClick={onOpenSettings}
                aria-label="Open settings to configure API key"
            >
                Configure Key
            </button>
            <button
                id="dismiss-banner-btn"
                className="banner-dismiss"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss this warning"
            >
                ✕
            </button>
        </div>
    );
};

export default ApiKeyBanner;
