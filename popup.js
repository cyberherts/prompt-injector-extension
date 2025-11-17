document.addEventListener('DOMContentLoaded', () => {
  const saveButton = document.getElementById('saveButton');
  const cancelButton = document.getElementById('cancelEdit');
  const promptList = document.getElementById('promptList');
  const titleInput = document.getElementById('promptTitle');
  const textInput = document.getElementById('promptText');
  
  let editingIndex = -1;
  let editingBuiltin = null; // {catIndex, promptIndex}

  async function rebuildMenu() {
    try {
      await chrome.runtime.sendMessage({ action: 'rebuildMenu' });
    } catch (error) {
      console.error('Failed to request menu rebuild:', error);
    }
  }

  async function loadPrompts() {
    try {
      promptList.innerHTML = '';
      
      // Load built-in prompts
      const builtinResponse = await chrome.runtime.sendMessage({ action: 'getBuiltinPrompts' });
      const builtinPrompts = builtinResponse.builtinPrompts;
      
      Object.keys(builtinPrompts).forEach((category, catIndex) => {
        const categoryHeader = document.createElement('div');
        categoryHeader.className = 'category-header';
        categoryHeader.textContent = category;
        promptList.appendChild(categoryHeader);
        
        builtinPrompts[category].forEach((prompt, promptIndex) => {
          const row = document.createElement('div');
          row.className = 'prompt-row';
          row.innerHTML = `
            <div class="prompt-main">
              <div class="prompt-title"></div>
              <div class="prompt-text"></div>
            </div>
            <div class="prompt-actions">
              <button class="edit" data-builtin="true" data-catindex="${catIndex}" data-promptindex="${promptIndex}">Edit</button>
              <button class="delete" data-builtin="true" data-catindex="${catIndex}" data-promptindex="${promptIndex}">Delete</button>
            </div>
          `;
          
          const titleDiv = row.querySelector('.prompt-title');
          const textDiv = row.querySelector('.prompt-text');
          titleDiv.textContent = prompt.title || '';
          textDiv.textContent = prompt.text || '';
          
          promptList.appendChild(row);
        });
      });
      
      // Load custom prompts
      const result = await chrome.storage.local.get('prompts');
      const customPrompts = Array.isArray(result.prompts) ? result.prompts : [];
      
      if (customPrompts.length > 0) {
        const categoryHeader = document.createElement('div');
        categoryHeader.className = 'category-header';
        categoryHeader.textContent = 'Custom Prompts';
        promptList.appendChild(categoryHeader);
        
        customPrompts.forEach((prompt, index) => {
          const row = document.createElement('div');
          row.className = 'prompt-row';
          row.innerHTML = `
            <div class="prompt-main">
              <div class="prompt-title"></div>
              <div class="prompt-text"></div>
            </div>
            <div class="prompt-actions">
              <button class="edit" data-index="${index}">Edit</button>
              <button class="delete" data-index="${index}">Delete</button>
            </div>
          `;
          
          const titleDiv = row.querySelector('.prompt-title');
          const textDiv = row.querySelector('.prompt-text');
          titleDiv.textContent = prompt.title || '';
          textDiv.textContent = prompt.text || '';
          
          promptList.appendChild(row);
        });
      }
    } catch (error) {
      console.error('Failed to load prompts:', error);
    }
  }

  saveButton.addEventListener('click', async () => {
    const title = titleInput.value.trim();
    const text = textInput.value.trim();
    if (!title || !text) {
      return;
    }

    try {
      if (editingBuiltin) {
        // Update built-in prompt
        const response = await chrome.runtime.sendMessage({ action: 'getBuiltinPrompts' });
        const builtinPrompts = response.builtinPrompts;
        const category = Object.keys(builtinPrompts)[editingBuiltin.catIndex];
        builtinPrompts[category][editingBuiltin.promptIndex] = { title, text };
        
        await chrome.runtime.sendMessage({ 
          action: 'saveBuiltinPrompts', 
          builtinPrompts: builtinPrompts 
        });
        
        editingBuiltin = null;
        saveButton.textContent = 'Save Prompt';
        cancelButton.style.display = 'none';
      } else if (editingIndex >= 0) {
        // Update custom prompt
        const result = await chrome.storage.local.get('prompts');
        const prompts = Array.isArray(result.prompts) ? result.prompts : [];
        prompts[editingIndex] = { title, text };
        await chrome.storage.local.set({ prompts });
        
        editingIndex = -1;
        saveButton.textContent = 'Save Prompt';
        cancelButton.style.display = 'none';
      } else {
        // Add new custom prompt
        const result = await chrome.storage.local.get('prompts');
        const prompts = Array.isArray(result.prompts) ? result.prompts : [];
        prompts.push({ title, text });
        await chrome.storage.local.set({ prompts });
      }

      titleInput.value = '';
      textInput.value = '';

      await loadPrompts();
      await rebuildMenu();
    } catch (error) {
      console.error('Failed to save prompt:', error);
    }
  });

  cancelButton.addEventListener('click', () => {
    editingIndex = -1;
    editingBuiltin = null;
    titleInput.value = '';
    textInput.value = '';
    saveButton.textContent = 'Save Prompt';
    cancelButton.style.display = 'none';
  });

  promptList.addEventListener('click', async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const isBuiltin = target.getAttribute('data-builtin') === 'true';
    const indexAttr = target.getAttribute('data-index');
    const catIndexAttr = target.getAttribute('data-catindex');
    const promptIndexAttr = target.getAttribute('data-promptindex');

    // Edit button clicked
    if (target.classList.contains('edit')) {
      try {
        if (isBuiltin) {
          const catIndex = parseInt(catIndexAttr);
          const promptIndex = parseInt(promptIndexAttr);
          const response = await chrome.runtime.sendMessage({ action: 'getBuiltinPrompts' });
          const builtinPrompts = response.builtinPrompts;
          const category = Object.keys(builtinPrompts)[catIndex];
          const prompt = builtinPrompts[category][promptIndex];
          
          titleInput.value = prompt.title;
          textInput.value = prompt.text;
          editingBuiltin = { catIndex, promptIndex };
          editingIndex = -1;
          saveButton.textContent = 'Update Prompt';
          cancelButton.style.display = 'block';
          titleInput.focus();
        } else {
          const index = parseInt(indexAttr);
          const result = await chrome.storage.local.get('prompts');
          const prompts = Array.isArray(result.prompts) ? result.prompts : [];
          const prompt = prompts[index];
          
          titleInput.value = prompt.title;
          textInput.value = prompt.text;
          editingIndex = index;
          editingBuiltin = null;
          saveButton.textContent = 'Update Prompt';
          cancelButton.style.display = 'block';
          titleInput.focus();
        }
      } catch (error) {
        console.error('Failed to load prompt for editing:', error);
      }
    }

    // Delete button clicked
    if (target.classList.contains('delete')) {
      try {
        if (isBuiltin) {
          const catIndex = parseInt(catIndexAttr);
          const promptIndex = parseInt(promptIndexAttr);
          const response = await chrome.runtime.sendMessage({ action: 'getBuiltinPrompts' });
          const builtinPrompts = response.builtinPrompts;
          const category = Object.keys(builtinPrompts)[catIndex];
          builtinPrompts[category].splice(promptIndex, 1);
          
          // Remove category if empty
          if (builtinPrompts[category].length === 0) {
            delete builtinPrompts[category];
          }
          
          await chrome.runtime.sendMessage({ 
            action: 'saveBuiltinPrompts', 
            builtinPrompts: builtinPrompts 
          });
          
          if (editingBuiltin && editingBuiltin.catIndex === catIndex && editingBuiltin.promptIndex === promptIndex) {
            editingBuiltin = null;
            titleInput.value = '';
            textInput.value = '';
            saveButton.textContent = 'Save Prompt';
            cancelButton.style.display = 'none';
          }
        } else {
          const index = parseInt(indexAttr);
          const result = await chrome.storage.local.get('prompts');
          const prompts = Array.isArray(result.prompts) ? result.prompts : [];
          prompts.splice(index, 1);
          await chrome.storage.local.set({ prompts });
          
          if (editingIndex === index) {
            editingIndex = -1;
            titleInput.value = '';
            textInput.value = '';
            saveButton.textContent = 'Save Prompt';
            cancelButton.style.display = 'none';
          } else if (editingIndex > index) {
            editingIndex--;
          }
        }

        await loadPrompts();
        await rebuildMenu();
      } catch (error) {
        console.error('Failed to delete prompt:', error);
      }
    }
  });

  loadPrompts();
});