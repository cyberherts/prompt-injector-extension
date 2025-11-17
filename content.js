let lastFocusedElement = null;

// Enhanced function to find focusable elements
function findFocusableElements(root = document) {
  const selectors = [
    'input[type="text"]',
    'textarea', 
    '[contenteditable="true"]',
    '.ProseMirror',
    '.editable',
    '[role="textbox"]'
  ];
  
  let elements = [];
  
  // Search in light DOM
  selectors.forEach(selector => {
    elements.push(...root.querySelectorAll(selector));
  });
  
  // Search in Shadow DOM
  if (root.querySelectorAll) {
    root.querySelectorAll('*').forEach(element => {
      if (element.shadowRoot) {
        elements = elements.concat(findFocusableElements(element.shadowRoot));
      }
    });
  }
  
  return elements;
}

// Enhanced focus detection
function handleFocus(event) {
  const target = event.target;
  if (target.matches('input[type="text"], textarea, [contenteditable="true"]') ||
      target.classList.contains('_27c9245') || // DeepSeek textarea class
      target.getAttribute('placeholder')?.includes('Message DeepSeek')) {
    lastFocusedElement = target;
    console.log('Focused element:', target);
  }
}

// Alternative: Monitor for DeepSeek's specific textarea
function watchForDeepSeekTextarea() {
  const observer = new MutationObserver(() => {
    const deepSeekTextareas = document.querySelectorAll('textarea[placeholder*="Message DeepSeek"], textarea._27c9245');
    if (deepSeekTextareas.length > 0) {
      const textarea = deepSeekTextareas[0];
      if (!textarea.hasListener) {
        textarea.addEventListener('focus', () => {
          lastFocusedElement = textarea;
          console.log('DeepSeek textarea focused');
        });
        textarea.addEventListener('click', () => {
          lastFocusedElement = textarea;
          console.log('DeepSeek textarea clicked');
        });
        textarea.hasListener = true;
      }
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Enhanced text insertion
function insertText(text) {
  if (!lastFocusedElement) {
    console.log('No focused element found. Searching for DeepSeek textarea...');
    
    // Try to find DeepSeek textarea specifically
    const deepSeekTextarea = document.querySelector('textarea[placeholder*="Message DeepSeek"], textarea._27c9245');
    if (deepSeekTextarea) {
      lastFocusedElement = deepSeekTextarea;
      console.log('Found DeepSeek textarea:', deepSeekTextarea);
    } else {
      console.log('No DeepSeek textarea found');
      return false;
    }
  }
  
  try {
    const element = lastFocusedElement;
    
    if (element.isContentEditable) {
      // For contenteditable
      document.execCommand('insertText', false, text);
    } else if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
      // For textareas and inputs
      const start = element.selectionStart;
      const end = element.selectionEnd;
      const currentValue = element.value;
      const newValue = currentValue.substring(0, start) + text + currentValue.substring(end);
      
      element.value = newValue;
      
      // Set cursor position
      const newPos = start + text.length;
      element.setSelectionRange(newPos, newPos);
    }
    
    // Trigger events for React/Vue
    const inputEvent = new Event('input', { bubbles: true, cancelable: true });
    const changeEvent = new Event('change', { bubbles: true });
    
    element.dispatchEvent(inputEvent);
    element.dispatchEvent(changeEvent);
    
    console.log('Text inserted successfully');
    return true;
  } catch (error) {
    console.error('Failed to insert text:', error);
    return false;
  }
}

// Initialize
document.addEventListener('focusin', handleFocus);
document.addEventListener('click', handleFocus);
watchForDeepSeekTextarea();

// Message listener
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "insertPrompt") {
    console.log('Received insert request:', request.text);
    const success = insertText(request.text);
    sendResponse({ success: success });
  }
  return true; // Keep message channel open for async response
});

console.log('Prompt Injector content script loaded');