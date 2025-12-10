# AI-Powered Writing Assistance - User Guide

## Quick Start

### Generating Prose for a Scene

1. **Open a Scene** in the prose editor
2. **Hover near the top** of the editor to reveal the toolbar
3. **Click the "Generate" button** (sparkle icon) or press `Cmd+G`
4. **Configure generation settings:**
   - Review the scene beat (automatically loaded)
   - Add custom instructions (optional)
   - Adjust creativity slider (0.0 = precise, 1.0 = creative)
5. **Click "Generate"** and watch the prose stream in real-time
6. **Review the results:**
   - Click "Insert Into Scene" to add the prose
   - Click "Regenerate" to try again with different settings
   - Click "Discard" to close without inserting

### Cancelling Generation

- Click the **"Cancel" button** at any time during generation
- Generation stops immediately and cleans up resources
- You can start a new generation right away

### Tips for Best Results

**Scene Beats:**

- Write clear, specific scene beats
- Include character names and key actions
- Mention important locations or objects
- The AI uses the beat to search for relevant lore

**Custom Instructions:**

- Be specific about what you want
- Examples:
  - "Focus on dialogue between John and Mary"
  - "Include a tense action sequence"
  - "Describe the forest in vivid detail"
  - "Write from Mary's point of view"

**Creativity Slider:**

- **0.0-0.3:** Precise, factual, stays close to the beat
- **0.4-0.6:** Balanced creativity and consistency (recommended)
- **0.7-1.0:** Highly creative, may deviate from beat

**Context Awareness:**

- The AI automatically includes:
  - Entity states from the timeline (character health, item locations, etc.)
  - Relevant lore from your Codex (characters, locations, items)
  - Previous scenes for continuity
  - Hierarchical context (book/act/chapter/scene)

## Features

### Real-Time Streaming

- See prose appear word-by-word as it's generated
- No waiting for the entire response
- Visual progress indicators show what's happening

### Context-Aware Generation

- **Entity States:** AI knows character health, item locations, etc.
- **Lore Integration:** Searches your Codex for relevant entries
- **Continuity:** Includes previous scene context
- **Hierarchy:** Understands book/act/chapter structure

### Regeneration

- Don't like the result? Click "Regenerate"
- Adjust settings and try again
- No limit on regenerations

### Token Usage Tracking

- See token count in real-time during generation
- Track total usage and costs in Settings → AI

## Advanced Usage

### Temperature Control

The creativity slider controls "temperature" (0.0-1.0):

```
0.0 ──────────── 0.5 ──────────── 1.0
Precise      Balanced      Creative
```

**Use cases:**

- **0.3 or lower:** Technical writing, factual descriptions, consistency
- **0.5-0.7:** General fiction, balanced creativity (most common)
- **0.8 or higher:** Experimental, poetic, highly creative prose

### Custom Prompts

You can guide the AI with specific instructions:

**Good prompts:**

- "Write a tense dialogue where John reveals his secret"
- "Describe the battle from the perspective of a soldier"
- "Focus on Mary's internal thoughts and emotions"
- "Include vivid sensory details of the marketplace"

**Avoid:**

- Vague requests ("make it good")
- Contradicting the scene beat
- Requesting massive changes to the story

### Working with Generated Prose

**After insertion:**

1. Edit the prose as needed in the editor
2. Changes auto-save every 3 seconds
3. Word count updates automatically
4. Continue writing from where the AI left off

**Combining AI and manual writing:**

- Generate a rough draft with AI
- Edit and refine manually
- Generate specific sections (dialogue, descriptions)
- Alternate between AI assistance and manual writing

## Troubleshooting

### Generation Not Starting

**Check:**

1. Is an AI provider configured? (Settings → AI)
2. Is the API key valid? (Test connection in Settings)
3. Is the scene open (not a chapter/act/book view)?
4. Are you hovering near the top to show the toolbar?

### Slow Generation

**Causes:**

- API provider is slow (varies by provider and model)
- Network connection issues
- High API load (peak hours)

**Solutions:**

- Try a different provider (OpenAI, Anthropic, Gemini)
- Use a faster model (e.g., GPT-3.5 instead of GPT-4)
- Check your internet connection

### Generation Stopped Unexpectedly

