var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { buildSceneContext, formatContextAsPrompt } from "./context-builder-DI5y89Bw.js";
class AIGenerationWorkflow {
  constructor(provider, vectorSearch) {
    __publicField(this, "provider");
    __publicField(this, "vectorSearch");
    __publicField(this, "abortController");
    this.provider = provider;
    this.vectorSearch = vectorSearch;
  }
  /**
   * Generate prose for a scene with streaming updates
   * 
   * Performance Notes:
   * - Runs entirely in main process
   * - Sends small chunks via IPC (not large blobs)
   * - Can be cancelled mid-generation
   * - No synchronous operations
   */
  async generateProse(project, options, window) {
    var _a;
    this.abortController = new AbortController();
    if (options.signal) {
      options.signal.addEventListener("abort", () => {
        var _a2;
        (_a2 = this.abortController) == null ? void 0 : _a2.abort();
      });
    }
    try {
      window.webContents.send("ai:generation-progress", {
        status: "searching-lore",
        message: "Searching for relevant lore..."
      });
      let relevantLore = [];
      if (this.vectorSearch && options.beat) {
        try {
          const searchResults = await Promise.race([
            this.vectorSearch(options.beat, 5),
            new Promise(
              (_, reject) => setTimeout(() => reject(new Error("Search timeout")), 5e3)
            )
          ]);
          relevantLore = searchResults.map((result) => ({
            entity: result.entry,
            relevance: result.score
          }));
        } catch (error) {
          console.warn("Lore search failed or timed out:", error);
        }
      }
      if (this.abortController.signal.aborted) {
        return this.handleCancellation();
      }
      window.webContents.send("ai:generation-progress", {
        status: "building-context",
        message: "Building scene context..."
      });
      const context = await buildSceneContext(
        project,
        {
          sceneId: options.sceneId,
          beat: options.beat,
          includeFullHistory: options.includeHistory,
          maxPreviousScenes: 3
        },
        relevantLore
      );
      if (!context) {
        throw new Error("Failed to build scene context");
      }
      if (this.abortController.signal.aborted) {
        return this.handleCancellation();
      }
      const systemPrompt = formatContextAsPrompt(context);
      const userPrompt = options.userPrompt || "Write the scene described above.";
      window.webContents.send("ai:generation-progress", {
        status: "generating",
        message: "Generating prose..."
      });
      let fullProse = "";
      let totalTokens = 0;
      const stream = await this.provider.streamComplete({
        systemPrompt,
        userPrompt,
        temperature: options.temperature ?? 0.8,
        maxTokens: options.maxTokens ?? 2e3
      });
      for await (const chunk of stream) {
        if (this.abortController.signal.aborted) {
          return this.handleCancellation();
        }
        fullProse += chunk.content;
        totalTokens = ((_a = chunk.usage) == null ? void 0 : _a.totalTokens) || totalTokens;
        window.webContents.send("ai:generation-progress", {
          status: "generating",
          chunk: chunk.content,
          totalTokens
        });
        if (fullProse.length % 500 === 0) {
          await new Promise((resolve) => setImmediate(resolve));
        }
      }
      const cost = this.provider.calculateCost(totalTokens);
      window.webContents.send("ai:generation-progress", {
        status: "complete",
        message: "Generation complete",
        totalTokens
      });
      return {
        success: true,
        prose: fullProse,
        totalTokens,
        cost
      };
    } catch (error) {
      console.error("Generation error:", error);
      window.webContents.send("ai:generation-progress", {
        status: "error",
        error: error.message || "Unknown error"
      });
      return {
        success: false,
        error: error.message || "Unknown error"
      };
    } finally {
      this.abortController = void 0;
    }
  }
  /**
   * Cancel ongoing generation
   */
  cancel() {
    var _a;
    (_a = this.abortController) == null ? void 0 : _a.abort();
  }
  handleCancellation() {
    return {
      success: false,
      error: "Generation cancelled by user"
    };
  }
}
async function analyzeStateChanges(prose, provider, context) {
  const analysisPrompt = `
Analyze this prose and identify any state changes for entities:

Prose:
${prose}

Current Entity States:
${JSON.stringify(context.entityStates, null, 2)}

List any state changes that occurred in the prose. Return ONLY valid JSON array:
[
  { "entityId": "character-123", "suggestedState": { "health": "injured" } }
]

If no state changes, return empty array: []
`;
  try {
    const response = await provider.complete({
      systemPrompt: "You are a state tracking assistant. Return only valid JSON.",
      userPrompt: analysisPrompt,
      temperature: 0.3,
      maxTokens: 500
    });
    const json = JSON.parse(response.content);
    return Array.isArray(json) ? json : [];
  } catch (error) {
    console.error("State analysis failed:", error);
    return [];
  }
}
export {
  AIGenerationWorkflow,
  analyzeStateChanges
};
