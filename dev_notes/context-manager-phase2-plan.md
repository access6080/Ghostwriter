# Context Manager - Phase 2 Implementation Plan

## AI Operations Panel

**Goal:** Transform Context Manager into the control center for all AI operations - generation, rewriting, and analysis.

**Timeline:** Weeks 2-3 (10-15 hours)

---

## Overview

Phase 2 adds the **AI Panel** to Context Manager, enabling:

- AI prose generation with live streaming
- Prose rewriting operations (dialogue, pacing, style)
- State change analysis
- Generation history and versioning
- Output comparison tools

This phase moves AI operations **out of** the modal dialog in the main window and **into** the persistent Context Manager window.

---

## Architecture Changes

### Current Flow (Phase 1)

```
Main Window → Modal Dialog → IPC → Main Process → AI Provider
                    ↓ streaming
               Modal Dialog displays chunks
```

### New Flow (Phase 2)

```
Context Manager → AI Panel → IPC → Main Process → AI Provider
                                          ↓ streaming
                  AI Panel displays chunks
                                          ↓ complete
                  Save to main window store
```

**Key Benefit:** Context Manager can remain open across multiple generations, showing history and allowing comparisons.

---

## Components to Build

### 1. AI Panel Component

**File:** `src/features/context-manager/panels/AIPanel.tsx`

**Structure:**

```tsx
<AIPanel>
  <OperationSelector /> {/* Generation | Rewrite | Analysis */}
  <SettingsPanel /> {/* Temperature, max tokens, model */}
  <OutputArea /> {/* Streaming display + history */}
  <ActionButtons /> {/* Generate | Cancel | Apply */}
</AIPanel>
```

**Features:**

- Three operation modes:
  1. **Generation** - Create new prose
  2. **Rewrite** - Modify existing prose
  3. **Analysis** - Extract state changes
- Template selection (inherit from Templates tab)
- Custom prompt input (augment template)
- Real-time streaming output
- Generation history (last 5 results)
- Apply output to scene in main window

**UI Layout:**

```
┌─────────────────────────────────────────────┐
│ [Generation ▼] [Template: Default    ▼]    │
│ ─────────────────────────────────────────── │
│ Temperature: ●───────────── 0.7             │
│ Max Tokens:  [2000        ]                 │
│ ─────────────────────────────────────────── │
│ Additional Prompt (Optional):               │
│ ┌─────────────────────────────────────────┐ │
│ │ Write with vivid sensory details...     │ │
│ └─────────────────────────────────────────┘ │
│ ─────────────────────────────────────────── │
│ Output:                     [History v]      │
│ ┌─────────────────────────────────────────┐ │
│ │ The sun set over the horizon, casting  │ │
│ │ long shadows across the cobblestone... │ │
│ │ ▊                                       │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ [Cancel] [Apply to Scene] [Generate]        │
└─────────────────────────────────────────────┘
```

---

### 2. Generation Queue System

**File:** `electron/ai/generation-queue.ts`

**Purpose:** Manage multiple AI operations, handle cancellation, track progress

**Interface:**

```typescript
interface GenerationJob {
  id: string;
  type: "generation" | "rewrite" | "analysis";
  status: "pending" | "running" | "complete" | "error" | "cancelled";
  projectId: string;
  sceneId: string;
  templateId?: string;
  userPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  startedAt?: string;
  completedAt?: string;
  output?: string;
  error?: string;
}

class GenerationQueue {
  private jobs: Map<string, GenerationJob>;
  private activeJob: string | null;

  enqueue(job: Omit<GenerationJob, "id" | "status">): string;
  cancel(jobId: string): void;
  getJob(jobId: string): GenerationJob | null;
  getHistory(sceneId: string): GenerationJob[];
  clearHistory(): void;
}
```

**Features:**

- FIFO queue for operations
- Single active job at a time
- Cancellation support (AbortController)
- Job history per scene
- Progress tracking

---

### 3. IPC Handlers for AI Operations

**File:** `electron/ipc/context-manager-bridge.ts` (extend existing)

**New Handlers:**

```typescript
// Start generation
ipcMain.handle(
  "context-manager:generate",
  async (
    _event,
    options: {
      projectId: string;
      sceneId: string;
      type: "generation" | "rewrite" | "analysis";
      templateId?: string;
      userPrompt?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ) => {
    const jobId = generationQueue.enqueue({
      ...options,
      status: "pending",
    });

    // Start generation in background
    processGenerationJob(jobId);

    return { success: true, jobId };
  }
);

// Cancel generation
ipcMain.handle(
  "context-manager:cancel-generation",
  async (_event, jobId: string) => {
    generationQueue.cancel(jobId);
    return { success: true };
  }
);

// Get job status
ipcMain.handle("context-manager:get-job", async (_event, jobId: string) => {
  return generationQueue.getJob(jobId);
});

// Get generation history
ipcMain.handle(
  "context-manager:get-history",
  async (_event, sceneId: string) => {
    return generationQueue.getHistory(sceneId);
  }
);

// Apply output to scene (sends to main window)
ipcMain.handle(
  "context-manager:apply-output",
  async (
    _event,
    options: {
      sceneId: string;
      output: string;
    }
  ) => {
    mainWindow.webContents.send("prose-editor:insert-text", {
      sceneId: options.sceneId,
      text: options.output,
    });
    return { success: true };
  }
);
```

