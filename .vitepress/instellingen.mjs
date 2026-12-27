export const basisPad = '/samenvattingen/';
export const repoUrl = 'https://github.com/kyell182/samenvattingen';
export const branch = 'main';

export const jaren = [
  { map: '1ste-jaar', titel: '1ste jaar' },
  { map: '2de-jaar', titel: '2de jaar' },
  { map: '3de-jaar', titel: '3de jaar' },
];

// Mappen die niet in git staan of geen inhoud zijn.
export const uitgeslotenPaginas = [
  '**/node_modules/**',
  'CLAUDE.md',
  'README.md',
  '1ste-jaar/microcontrollers/projecten/**',
  '1ste-jaar/programeren/**',
];
