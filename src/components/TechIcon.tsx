import React from 'react';
import { 
  SiReact, 
  SiNextdotjs, 
  SiTypescript, 
  SiNodedotjs, 
  SiPostgresql, 
  SiDocker, 
  SiSupabase, 
  SiStripe, 
  SiThreedotjs, 
  SiOpenai, 
  SiTailwindcss, 
  SiJavascript,
  SiD3,
  SiVite,
  SiFirebase,
  SiExpo,
  SiKotlin,
  SiAndroidstudio,
  SiEspressif,
  SiRust,
  SiTauri,
  SiAndroid,
  SiLinux,
  SiExpress,
  SiTailscale,
  SiPython,
  SiErpnext,
  SiFrappe,
  SiGithubactions,
  SiSqlite,
  SiObsidian
} from 'react-icons/si';
import { FaAws, FaWindows } from 'react-icons/fa6';
import { TbBrandReactNative } from 'react-icons/tb';

interface TechIconProps {
  name: string;
  className?: string;
}

const iconMap: { [key: string]: React.ElementType } = {
  'React': SiReact,
  'Next.js': SiNextdotjs,
  'TypeScript': SiTypescript,
  'Node.js': SiNodedotjs,
  'Express': SiExpress,
  'PostgreSQL': SiPostgresql,
  'Docker': SiDocker,
  'AWS': FaAws,
  'D3.js': SiD3,
  'Supabase': SiSupabase,
  'Stripe': SiStripe,
  'Three.js': SiThreedotjs,
  'OpenAI': SiOpenai,
  'Tailwind': SiTailwindcss,
  'JavaScript': SiJavascript,
  'Vite': SiVite,
  'Firebase': SiFirebase,
  'Expo': SiExpo,
  'Kotlin': SiKotlin,
  'Android': SiAndroid,
  'Android Studio': SiAndroidstudio,
  'Linux': SiLinux,
  'Windows': FaWindows,
  'Rust': SiRust,
  'Tauri': SiTauri,
  'Tauri v2': SiTauri,
  'Tailscale': SiTailscale,
  'Python': SiPython,
  'ERPNext': SiErpnext,
  'Frappe': SiFrappe,
  'GitHub Actions': SiGithubactions,
  'SQLite': SiSqlite,
  'Obsidian': SiObsidian,
  'ESP32': SiEspressif,
  'React Native': TbBrandReactNative,
  'React / Next.js': SiReact, // Special case for About.tsx
};

const TechIcon: React.FC<TechIconProps> = ({ name, className }) => {
  const Icon = iconMap[name];
  
  if (!Icon && name === 'React / Next.js') {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <SiReact />
        <span className="text-zinc-400">/</span>
        <SiNextdotjs />
      </div>
    );
  }

  if (!Icon) return null;

  return <Icon className={className} />;
};

export default TechIcon;