**Streaming Events:**

```typescript
// Send progress updates to Context Manager window
sendToContextManager("context-manager:generation-progress", {
  jobId: string,
  chunk: string,
  totalTokens: number,
});

// Send completion
sendToContextManager("context-manager:generation-complete", {
  jobId: string,
  output: string,
});

// Send error
sendToContextManager("context-manager:generation-error", {
  jobId: string,
  error: string,
});
```

---

### 4. Update Generation Workflow

**File:** `electron/ai/generation-workflow.ts`

**Changes:**

- Accept `templateId` parameter
- Use template system instead of `formatContextAsPrompt()`
- Add support for "rewrite" and "analysis" types
- Return structured output for analysis

**New Function:**

```typescript
export async function generateWithTemplate(
  project: GhostFile,
  options: {
    sceneId: string;
    type: "generation" | "rewrite" | "analysis";
    templateId?: string;
    userPrompt?: string;
    temperature?: number;
    maxTokens?: number;
    onProgress?: (chunk: string) => void;
  },
  abortSignal?: AbortSignal
): Promise<string> {
  // Build context
  const context = await buildSceneContext(project, {
    sceneId: options.sceneId,
  });

  // Get template
  const template = options.templateId
    ? getTemplate(options.templateId)
    : getTemplate("prose-generation-default");

  // Compile template
  const templateContext: TemplateContext = {
    scene_name: context.sceneName,
    scene_beat: context.beat,
    // ...rest of context
    user_notes: options.userPrompt,
  };

  const systemPrompt = compileTemplate(template.template, templateContext);

  // Generate with AI provider
  const provider = await getAIProvider();
  return await provider.complete({
    messages: [{ role: "user", content: systemPrompt }],
    temperature: options.temperature,
    maxTokens: options.maxTokens,
    stream: true,
    onChunk: options.onProgress,
    abortSignal,
  });
}
```

---

## UI Components Detail

### OperationSelector

```tsx
interface OperationSelectorProps {
  value: "generation" | "rewrite" | "analysis";
  onChange: (value: string) => void;
}

function OperationSelector({ value, onChange }: OperationSelectorProps) {
  return (
    <div className="flex gap-2">
      <button onClick={() => onChange("generation")}>Generate New</button>
      <button onClick={() => onChange("rewrite")}>Rewrite</button>
      <button onClick={() => onChange("analysis")}>Analyze</button>
    </div>
  );
}
```

### OutputArea with History

```tsx
interface OutputAreaProps {
  currentOutput: string;
  isStreaming: boolean;
  history: GenerationJob[];
  onSelectHistory: (job: GenerationJob) => void;
}

function OutputArea({
  currentOutput,
  isStreaming,
  history,
  onSelectHistory,
}: OutputAreaProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Current output */}
      <div className="flex-1 overflow-auto p-4 font-mono text-sm">
        {currentOutput}
        {isStreaming && <Cursor />}
      </div>

      {/* History dropdown */}
      <HistoryDropdown items={history} onSelect={onSelectHistory} />
    </div>
  );
}
```

### ActionButtons

```tsx
interface ActionButtonsProps {
  isGenerating: boolean;
  hasOutput: boolean;
  onGenerate: () => void;
  onCancel: () => void;
  onApply: () => void;
}

function ActionButtons({
  isGenerating,
  hasOutput,
  onGenerate,
  onCancel,
  onApply,
}: ActionButtonsProps) {
  return (
    <div className="flex justify-end gap-2">
      {isGenerating ? (
        <button onClick={onCancel}>Cancel</button>
      ) : (
        <>
          {hasOutput && <button onClick={onApply}>Apply to Scene</button>}
          <button onClick={onGenerate}>Generate</button>
        </>
      )}
    </div>
  );
}
```

---

## State Management

### AI Panel State

```typescript
interface AIGenerationState {
  operation: "generation" | "rewrite" | "analysis";
  selectedTemplateId: string | null;
  userPrompt: string;
  temperature: number;
  maxTokens: number;

  // Current generation
  activeJobId: string | null;
  isGenerating: boolean;
  currentOutput: string;

  // History
  history: GenerationJob[];
  selectedHistoryItem: GenerationJob | null;
}
```

