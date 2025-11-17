# Prompt Injector Extension

A simple Chrome extension that adds a "Insert Prompt" menu to your right-click context menu. This allows you to quickly inject predefined text snippets or complex prompts into any active text field, textarea, or content-editable area on a webpage.

It comes pre-loaded with a set of useful "meta-commands" and allows you to add, edit, and delete your own custom prompts through a simple popup interface.

## Features

* **Context Menu Integration:** Adds a "Insert Prompt" option to the right-click menu over editable fields.
* **Categorized Prompts:** Organizes default prompts into categories (Global Control, Coding, SEO, etc.).
* **Full Prompt Management:**
    * **Add:** Create new custom prompts with a title and text.
    * **Edit:** Modify the title or text of any prompt (both built-in and custom).
    * **Delete:** Remove any prompt (both built-in and custom).
* **Simple Interface:** All prompt management is done through the extension's popup icon.
* **Persistent Storage:** Uses `chrome.storage.local` to save your custom prompts and any edits to the default ones.

## Installation (Loading Unpacked Extension)

To load this extension in your browser for development or personal use:

1.  **Download & Unzip:** Download this repository as a ZIP file (or clone it) and unzip it to a permanent folder on your computer (e.g., `C:\Users\YourName\Documents\prompt-injector-extension`).
2.  **Open Chrome Extensions:** Open Google Chrome and navigate to `chrome://extensions`.
3.  **Enable Developer Mode:** In the top-right corner of the extensions page, toggle on the **"Developer mode"** switch.
4.  **Load Unpacked:**
    * Click the **"Load unpacked"** button that appears.
    * A file browser will open. Navigate to the folder where you unzipped the extension files.
    * Select the **root folder** (the one containing `manifest.json`).
5.  **Done:** The "Prompt Injector" extension will now appear in your list of extensions and the icon will be added to your Chrome toolbar.


## How to Use

### 1. Injecting a Prompt

1.  Click on any text field, textarea, or input box in your browser (e.g., on Gemini, ChatGPT, DeepSeek, or a web form).
2.  **Right-click** to open the context menu.
3.  Hover over **"Insert Prompt"**.
4.  Navigate to the desired category (e.g., "Global Control / Meta Commands") or to "Custom Prompts".
5.  Click on the prompt you want to use (e.g., "Direct Answer").
6.  The prompt's text will be automatically inserted into the field.

### 2. Managing Prompts

1.  Click the "Prompt Injector" icon in your Chrome toolbar to open the popup.
2.  **To Add a New Prompt:**
    * Fill in the "Title" and "Text" fields at the top.
    * Click **"Save Prompt"**. Your new prompt will appear under the "Custom Prompts" category.
3.  **To Edit a Prompt:**
    * Find the prompt you want to edit in the list.
    * Click the **"Edit"** button.
    * The "Title" and "Text" fields will be populated with its content.
    * Make your changes and click **"Update Prompt"**.
4.  **To Delete a Prompt:**
    * Find the prompt in the list.
    * Click the **"Delete"** button.
