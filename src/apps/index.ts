import './apps.css';
import { clockApp } from './clock';
import { filesApp } from './files';
import { notesApp } from './notes';
import type { AppDefinition } from './types';

export type { AppDefinition } from './types';
export const apps: AppDefinition[] = [notesApp, clockApp, filesApp];