### Store in React

```tsx
const [state, setState] = useState<AIGenerationState>({
  operation: "generation",
  selectedTemplateId: null,
  userPrompt: "",
  temperature: 0.7,
  maxTokens: 2000,
  activeJobId: null,
  isGenerating: false,
  currentOutput: "",
  history: [],
  selectedHistoryItem: null,
});
```

---

## Integration Points

### 1. Main Window ↔ Context Manager

**Scenario:** User generates prose in Context Manager, wants to apply it to scene

**Flow:**

```
Context Manager: User clicks "Apply to Scene"
    ↓ IPC: context-manager:apply-output
Main Process: Sends to main window
    ↓ Event: prose-editor:insert-text
Main Window: ProseEditor receives event
    ↓ Inserts text into TipTap editor
```

**Main Window Listener:**

```tsx
// In ProseEditor.tsx
useEffect(() => {
  const handleInsertText = (
    _event: any,
    data: { sceneId: string; text: string }
  ) => {
    if (data.sceneId === activeSceneId) {
      editor.commands.insertContent(data.text);
    }
  };

  window.ipcRenderer.on("prose-editor:insert-text", handleInsertText);
  return () =>
    window.ipcRenderer.off("prose-editor:insert-text", handleInsertText);
}, [activeSceneId, editor]);
```

### 2. Template Selection

Templates selected in **Templates tab** should be used in **AI Panel**

**Implementation:**

- AI Panel reads `selectedTemplateId` from Context Manager state
- Show selected template name in AI Panel
- Allow quick template switch from dropdown

---

## Error Handling

### Generation Errors

```tsx
try {
  const result = await window.ghostwriter.contextManager.generate({
    projectId,
    sceneId,
    type: operation,
    templateId: selectedTemplateId,
    userPrompt,
    temperature,
    maxTokens,
  });

  setActiveJobId(result.jobId);
} catch (error) {
  showError("Failed to start generation: " + error.message);
}
```

### Streaming Errors

```tsx
useEffect(() => {
  const unsubscribe = window.ghostwriter.contextManager.onGenerationError(
    (data) => {
      if (data.jobId === activeJobId) {
        setIsGenerating(false);
        showError(data.error);
      }
    }
  );
  return unsubscribe;
}, [activeJobId]);
```

---

## Testing Plan

### Unit Tests

- [ ] GenerationQueue: enqueue, dequeue, cancel
- [ ] Template compilation with user_notes
- [ ] Job status transitions

### Integration Tests

- [ ] Generate prose from Context Manager
- [ ] Cancel generation mid-stream
- [ ] Apply output to scene in main window
- [ ] Switch templates during generation (should use new template for next gen)
- [ ] History persistence across scene changes

### E2E Tests

- [ ] Open Context Manager → Generate → Apply → Verify in main window
- [ ] Generate multiple times → Check history dropdown
- [ ] Cancel generation → Check status
- [ ] Close Context Manager during generation → Verify graceful cancel

---

## Migration Plan

### Remove Old AI Dialog (Optional)

Once Phase 2 is stable, optionally deprecate `AIGenerationPanel.tsx`:

**Option A: Keep Both**

- Keep modal dialog for quick generations
- Use Context Manager for complex workflows
- Users choose their preference

**Option B: Full Migration**

- Remove AIGenerationPanel
- Add "Open in Context Manager" button to prose editor
- All AI operations go through Context Manager

**Recommendation:** Start with Option A, gather feedback, then decide on Option B.

---

## Dependencies

### NPM Packages (Already Installed)

- React, TypeScript
- Framer Motion (for animations)
- Electron IPC

### No New Dependencies

All functionality can be built with existing stack.

---

## Estimated Time

- **AI Panel Component:** 4 hours
- **Generation Queue:** 2 hours
- **IPC Handlers:** 2 hours
- **Update Generation Workflow:** 2 hours
- **Integration with Main Window:** 2 hours
- **Testing & Bug Fixes:** 3 hours

**Total:** 15 hours (spread across 2 weeks)

---

## Success Criteria

Phase 2 is complete when:

- ✅ AI Panel displays with operation selector
- ✅ User can generate prose from Context Manager
- ✅ Streaming output displays in real-time
- ✅ User can cancel generation
- ✅ User can apply output to scene in main window
- ✅ Generation history shows last 5 results
- ✅ Template selection works from AI Panel
- ✅ Custom prompts augment templates
- ✅ Error handling works gracefully
- ✅ No memory leaks in streaming

---

## Next Steps

After Phase 2 completes, move to:

- **Phase 3:** Scene Browser & Quick Context
- **Phase 4:** Custom Templates UI

---

**Ready to implement Phase 2?** Start with AIPanel.tsx component structure! 🚀
