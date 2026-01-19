# Ghostwriter

**A Local-First, AI-Assisted "IDE for Authors"**

Ghostwriter is a desktop application conceptualized as an Integrated Development Environment (IDE) for fiction writing. It treats a novel not just as text, but as a stateful simulation. Designed to solve common AI writing issues like amnesia, inconsistency, and generic prose, Ghostwriter decouples **Memory** from **Style**, allowing authors to maintain strict control over continuity while leveraging AI for prose generation.

## 🧠 Core Philosophy

### The "Director" Model

- **User as Director**: You provide the beats, outline, and creative direction.
- **AI as Actor**: The AI performs the prose based on your strict instructions. It does not invent plot; it executes your vision.

### State Tracking

Unlike standard chatbots that lose context, Ghostwriter tracks the **World State** (Health, Inventory, Location, Relationships) chronologically.

- _Example_: If a character breaks their leg in Chapter 3, the system ensures the AI remembers the limp in Chapter 10.

## 🏗 Architecture

### "Split-Brain" AI System

Ghostwriter uses two specialized models simultaneously to achieve high-fidelity results:

1.  **The Librarian (Context Engine)**:
    - **Role**: Retrieval & Continuity.
    - **Model**: Gemini 2.5 Pro (Large Context Window).
    - **Function**: Reads your entire manuscript and "Lore Bible" to retrieve facts, check continuity, and track world state.
2.  **The Ghostwriter (Prose Engine)**:
    - **Role**: Stylistic Execution.
    - **Model**: GPT-4o / Claude 3.5 Sonnet.
    - **Function**: Receives a specific "Context Packet" from the Librarian and writes the scene with high stylistic fidelity.

### Technical Stack

- **Frontend/Runtime**: Electron, React, TypeScript, Vite.
- **AI Orchestration**: LangGraph.
- **Database**: LanceDB (Vector Store), JSON (Manifests).
- **Local-First**:
  - **The `.ghost` File**: A single JSON file containing the manuscript, beats, and logic.
  - **Vector Store**: AI memory (embeddings) is stored locally on your machine for privacy and speed.

## ✨ Key Features

- **Two-Dial Control**:
  - **Context Packages**: Control _what_ the AI knows (e.g., "Fight Mode" retrieves weapon stats).
  - **Prompt Presets**: Control _how_ the AI writes (e.g., "Noir Voice," "Dream Logic").
- **The Temporal Codex**: A dynamic knowledge graph that updates as the story progresses.
- **Atomic Scenes**: Structure your book as `Book > Act > Chapter > Scene`. The AI generates one scene at a time for maximum quality, while the UI stitches them for seamless reading.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn

### Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd ghostwriter
npm install
```

### Development

To start the development server (runs the React renderer and Electron main process):

```bash
npm run dev
```

### Build

To build the application for production (bundles renderer, main process, and creates installers):

```bash
npm run build
```

Artifacts will be generated in the `release/` directory.

### Preview

To preview the production build of the renderer locally:

```bash
npm run preview
```
