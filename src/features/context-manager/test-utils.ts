/**
 * Context Builder Test Utility
 * 
 * Creates a test composer with a unified prompt that demonstrates
 * the context building system with Scene 3 (Recovery)
 */

export async function runContextBuilderTest() {
  console.log('Creating test composer...')

  try {
    const contextManagerApi = (window.ghostwriter as any)?.contextManager
    
    if (!contextManagerApi) {
      alert('Context Manager API not available')
      return null
    }

    // Create a composer with a unified prompt that includes context functions
    const testComposer = {
      id: crypto.randomUUID(),
      name: 'Test Composer - Scene 3',
      description: 'Automated test composer for context building',
      unifiedPrompt: `ROLE:
You are a bestselling novelist crafting vivid, engaging prose in a cyberpunk noir style.

CONTEXT:
@scene(current)
@lookback(1500)
@state("Eli Cross")
@state("Encrypted Data Chip")
@lore("cybernetic augmentations detective", 2)
@lore("data encryption military grade", 2)

TASK:
Expand the following beat into a vivid scene that maintains continuity with previous events and stays true to established character personalities. Focus on Eli's physical state (injured, low ammo) and the weight of his discovery. Use sharp sensory details and atmospheric noir writing.

BEAT:
@beat(current)`,
      temperature: 0.7,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    console.log('Test composer created:', testComposer)
    alert('Test composer created! You can now:\n1. Click on it to open\n2. Click "Run Context Builder"\n3. Review the generated context\n4. Go to Generate tab to test generation')
    
    return testComposer
  } catch (e: any) {
    console.error('Test creation error:', e)
    alert('Error creating test: ' + e.message)
    return null
  }
}
