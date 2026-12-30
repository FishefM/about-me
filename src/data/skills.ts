export const softSkills: string[] = [
  'Entendimiento de sistemas lógicos relacionados a ingeniería',
  'Interés por las ciencias exactas',
  'Comunicación óptima y trabajo en equipo',
  'Afinidad para la automatización y eficiencia'
];

export const technicalSkills: string[] = [
  'React',
  'Rust',
  'Expo',
  'Kotlin',
  'Linux',
  'Supabase',
  'Next.js',
  'TypeScript',
  'React Native',
  'Tauri',
  'Node.js',
  'Express',
  'Tailwind',
  'Vite',
  'Android',
  'Windows',
  'Tailscale',
  'Python',
  'ERPNext',
  'Frappe',
  'Docker',
  'Obsidian',
];

/** Primeras 6 tecnologías principales (caras del cubo Rubik). */
export const cubeSkills: string[] = technicalSkills.slice(0, 6);

/** Lista derivada para la banda de transferencia (TechStream). */
export const techStreamStack: string[] = technicalSkills.flatMap((skill) =>
  skill === 'React / Next.js' ? ['React', 'Next.js'] : [skill]
);
