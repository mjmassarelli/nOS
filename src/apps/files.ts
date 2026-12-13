import type { AppDefinition } from './types';

interface FileNode {
  name: string;
  type: 'folder' | 'file';
  size?: string;
  modified?: string;
  content?: string;
  children?: FileNode[];
}

const items = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`;

const fakeFs: FileNode = {
  name: 'Home',
  type: 'folder',
  children: [
    {
      name: 'Documents',
      type: 'folder',
      children: [
        { name: 'Roadmap.txt', type: 'file', size: '2 KB', modified: 'Dec 10', content: 'Q1: ship nOS 1.0\nQ2: multiplayer desktops\nQ3: VR mode' },
        { name: 'Ideas.md', type: 'file', size: '1 KB', modified: 'Dec 8', content: '# Ideas\n- Windows that orbit you\n- A dock that floats in space\n- Gravity for minimized apps' },
        {
          name: 'Taxes 2026',
          type: 'folder',
          children: [{ name: 'receipts.csv', type: 'file', size: '14 KB', modified: 'Nov 30', content: 'date,item,amount\n2026-03-01,Coffee,4.50\n2026-03-02,GPU,1299.00' }],
        },
      ],
    },
    {
      name: 'Pictures',
      type: 'folder',
      children: [
        { name: 'nebula.png', type: 'file', size: '3.4 MB', modified: 'Nov 21', content: '[image preview not available in this demo]' },
        { name: 'cat.jpg', type: 'file', size: '812 KB', modified: 'Oct 2', content: '  /\\_/\\\n ( o.o )\n  > ^ <' },
      ],
    },
    {
      name: 'Music',
      type: 'folder',
      children: [{ name: 'synthwave.mp3', type: 'file', size: '7.9 MB', modified: 'Sep 14', content: '♪ ♫ ♪ (audio playback not available in this demo)' }],
    },
    { name: 'readme.txt', type: 'file', size: '1 KB', modified: 'Dec 13', content: 'Welcome to nOS, a 3D operating system demo for the browser.\nEverything here is fake. Enjoy!' },
  ],
};

export const filesApp: AppDefinition = {
  id: 'files',
  title: 'Files',
  icon: '📁',
  width: 520,
  height: 360,
  mount(container) {
    container.classList.add('nos-app', 'nos-files');
    const toolbar = document.createElement('div');
    toolbar.className = 'nos-files-toolbar';
    const back = document.createElement('button');
    back.textContent = '←';
    back.title = 'Back';
    const crumbs = document.createElement('div');
    crumbs.className = 'nos-files-crumbs';
    toolbar.append(back, crumbs);
    const body = document.createElement('div');
    body.className = 'nos-files-body';
    const list = document.createElement('ul');
    list.className = 'nos-files-list';
    const preview = document.createElement('pre');
    preview.className = 'nos-files-preview';
    body.append(list, preview);
    container.append(toolbar, body);

    let path: FileNode[] = [fakeFs];

    const render = () => {
      const dir = path[path.length - 1];
      back.disabled = path.length === 1;
      crumbs.replaceChildren(
        ...path.map((node, i) => {
          const b = document.createElement('button');
          b.textContent = node.name;
          b.onclick = () => {
            path = path.slice(0, i + 1);
            render();
          };
          return b;
        }),
      );
      preview.textContent = items(dir.children?.length ?? 0);
      list.replaceChildren(
        ...(dir.children ?? []).map((node) => {
          const li = document.createElement('li');
          li.tabIndex = 0;
          const icon = node.type === 'folder' ? '📁' : '📄';
          li.innerHTML = `<span class="icon">${icon}</span><span class="name"></span><span class="meta"></span>`;
          li.querySelector('.name')!.textContent = node.name;
          li.querySelector('.meta')!.textContent = node.type === 'folder' ? items(node.children?.length ?? 0) : `${node.size} · ${node.modified}`;
          const open = () => {
            if (node.type === 'folder') {
              path = [...path, node];
              render();
            } else {
              list.querySelectorAll('li').forEach((el) => el.classList.remove('selected'));
              li.classList.add('selected');
              preview.textContent = `${node.name}\n${node.size} · modified ${node.modified}\n\n${node.content ?? ''}`;
            }
          };
          li.addEventListener('click', open);
          li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') open();
          });
          return li;
        }),
      );
    };
    back.onclick = () => {
      if (path.length > 1) {
        path = path.slice(0, -1);
        render();
      }
    };
    render();
  },
};
