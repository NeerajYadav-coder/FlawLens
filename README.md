# FlowLens (Web) 🔍

**FlowLens** is a sophisticated code visualization and explanation tool that transforms complex logic into intuitive "Flows." Whether you're a developer trying to debug a complex function or a non-technical stakeholder needing a high-level summary, FlowLens bridges the gap with AI-driven insights.

![FlowLens UI](https://raw.githubusercontent.com/user-attachments/assets/placeholder) <!-- Replace with actual screenshot when available -->

## ✨ Features

- **Dual-Perspective Analysis**:
  - **Human Flow**: Translates code into plain English for logical understanding.
  - **Developer Flow**: Technical breakdown including function signatures and implementation details.
- **Modern UI/UX**: A sleek, premium interface with smooth animations and responsive design.
- **Zero Persistence**: Your code and API keys are processed in-session, ensuring privacy and security.
- **Embedded Editor**: Full-featured code editor for manual input and testing.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Google Gemini API Key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/Flowlens.git
   cd Flowlens
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment (Optional):
   Create a `.env` file in the root:
   ```env
   VITE_GEMINI_API_KEY=your_api_key_here
   ```
   *Note: You can also enter the key directly in the web UI settings.*

4. Run Development Server:
   ```bash
   npm run dev
   ```

## 🛠️ Tech Stack

- **Core**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **AI Engine**: Google Gemini 2.0 Flash
- **Styling**: Vanilla CSS (Custom System)

## 📦 Project Structure

- `src/components`: UI components (Toolbar, Editor, FlowPanel).
- `src/hooks`: Custom hooks for state management and AI orchestration.
- `src/services`: API integration layers.
- `src/index.css`: Comprehensive design system.

---
<p align="center">CreatedBYNJ5.0</p>

