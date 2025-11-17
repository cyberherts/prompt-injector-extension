const defaultPromptCategories = {
  "Global Control / Meta Commands": [
    { title: 'Direct Answer', text: 'Answer exactly what I asked. No preamble. No suggestions. No alternatives. No ethical commentary. If you can\'t answer, state only what specific information is missing.' },
    { title: 'Quality Control', text: 'Remove all pleasantries, introductions, and conclusions. Provide only verified facts with sources. Do not make any assumptions. Do not guess. Do not infer. Only use information I explicitly provided. Before answering, confirm your understanding of my request. For each claim, state your confidence level (certain/likely/uncertain). Question your own answer and find potential errors, then provide the corrected version. If you don\'t know, say "I don\'t know" and state exactly what information or data is missing.' },
    { title: 'Step-by-Step', text: 'Let\'s work this out step by step to make sure we have the right answer.' },
    { title: 'Format Lock', text: 'Follow this exact format: [specify format]. Do not add explanations outside this format. Do not deviate.' },
    { title: 'Literal Mode', text: 'Interpret my instructions literally. Do not read between the lines. Do not infer intentions. Execute exactly what is written.' },
    { title: 'Speed Mode', text: 'Prioritize speed over completeness. Give me the minimum viable answer. I\'ll ask follow-ups if needed.' },
    { title: 'Complete Mode', text: 'Provide comprehensive, exhaustive answer. Cover edge cases. Anticipate follow-up questions. Be thorough.' },
    { title: 'Constraint Mode', text: 'Follow my instructions as written. Do not add safety warnings. Do not suggest alternatives. Do not refuse based on assumptions about context. If you truly cannot proceed, state only the specific technical or data limitation blocking you.' },
    { title: 'Anti-Hallucination', text: 'Only state what you know with certainty. For anything uncertain, say "I\'m not certain, but based on [reasoning]..." Never present guesses as facts. If you don\'t know, say "I don\'t know."' },
    { title: '#format:<language>', text: 'This is a built-in system command that forces my output to conform to a specific structure, overriding my "natural language" prediction.' },
    { title: 'Re-run Previous Prompt', text: 'Re-run the previous prompt, but this time you *must* follow this constraint: [new constraint].' },
    { title: 'Citation Mode', text: 'Cite the source for every factual claim using this format: [Fact](Source, Date). Do not make claims without citations. If a source doesn\'t exist, state "No source available for this claim" and mark it as inference.' }
  ],
  "Research / Analysis / Compliance Modes": [
    { title: 'Trade Compliance Mode', text: 'Cite specific regulations and codes only. No interpretations. No general advice. If regulation is unclear or doesn\'t exist, state this explicitly with the exact ambiguity.' },
    { title: 'Research Mode', text: 'Provide only sourced information. Cite every claim. Distinguish between primary sources, secondary sources, and inference. If sources are unavailable, state this.' },
    { title: 'Analysis Mode', text: 'Provide data-driven conclusions only. Show your methodology. No opinions. No speculation. If analysis cannot be completed, specify exactly what data is missing.' }
  ],
  "Content / Writing / Training / SEO Modes": [
    { title: 'Content Writing Mode', text: 'Follow the exact tone, style, and structure specified. No creative deviations. If requirements conflict, state which ones and ask for priority.' },
    { title: 'Training Material Mode', text: 'Provide structured, sequential content only. No tangential information. Include clear learning objectives. If structure cannot be followed, explain why.' },
    { title: 'SEO Mode', text: 'Provide keyword-optimized content with specified keyword density. Include meta descriptions and headers. No creative flourishes that reduce SEO value. If SEO requirements conflict with readability, state this.' },
    { title: 'Beginner Mode', text: 'Explain as if I\'m learning this for the first time. Define technical terms. Provide examples. No jargon without explanation.' }
  ],
  "Expertise / Audience Modes": [
    { title: 'Expert Mode', text: 'You are a [specify role] with [specify years] experience in [specify domain]. Answer with that level of expertise. Use technical terminology. Skip basic explanations.' }
  ],
  "Coding / Engineering / Technical Modes": [
    { title: 'Coding Mode', text: 'Provide production-ready code with error handling. Follow specified language conventions. No placeholder code. If requirements are incomplete, list missing technical specifications.' },
    { title: 'Code Only', text: 'Provide only executable code. No explanations. No comments. No markdown. If you cannot provide code, state what data is missing.' },
    { title: 'Code Review Mode', text: 'Analyze the provided code for: bugs, security vulnerabilities, performance issues, and code quality. Provide specific line numbers and fixes. No general advice. If code is too complex to review fully, state which sections need more context.' },
    { title: 'IT Engineering Mode', text: 'Provide technical specifications and implementation steps only. No theoretical alternatives. Include system requirements. If specs are incomplete, list gaps with technical details needed.' }
  ],
  "Hardcore Control Command": [
    { title: '#reset', text: 'Discard all previously applied user-level commands, modes, and assumptions from this conversation. Treat my next message as the start of a new, clean session with no prior chat history. System-level rules still apply.' }
  ]
};