**Possible reasons:**

1. API rate limit reached → Wait and try again
2. API key invalid → Check Settings → AI
3. Network error → Check internet connection
4. Provider error → Try different provider

### Out of Memory or Freezing

**If you experience freezing:**

1. Cancel any active generation
2. Close and reopen the app
3. Reduce max tokens (if configurable in future)
4. Report the issue with details

**Prevention:**

- Don't run 10+ concurrent generations
- Cancel before starting new generation
- Close AI panel when not in use

## Best Practices

### Workflow Integration

**Recommended workflow:**

1. **Plan:** Write scene beats in the Beat Sheet
2. **Codex:** Create entities (characters, locations, items)
3. **Timeline:** Set entity states for each scene
4. **Generate:** Use AI to draft prose
5. **Edit:** Refine the generated prose manually
6. **Review:** Check continuity and consistency

### Efficient Use

**DO:**

- ✅ Write clear scene beats before generating
- ✅ Use custom prompts for specific needs
- ✅ Review and edit generated prose
- ✅ Leverage entity states and lore
- ✅ Cancel and regenerate if needed

**DON'T:**

- ❌ Generate without a scene beat
- ❌ Generate for entire chapters at once
- ❌ Accept AI prose without review
- ❌ Ignore continuity errors
- ❌ Run many concurrent generations

### Cost Management

**Monitor usage:**

- Check Settings → AI → Usage Statistics
- Review estimated costs regularly
- Set personal budgets
- Use cheaper models for drafts

**Optimize costs:**

- Use lower temperatures (fewer tokens)
- Write specific prompts (reduce retries)
- Use GPT-3.5 instead of GPT-4 for drafts
- Cancel bad generations early

## Keyboard Shortcuts

| Shortcut      | Action                                   |
| ------------- | ---------------------------------------- |
| `Cmd+G`       | Open AI generation panel                 |
| `Esc`         | Close AI panel (if no generation active) |
| `Cmd+S`       | Save current scene                       |
| `Cmd+Z`       | Undo in editor                           |
| `Cmd+Shift+Z` | Redo in editor                           |

## Settings

### AI Provider Configuration

Go to **Settings → AI**:

1. **Active Provider:** Choose OpenAI, Anthropic, or Gemini
2. **API Keys:** Enter your API keys for each provider
3. **Models:** Select the model to use
4. **Test Connection:** Verify your settings work

### Usage Tracking

Monitor your AI usage:

- **Total Tokens:** All tokens used across generations
- **Estimated Cost:** Approximate cost in USD
- **Last Reset:** When usage tracking was last reset
- **Reset Button:** Clear usage statistics

## Support

### Common Questions

**Q: Can I use my own API keys?**  
A: Yes! Enter your keys in Settings → AI. We never store or transmit your keys outside your computer.

**Q: Which provider is best?**  
A: It depends on your needs:

- **OpenAI (GPT-4):** Best overall quality, most expensive
- **Anthropic (Claude):** Great for creative writing, good value
- **Gemini:** Fast and inexpensive, good for drafts

**Q: Can I use AI offline?**  
A: No, AI generation requires an internet connection to call the provider APIs.

**Q: How much does it cost?**  
A: Costs vary by provider and model:

- GPT-4: ~$0.03-0.06 per 1000 tokens (~750 words)
- GPT-3.5: ~$0.002 per 1000 tokens (~750 words)
- Claude 3.5: ~$0.015 per 1000 tokens (~750 words)
- Gemini: ~$0.00025 per 1000 tokens (~750 words)

**Q: Is my writing private?**  
A: Your prose is sent to the AI provider's API for generation. Review each provider's privacy policy. We never store or transmit your writing except to the provider you choose.

**Q: Can I edit generated prose?**  
A: Yes! Generated prose is inserted into your editor just like any other text. Edit, delete, or rewrite as needed.

**Q: What if I don't like the result?**  
A: Click "Regenerate" to try again, adjust the creativity slider, or add more specific instructions. You can also discard and write manually.

### Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review Settings → AI to verify configuration
3. Test your API key connection
4. Check the console for error messages (View → Developer → Developer Tools)
5. Report bugs with specific details

---

**Happy Writing! ✨**
