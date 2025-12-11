function findSceneNode(nodes, sceneId) {
  for (const node of nodes) {
    if (node.id === sceneId) return node;
    if (node.children.length > 0) {
      const found = findSceneNode(node.children, sceneId);
      if (found) return found;
    }
  }
  return null;
}
function getPreviousScenes(nodes, targetSceneId) {
  const allScenes = [];
  function collectScenes(node) {
    if (node.type === "scene") {
      if (node.id === targetSceneId) {
        return true;
      }
      allScenes.push(node);
      return false;
    }
    for (const child of node.children) {
      if (collectScenes(child)) {
        return true;
      }
    }
    return false;
  }
  for (const node of nodes) {
    if (collectScenes(node)) break;
  }
  return allScenes;
}
function calculateEntityStates(project, sceneId) {
  const states = {};
  for (const [entityId, entry] of Object.entries(project.codex)) {
    states[entityId] = entry.defaultState ? { ...entry.defaultState } : {};
  }
  const previousSceneNodes = getPreviousScenes(project.manuscript, sceneId);
  for (const scene of previousSceneNodes) {
    const entityOverrides = project.timeline[scene.id];
    if (entityOverrides) {
      for (const [entityId, stateChanges] of Object.entries(entityOverrides)) {
        if (states[entityId]) {
          states[entityId] = {
            ...states[entityId],
            ...stateChanges
          };
        }
      }
    }
  }
  return states;
}
function getHierarchicalContext(nodes, sceneId, context = {}) {
  for (const node of nodes) {
    if (node.id === sceneId) {
      return context;
    }
    const newContext = { ...context };
    if (node.type === "book") newContext.book = node.title;
    if (node.type === "act") newContext.act = node.title;
    if (node.type === "chapter") newContext.chapter = node.title;
    if (node.children.length > 0) {
      const found = getHierarchicalContext(node.children, sceneId, newContext);
      if (found) return found;
    }
  }
  return null;
}
async function buildSceneContext(project, options, relevantLore = []) {
  const { sceneId, beat, maxPreviousScenes = 3 } = options;
  const sceneNode = findSceneNode(project.manuscript, sceneId);
  if (!sceneNode || sceneNode.type !== "scene") {
    return null;
  }
  const hierarchy = getHierarchicalContext(project.manuscript, sceneId) || {};
  const entityStates = calculateEntityStates(project, sceneId);
  const previousSceneNodes = getPreviousScenes(project.manuscript, sceneId);
  const recentScenes = previousSceneNodes.slice(-maxPreviousScenes);
  const previousScenes = recentScenes.map((scene) => ({
    id: scene.id,
    name: scene.title,
    prose: scene.prose || "",
    wordCount: scene.wordCount || 0
  }));
  let totalScenes = 0;
  function countScenes(node) {
    if (node.type === "scene") totalScenes++;
    node.children.forEach(countScenes);
  }
  project.manuscript.forEach(countScenes);
  const sceneOrder = previousSceneNodes.length + 1;
  return {
    sceneId,
    sceneName: sceneNode.title,
    sceneOrder,
    beat: beat || sceneNode.beat,
    entityStates,
    relevantLore,
    previousScenes,
    totalScenes,
    bookName: hierarchy.book,
    actName: hierarchy.act,
    chapterName: hierarchy.chapter
  };
}
function formatContextAsPrompt(context) {
  let prompt = `You are a creative writing assistant helping to write a scene.

`;
  if (context.bookName) prompt += `Book: ${context.bookName}
`;
  if (context.actName) prompt += `Act: ${context.actName}
`;
  if (context.chapterName) prompt += `Chapter: ${context.chapterName}
`;
  prompt += `Scene: ${context.sceneName} (Scene ${context.sceneOrder} of ${context.totalScenes})

`;
  if (context.beat) {
    prompt += `Scene Synopsis:
${context.beat}

`;
  }
  if (Object.keys(context.entityStates).length > 0) {
    prompt += `Current Entity States:
`;
    for (const [entityId, state] of Object.entries(context.entityStates)) {
      prompt += `- ${entityId}: ${JSON.stringify(state)}
`;
    }
    prompt += `
`;
  }
  if (context.relevantLore.length > 0) {
    prompt += `Relevant Lore:
`;
    for (const { entity } of context.relevantLore) {
      prompt += `- ${entity.name} (${entity.type}): ${entity.description}
`;
    }
    prompt += `
`;
  }
  if (context.previousScenes.length > 0) {
    prompt += `Previous Scene Context:
`;
    for (const scene of context.previousScenes) {
      const preview = scene.prose.substring(0, 200).replace(/<[^>]*>/g, "");
      prompt += `"${scene.name}": ${preview}...
`;
    }
    prompt += `
`;
  }
  prompt += `Now write compelling prose for this scene. Be creative, vivid, and respect the established lore and character states.`;
  return prompt;
}
export {
  buildSceneContext,
  formatContextAsPrompt
};