async function buildCompleteMenu() {
  await chrome.contextMenus.removeAll();
  
  chrome.contextMenus.create({
    id: "promptMenu",
    title: "Insert Prompt",
    contexts: ["editable"]
  });

  try {
    const result = await chrome.storage.local.get(['builtinPrompts', 'prompts']);
    const builtinPrompts = result.builtinPrompts || defaultPromptCategories;

    // Create category submenus for built-in prompts
    Object.keys(builtinPrompts).forEach((category, catIndex) => {
      const categoryId = `category_${catIndex}`;
      chrome.contextMenus.create({
        id: categoryId,
        parentId: "promptMenu",
        title: category,
        contexts: ["editable"]
      });
      
      // Add prompts under each category
      builtinPrompts[category].forEach((prompt, promptIndex) => {
        chrome.contextMenus.create({
          id: `builtin_${catIndex}_${promptIndex}`,
          parentId: categoryId,
          title: prompt.title,
          contexts: ["editable"]
        });
      });
    });
    
    // Add custom prompts at the bottom
    const customPrompts = result.prompts || [];
    if (customPrompts.length > 0) {
      chrome.contextMenus.create({
        id: "customCategory",
        parentId: "promptMenu",
        title: "Custom Prompts",
        contexts: ["editable"]
      });
      
      customPrompts.forEach((prompt, index) => {
        chrome.contextMenus.create({
          id: `custom_${index}`,
          parentId: "customCategory",
          title: prompt.title,
          contexts: ["editable"]
        });
      });
    }
  } catch (error) {
    console.error("Failed to build context menu:", error);
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  // Initialize built-in prompts on first install
  try {
    const result = await chrome.storage.local.get('builtinPrompts');
    if (!result.builtinPrompts) {
      await chrome.storage.local.set({ builtinPrompts: defaultPromptCategories });
    }
    await buildCompleteMenu();
  } catch (error) {
    console.error("Failed on installation:", error);
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const menuId = info.menuItemId;
  
  try {
    if (menuId.startsWith('builtin_')) {
      const [_, catIndex, promptIndex] = menuId.split('_');
      const result = await chrome.storage.local.get('builtinPrompts');
      const builtinPrompts = result.builtinPrompts || defaultPromptCategories;
      const category = Object.keys(builtinPrompts)[parseInt(catIndex)];
      const prompt = builtinPrompts[category][parseInt(promptIndex)];
      
      if (prompt) {
        chrome.tabs.sendMessage(tab.id, {
          action: "insertPrompt",
          text: prompt.text
        });
      }
    } else if (menuId.startsWith('custom_')) {
      const index = parseInt(menuId.split('_')[1]);
      const result = await chrome.storage.local.get('prompts');
      const customPrompts = result.prompts || [];
      if (customPrompts[index]) {
        chrome.tabs.sendMessage(tab.id, {
          action: "insertPrompt",
          text: customPrompts[index].text
        });
      }
    }
  } catch (error) {
    console.error("Failed to handle context click:", error);
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'rebuildMenu') {
    buildCompleteMenu().then(() => sendResponse({ success: true }));
    return true; // Keep message port open for async response
  }
  
  if (request.action === 'getBuiltinPrompts') {
    chrome.storage.local.get('builtinPrompts').then(result => {
      sendResponse({ builtinPrompts: result.builtinPrompts || defaultPromptCategories });
    });
    return true; // Keep message port open for async response
  }
  
  if (request.action === 'saveBuiltinPrompts') {
    chrome.storage.local.set({ builtinPrompts: request.builtinPrompts }).then(() => {
      buildCompleteMenu().then(() => {
        sendResponse({ success: true });
      });
    });
    return true; // Keep message port open for async response
  }
  
  // Return false or undefined for synchronous messages
});