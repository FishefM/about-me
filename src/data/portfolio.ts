import plantitas from '../assets/icono.jpg';
import kallyfitIcon from '../assets/kallyfit-icon.png';
import sbridgeLogo from '../assets/sbridge-logo.png';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  desc: string;
  longDesc?: string;
  tags: string[];
  image: string | { [key: string]: string };
  year: string;
  status: 'Producción' | 'Completado' | 'En desarrollo' | 'Open Source' | 'Activo';
  role?: string;
  highlights?: string[];
  features?: string[];
  links?: {
    github?: string;
    demo?: string;
  };
}

export const projects: ProjectItem[] = [
  {
    id: 'sbridge',
    title: 'SBridge — LAN & Tailscale Bridge',
    category: 'Multiplataforma',
    desc: 'Puente open source para transferencia directa P2P de archivos, portapapeles, notificaciones push con FCM y control remoto entre Linux, Windows y Android.',
    longDesc: 'Aplicación multiplataforma construida con Rust y Tauri v2 que conecta equipos en red local (mDNS) y VPN/Tailscale con autenticación mutua Ed25519 e integridad BLAKE3. Incluye CLI integrado, sincronización bidireccional de portapapeles, control multimedia y puntero remoto, además de un canal opcional FCM cifrado E2E (X25519 + AES-256-GCM) para notificaciones y archivos offline en Android.',
    tags: ['Rust', 'Tauri', 'TypeScript', 'Kotlin', 'Firebase'],
    image: { sbridge: sbridgeLogo },
    year: '2026',
    status: 'Open Source',
    role: 'Creator & Full Stack Developer',
    highlights: [
      'Transferencia P2P directa por LAN (mDNS) y Tailscale con firma mutua Ed25519 y verificación BLAKE3.',
      'Notificaciones push y relay de archivos offline en Android vía FCM con cifrado E2E (X25519 + AES-256-GCM).',
      'Auto-actualizaciones firmadas en escritorio (tauri-plugin-updater) y APKs separados por ABI en GitHub Releases.',
      'Arquitectura modular en Rust, CLI integrado (sbridge-app) y servicios nativos en Kotlin.'
    ],
    features: [
      'Envío de archivos P2P y paginación por carpeta mensual (DIC 26, ENE 27, ...)',
      'Portapapeles compartido (texto e imágenes), historial persistente y sync continuo',
      'Control multimedia remoto, puntero/trackpad y apertura remota de enlaces',
      'Instaladores para Linux (AppImage, .deb, .rpm, PKGBUILD) y Android (arm64, armv7, x86_64, x86)'
    ],
    links: {
      github: 'https://github.com/FishefM/SBridge',
      demo: '/dev/sbridge'
    }
  },
  {
    id: 'kallyfit',
    title: 'Kallyfit — Workout Tracker',
    category: 'Móvil',
    desc: 'Aplicación móvil de calistenia y entrenamiento físico con seguimiento de rutinas en tiempo real, bloques AMRAP y arquitectura local-first.',
    longDesc: 'Desarrollo integral de una aplicación móvil para entrenamientos de calistenia y acondicionamiento físico. Integra un motor de efectos sonoros y hápticos para intervalos, sistema de sincronización local-first, constructor interactivo de rutinas y animaciones biomecánicas de ejercicios.',
    tags: ['React Native', 'Expo', 'TypeScript', 'Node.js'],
    image: { kallyfit: kallyfitIcon },
    year: '2026',
    status: 'Producción',
    role: 'Mobile Developer & Architect',
    highlights: [
      'Arquitectura Local-First con persistencia local y sincronización progresiva en la nube.',
      'Motor de audio dinámico y retroalimentación háptica adaptativa para entrenamientos guiados.',
      'Temporizadores configurables para modos intensivos (AMRAP, HIIT, circuitos por series).',
      'Animaciones SVG fluidas con calibración anatómica y biomecánica por ejercicio.'
    ],
    features: [
      'Constructor interactivo de rutinas y bloques de series por repetición/tiempo',
      'Reproductor interactivo con controles debounce, bloqueo de pantalla y alertas de descanso',
      'Historial de entrenamientos completados con estadísticas de consistencia',
      'Compilación nativa automatizada para Android con APK de distribución optimizado'
    ],
    links: {
      demo: '/dev/kallyfit'
    }
  },
  {
    id: 'sop-erp',
    title: 'SOP ERP — Custom App para ERPNext',
    category: 'Backend y Web',
    desc: 'Aplicación personalizada sobre ERPNext / Frappe v16 para gestión operativa de proyectos, gastos, hitos de facturación y órdenes de cambio, con despliegue CI/CD en Docker.',
    longDesc: 'Desarrollo integral de una custom app (sop_erp) para ERPNext / Frappe v16 que extiende los flujos operativos y financieros mediante DocTypes propios, fixtures versionados (Custom Fields, Client/Server Scripts, Workflows, Print Formats y Roles) y un pipeline automatizado de validación, build en GHCR y despliegue a producción mediante GitHub Actions con self-hosted runner.',
    tags: ['ERPNext', 'Frappe', 'Python', 'Docker', 'GitHub Actions'],
    image: 'erp',
    year: '2026',
    status: 'Producción',
    role: 'ERPNext Developer & DevOps',
    highlights: [
      'DocTypes personalizados en el módulo SOP ERP (hitos de facturación, órdenes de cambio, gastos y configuración).',
      'Versionado reproducible de UI y lógica mediante fixtures filtrados y scripts de backup/restore.',
      'Pipeline CI/CD en GitHub Actions con validación (Ruff, JSON, Bash, Compose), imagen Docker en GHCR y despliegue automático.',
      'Self-hosted runner en VPS Debian con respaldo previo, migración de sitio y verificación HTTP healthcheck.'
    ],
    features: [
      'Gestión de hitos de facturación por proyecto (Project Billing Milestone)',
      'Control de órdenes de cambio y trazabilidad de gastos (Project Change Order / Expense)',
      'Automatización de reglas de negocio con Client Scripts, Server Scripts y Workflows',
      'Infraestructura reproducible con Docker Compose para desarrollo y producción'
    ]
  },
  {
    id: 'hikvision-isapi',
    title: 'Control de Accesos — Hikvision ISAPI',
    category: 'IoT',
    desc: 'Servidor modular en Node.js (Express) y SQLite para integrar terminales de control de acceso Hikvision (tarjetas, QR, rostro y huella) mediante protocolo ISAPI.',
    longDesc: 'Sistema de control de accesos para torniquetes físicos con terminales Hikvision. Procesa webhooks de verificación remota en XML/JSON/multipart en menos de 1.5s, ejecuta comandos remotos de apertura con HTTP Digest Auth, sincroniza credenciales y mantiene bitácoras, logs SSE en tiempo real y panel administrativo web.',
    tags: ['Node.js', 'Express', 'SQLite', 'JavaScript'],
    image: 'access',
    year: '2026',
    status: 'Producción',
    role: 'Backend & Hardware Integration Developer',
    highlights: [
      'Integración directa con terminales Hikvision vía ISAPI (webhooks RemoteCheck, heartbeats y apertura remota con HTTP Digest Auth).',
      'Parsing robusto de eventos XML, JSON y multipart/form-data con respuestas menores a 1.5 segundos.',
      'Persistencia local ligera con SQLite3 para directorio de usuarios, bitácora de accesos y configuración del dispositivo.',
      'Panel web de administración con streaming de logs en tiempo real mediante Server-Sent Events (SSE) y generación de códigos QR.'
    ],
    features: [
      'Validación de accesos por tarjeta, código QR, biometría facial o huella con soporte de APIs externas',
      'Historial completo de eventos, respuestas de autorización y estado de apertura física',
      'Scripts de sincronización controlada y auditoría de usuarios en torniquetes (--dry-run)',
      'Pantalla de confirmación visual para usuarios y simulación de eventos desde el dashboard'
    ],
    links: {
      github: 'https://github.com/FishefM/HikVision-ISAPI-Access'
    }
  },
  {
    id: 'plantitas-esp32',
    title: 'Plantitas — ESP32 IoT',
    category: 'IoT',
    desc: 'Sistema de monitoreo de plantas con sensores de humedad, temperatura y luminosidad; con alertas en tiempo real a través de una aplicación móvil mediante un módulo ESP32.',
    longDesc: 'Solución integral de Internet de las Cosas (IoT) combinando hardware embebido y software móvil. Monitorea variables agrícolas críticas y notifica anomalías automáticamente al usuario.',
    tags: ['Kotlin', 'ESP32', 'Firebase', 'Android Studio'],
    image: { plantitas },
    year: '2025',
    status: 'Completado',
    role: 'Hardware & Mobile Developer',
    highlights: [
      'Lectura continua de sensores DHT11 y de humedad de suelo con ESP32.',
      'Sincronización en tiempo real con Firebase Realtime Database.',
      'Aplicación nativa en Kotlin con arquitectura MVVM y bajo consumo de batería.'
    ],
    features: [
      'Telemetría en tiempo real de humedad, temperatura y luz',
      'Notificaciones push automáticas cuando la planta requiere riego',
      'Gráficas históricas de evolución ambiental por planta'
    ],
    links: {
      github: 'https://github.com/yucefh'
    }
  },
  {
    id: 'dev-notes-vault',
    title: 'Bóveda de Notas Técnicas',
    category: 'Backend y Web',
    desc: 'Bóveda de conocimiento personal con renderizado de Markdown, diagramas Mermaid interactivos y soporte de búsqueda difusa.',
    longDesc: 'Módulo de documentación técnica desarrollado como extensión del portafolio. Permite explorar notas de arquitectura, comandos y guías con renderizado avanzado de código y gráficos vectoriales.',
    tags: ['React', 'TypeScript', 'Tailwind', 'Vite', 'Obsidian'],
    image: 'notes',
    year: '2026',
    status: 'Producción',
    role: 'Frontend Developer',
    highlights: [
      'Búsqueda difusa instantánea impulsada por Fuse.js.',
      'Renderizado dinámico de diagramas interactivos con Mermaid.',
      'Navegación por árbol de carpetas con estado persistente.'
    ],
    features: [
      'Soporte completo de GitHub Flavored Markdown (GFM)',
      'Highlighting de sintaxis de código para múltiples lenguajes',
      'Modo lectura optimizado para dispositivos móviles'
    ],
    links: {
      github: 'https://github.com/yucefh',
      demo: '/notes'
    }
  },
  {
    id: 'cctv-dashboard',
    title: 'Dashboard de Cámaras CCTV',
    category: 'Multiplataforma',
    desc: 'Interfaz de usuario para visualización de múltiples cámaras de seguridad con integración en dispositivos móviles.',
    longDesc: 'Sistema distribuido para monitorización de señales de video en tiempo real. Diseñado para ofrecer baja latencia y panel de control centralizado para supervisores de seguridad.',
    tags: ['Expo', 'Supabase', 'React Native', 'Node.js', 'TypeScript'],
    image: 'video',
    year: '2025 - 2026',
    status: 'Activo',
    role: 'Full Stack & Mobile Developer',
    highlights: [
      'Integración de streaming de video con latencia optimizada.',
      'Autenticación robusta y control de acceso por roles con Supabase.',
      'Compatibilidad multiplataforma en iOS, Android y Web vía Expo.'
    ],
    features: [
      'Visualización simultánea multi-cámara en cuadrícula adaptable',
      'Alertas de eventos y detección de movimiento en tiempo real',
      'Historial de grabaciones con búsqueda por marca de tiempo'
    ]
  }
];
