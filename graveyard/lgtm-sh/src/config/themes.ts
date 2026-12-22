export type ThemeId =
  | 'obsidian'
  | 'pistachio'
  | 'gruvbox'
  | 'tokyonight'
  | 'dracula'
  | 'solarized'
  | 'catppuccin'
  | 'pistachio-light'
  | 'solarized-light'
  | 'gruvbox-light'
  | 'catppuccin-latte';

export type TerminalFontId =
  | 'jetbrains'
  | 'firacode'
  | 'ibmplex'
  | 'sourcecode'
  | 'spacemono'
  | 'ubuntumono';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  polarity: 'dark' | 'light';
  origin: string;
  swatches: [string, string, string, string, string];
}

export interface TerminalFontMeta {
  id: TerminalFontId;
  name: string;
  family: string;
  note: string;
}

export const TERMINAL_THEMES: ThemeMeta[] = [
  // Dark themes
  {
    id: 'obsidian',
    name: 'Obsidian',
    polarity: 'dark',
    origin: 'Original LGTM.SH palette',
    swatches: ['#090d12', '#0f1620', '#22c55e', '#f59e0b', '#38bdf8'],
  },
  {
    id: 'pistachio',
    name: 'Pistachio',
    polarity: 'dark',
    origin: 'Warm roasted olive & sage-green',
    swatches: ['#0e1410', '#162019', '#9ccc65', '#e5b567', '#7ab8c9'],
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox Dark',
    polarity: 'dark',
    origin: 'Retro warm terminal classic',
    swatches: ['#1d2021', '#282828', '#b8bb26', '#fabd2f', '#83a598'],
  },
  {
    id: 'tokyonight',
    name: 'Tokyo Night',
    polarity: 'dark',
    origin: 'Alacritty & Kitty favorite',
    swatches: ['#1a1b26', '#24283b', '#9ece6a', '#e0af68', '#7aa2f7'],
  },
  {
    id: 'dracula',
    name: 'Dracula',
    polarity: 'dark',
    origin: 'Classic dark terminal scheme',
    swatches: ['#1e1f29', '#282a36', '#50fa7b', '#f1fa8c', '#8be9fd'],
  },
  {
    id: 'solarized',
    name: 'Solarized Dark',
    polarity: 'dark',
    origin: 'Precision low-glare teal slate',
    swatches: ['#00212b', '#002b36', '#859900', '#b58900', '#268bd2'],
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    polarity: 'dark',
    origin: 'Soothing pastel developer theme',
    swatches: ['#11111b', '#1e1e2e', '#a6e3a1', '#f9e2af', '#89b4fa'],
  },
  // Light themes
  {
    id: 'pistachio-light',
    name: 'Pistachio Light',
    polarity: 'light',
    origin: 'Soft sage paper & forest ink',
    swatches: ['#f3f7ef', '#ffffff', '#4b7f2b', '#b87514', '#1f7a8c'],
  },
  {
    id: 'solarized-light',
    name: 'Solarized Light',
    polarity: 'light',
    origin: 'Classic warm parchment terminal',
    swatches: ['#fdf6e3', '#eee8d5', '#6c7d00', '#b58900', '#268bd2'],
  },
  {
    id: 'gruvbox-light',
    name: 'Gruvbox Light',
    polarity: 'light',
    origin: 'Daylight warm retro palette',
    swatches: ['#fbf1c7', '#f2e5bc', '#79740e', '#b57614', '#076678'],
  },
  {
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    polarity: 'light',
    origin: 'Crisp airy pastel daylight theme',
    swatches: ['#eff1f5', '#ffffff', '#40a02b', '#df8e1d', '#1e66f5'],
  },
];

export const TERMINAL_FONTS: TerminalFontMeta[] = [
  {
    id: 'jetbrains',
    name: 'JetBrains Mono',
    family: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    note: 'Tall x-height, crisp punctuation',
  },
  {
    id: 'firacode',
    name: 'Fira Code',
    family: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
    note: 'Popular ligature terminal font',
  },
  {
    id: 'ibmplex',
    name: 'IBM Plex Mono',
    family: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    note: 'Structured engineering grotesque',
  },
  {
    id: 'sourcecode',
    name: 'Source Code Pro',
    family: '"Source Code Pro", ui-monospace, SFMono-Regular, Menlo, monospace',
    note: 'Clean neutral shell classic',
  },
  {
    id: 'spacemono',
    name: 'Space Mono',
    family: '"Space Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    note: 'Distinct geometric retro feel',
  },
  {
    id: 'ubuntumono',
    name: 'Ubuntu Mono',
    family: '"Ubuntu Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    note: 'Linux terminal emulator staple',
  },
];

export function getThemeMeta(id: ThemeId): ThemeMeta {
  return TERMINAL_THEMES.find((t) => t.id === id) ?? TERMINAL_THEMES[0];
}

export function getFontMeta(id: TerminalFontId): TerminalFontMeta {
  return TERMINAL_FONTS.find((f) => f.id === id) ?? TERMINAL_FONTS[0];
}
