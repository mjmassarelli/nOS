import type { AppDefinition } from './types';

const STORAGE_KEY = 'nos.notes';

export const notesApp: AppDefinition = {
  id: 'notes',
  title: 'Notes',
  icon: '📝',
  width: 420,
  height: 320,
  mount(container) {
    container.classList.add('nos-app', 'nos-notes');
    const textarea = document.createElement('textarea');
    textarea.placeholder = 'Write something…';
    textarea.value = localStorage.getItem(STORAGE_KEY) ?? 'Welcome to nOS!\n\nNotes are saved in your browser.';
    const status = document.createElement('div');
    status.className = 'nos-notes-status';
    let timer: number | undefined;
    const updateCount = () => {
      const words = textarea.value.trim().split(/\s+/).filter(Boolean).length;
      status.textContent = `${words} words`;
    };
    textarea.addEventListener('input', () => {
      updateCount();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, textarea.value);
        status.textContent += ' · saved';
      }, 400);
    });
    // Keep keystrokes from reaching global 3D shortcuts.
    textarea.addEventListener('keydown', (e) => e.stopPropagation());
    updateCount();
    container.append(textarea, status);
    return () => {
      window.clearTimeout(timer);
      localStorage.setItem(STORAGE_KEY, textarea.value);
    };
  },
};
