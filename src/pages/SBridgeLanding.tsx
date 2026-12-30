import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiBell,
  FiChevronDown,
  FiClipboard,
  FiCopy,
  FiCheck,
  FiDownload,
  FiFolder,
  FiGithub,
  FiLock,
  FiMonitor,
  FiPlay,
  FiShield,
  FiSmartphone,
  FiTerminal,
  FiWifi,
} from 'react-icons/fi';
import sbridgeLogo from '../assets/sbridge-logo.png';

const RELEASE_BASE = 'https://github.com/FishefM/SBridge/releases/download/v1.0.0';
const REPO_URL = 'https://github.com/FishefM/SBridge';

const LINUX_DOWNLOADS = [
  {
    name: 'AppImage (x86_64)',
    file: 'SBridge_1.0.0_amd64.AppImage',
    badge: 'Recomendado',
    note: 'Universal con auto-actualización firmada',
    size: '100 MB',
  },
  {
    name: 'Debian / Ubuntu (.deb)',
    file: 'SBridge_1.0.0_amd64.deb',
    badge: 'Nativo',
    note: 'Ubuntu, Debian, Linux Mint, Pop!_OS',
    size: '4.0 MB',
  },
  {
    name: 'Fedora / openSUSE (.rpm)',
    file: 'SBridge-1.0.0-1.x86_64.rpm',
    badge: 'Nativo',
    note: 'Fedora, RHEL, openSUSE',
    size: '4.0 MB',
  },
];

const ANDROID_DOWNLOADS = [
  {
    name: 'arm64-v8a',
    file: 'SBridge-1.0.0-arm64-v8a.apk',
    badge: 'Recomendado',
    note: 'Teléfonos modernos de 64 bits',
    size: '9.2 MB',
  },
  {
    name: 'armeabi-v7a',
    file: 'SBridge-1.0.0-armeabi-v7a.apk',
    badge: '32-bit',
    note: 'Dispositivos Android antiguos',
    size: '6.7 MB',
  },
  {
    name: 'x86_64',
    file: 'SBridge-1.0.0-x86_64.apk',
    badge: 'Emulador',
    note: 'Emuladores y Chromebooks x86_64',
    size: '11 MB',
  },
  {
    name: 'x86',
    file: 'SBridge-1.0.0-x86.apk',
    badge: 'Emulador',
    note: 'Entornos x86 de 32 bits',
    size: '11 MB',
  },
];

const FEATURES = [
  {
    icon: FiWifi,
    title: 'P2P en LAN y Tailscale',
    desc: 'Descubrimiento automático por mDNS en red local y conexión directa por VPN/Tailscale en el puerto 53318 sin servidores intermedios.',
    accent: '#2f9af9',
  },
  {
    icon: FiShield,
    title: 'Autenticación mutua Ed25519',
    desc: 'Emparejamiento criptográfico con claves Ed25519 por dispositivo y verificación de integridad BLAKE3 en cada archivo transferido.',
    accent: '#d046d2',
  },
  {
    icon: FiClipboard,
    title: 'Portapapeles y sync continuo',
    desc: 'Envía texto o imágenes entre equipos, consulta el historial persistente o activa la sincronización bidireccional en tiempo real.',
    accent: '#2f9af9',
  },
  {
    icon: FiBell,
    title: 'Notificaciones push con prioridad',
    desc: 'Envía avisos con niveles low, normal, high y urgent (con vibración y tono dedicado en Android) o modo silencioso.',
    accent: '#d046d2',
  },
  {
    icon: FiPlay,
    title: 'Control multimedia y puntero',
    desc: 'Controla reproducción, seek y estado multimedia en vivo desde tu celular, usa el trackpad remoto o abre enlaces en el otro equipo.',
    accent: '#2f9af9',
  },
  {
    icon: FiFolder,
    title: 'Archivos paginados por carpeta',
    desc: 'Organización automática por mes (DIC 26, ENE 27, ...) con salto rápido entre carpetas y exportación directa a Descargas en Android.',
    accent: '#d046d2',
  },
];

const CLI_SNIPPETS = [
  { label: 'Listar dispositivos emparejados', cmd: 'sbridge-app --list' },
  { label: 'Enviar archivo al dispositivo principal', cmd: 'sbridge-app --send foto.png -d 1' },
  { label: 'Notificación push con prioridad alta', cmd: 'sbridge-app --push -t "Build" -c "APK listo" -p high' },
  { label: 'Sincronizar portapapeles en tiempo real', cmd: 'sbridge-app --sync' },
];

const FAQS = [
  {
    q: '¿Necesito un servidor externo para usar SBridge?',
    a: 'No. Toda la transferencia de archivos, portapapeles, notificaciones y control remoto funciona directo P2P en tu red LAN (mDNS) o por Tailscale. El envío de archivos E2E sin conexión vía FCM es opcional y solo aplica si configuras tu propio servidor relay.',
  },
  {
    q: '¿Qué APK de Android debo descargar?',
    a: 'Si tu teléfono es moderno (últimos 6-7 años), descarga SBridge-1.0.0-arm64-v8a.apk. Para verificarlo con adb: adb shell getprop ro.product.cpu.abi.',
  },
  {
    q: '¿Cómo funcionan las actualizaciones en Linux y Windows?',
    a: 'En escritorio, la app integra tauri-plugin-updater con verificación criptográfica de firma y consulta GitHub Releases automáticamente. En Linux la auto-actualización funciona con AppImage; .deb, .rpm y PKGBUILD se actualizan desde Releases.',
  },
  {
    q: '¿Cómo instalo en Arch Linux?',
    a: 'Puedes usar directamente el AppImage o compilar con el PKGBUILD incluido en packaging/aur/PKGBUILD ejecutando makepkg -si.',
  },
];

const SBridgeLanding: React.FC = () => {
  const [downloadTab, setDownloadTab] = useState<'linux' | 'android' | 'arch'>('linux');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(text);
      setTimeout(() => setCopiedCmd((prev) => (prev === text ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="min-h-screen -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 pb-20 pt-6 relative overflow-hidden"
      style={{ backgroundColor: '#03051b', color: '#f8fafc' }}
    >
      {/* Ambient SBridge glows */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-25"
        style={{ background: '#2f9af9' }}
      />
      <div
        className="pointer-events-none absolute top-40 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{ background: '#d046d2' }}
      />

      <div className="relative max-w-5xl mx-auto space-y-16">
        {/* Top Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/dev"
            className="inline-flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-80"
            style={{ color: '#a5b4fc' }}
          >
            <FiArrowLeft />
            <span>Volver a Portafolio</span>
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors hover:bg-white/5"
            style={{ borderColor: '#172056', backgroundColor: '#080c2e', color: '#f8fafc' }}
          >
            <FiGithub className="text-sm" />
            <span>FishefM/SBridge</span>
          </a>
        </div>

        {/* Hero */}
        <section className="text-center space-y-6 pt-4">
          <div className="flex justify-center">
            <div
              className="p-3 rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: '#080c2e',
                borderColor: '#172056',
                boxShadow: '0 0 40px rgba(47, 154, 249, 0.2), 0 0 60px rgba(208, 70, 210, 0.12)',
              }}
            >
              <img
                src={sbridgeLogo}
                alt="SBridge logo"
                className="w-20 h-20 rounded-2xl object-cover"
              />
            </div>
          </div>

          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border"
            style={{
              backgroundColor: 'rgba(47, 154, 249, 0.12)',
              borderColor: 'rgba(47, 154, 249, 0.4)',
              color: '#a5b4fc',
            }}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#2f9af9' }} />
            <span>v1.0.0 • Open Source • MIT License</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            <span style={{ color: '#f8fafc' }}>Conecta tus dispositivos con </span>
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(90deg, #2f9af9, #d046d2)' }}
            >
              SBridge
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg leading-relaxed" style={{ color: '#a5b4fc' }}>
            Transferencia directa P2P de archivos, portapapeles compartido, notificaciones push y control remoto entre{' '}
            <strong style={{ color: '#f8fafc' }}>Linux</strong>, <strong style={{ color: '#f8fafc' }}>Windows</strong> y{' '}
            <strong style={{ color: '#f8fafc' }}>Android</strong> — en LAN o por Tailscale, con cifrado de extremo a extremo.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#descargas"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-transform active:scale-95 hover:brightness-110 shadow-lg"
              style={{
                background: 'linear-gradient(90deg, #2f9af9, #d046d2)',
                color: '#041028',
                boxShadow: '0 8px 30px rgba(47, 154, 249, 0.25)',
              }}
            >
              <FiDownload className="text-base" />
              <span>Descargar v1.0.0</span>
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border transition-colors hover:bg-white/5"
              style={{ borderColor: '#172056', backgroundColor: '#080c2e', color: '#f8fafc' }}
            >
              <FiGithub className="text-base" />
              <span>Ver código fuente</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-3">
            {['Rust', 'Tauri v2', 'TypeScript', 'Kotlin', 'mDNS', 'Tailscale', 'Ed25519', 'BLAKE3'].map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-lg text-xs font-medium border"
                style={{ backgroundColor: '#080c2e', borderColor: '#172056', color: '#a5b4fc' }}
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: '#f8fafc' }}>
              Todo en un puente ligero y seguro
            </h2>
            <p className="text-sm sm:text-base" style={{ color: '#a5b4fc' }}>
              Diseñado con núcleo compartido en Rust y servicios nativos en Android.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-5 rounded-2xl border transition-transform hover:-translate-y-0.5 space-y-3"
                  style={{ backgroundColor: '#080c2e', borderColor: '#172056' }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: `${feat.accent}1f`,
                      border: `1px solid ${feat.accent}55`,
                      color: feat.accent,
                    }}
                  >
                    <Icon className="text-lg" />
                  </div>
                  <h3 className="font-bold text-base" style={{ color: '#f8fafc' }}>
                    {feat.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#a5b4fc' }}>
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Downloads Section */}
        <section
          id="descargas"
          className="p-6 sm:p-8 rounded-3xl border space-y-6"
          style={{ backgroundColor: '#080c2e', borderColor: '#172056' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: '#f8fafc' }}>
                Descargas v1.0.0
              </h2>
              <p className="text-sm mt-1" style={{ color: '#a5b4fc' }}>
                Binarios oficiales desde GitHub Releases. Windows se agregará en breve.
              </p>
            </div>
            <div
              className="inline-flex p-1 rounded-xl border self-start"
              style={{ backgroundColor: '#03051b', borderColor: '#172056' }}
            >
              {(
                [
                  { id: 'linux', label: 'Linux', icon: FiMonitor },
                  { id: 'android', label: 'Android', icon: FiSmartphone },
                  { id: 'arch', label: 'Arch', icon: FiTerminal },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = downloadTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDownloadTab(id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: '#2f9af9', color: '#041028' }
                        : { color: '#a5b4fc', backgroundColor: 'transparent' }
                    }
                  >
                    <Icon />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {downloadTab === 'linux' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {LINUX_DOWNLOADS.map((item) => (
                <a
                  key={item.file}
                  href={`${RELEASE_BASE}/${item.file}`}
                  className="p-4 rounded-2xl border flex flex-col justify-between gap-4 transition-colors hover:border-[#2f9af9]"
                  style={{ backgroundColor: '#03051b', borderColor: '#172056' }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm" style={{ color: '#f8fafc' }}>
                        {item.name}
                      </span>
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor:
                            item.badge === 'Recomendado'
                              ? 'rgba(47, 154, 249, 0.18)'
                              : 'rgba(165, 180, 252, 0.12)',
                          color: item.badge === 'Recomendado' ? '#2f9af9' : '#a5b4fc',
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: '#a5b4fc' }}>
                      {item.note}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold" style={{ color: '#2f9af9' }}>
                    <span>{item.size}</span>
                    <span className="inline-flex items-center gap-1">
                      <FiDownload /> Descargar
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}

          {downloadTab === 'android' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ANDROID_DOWNLOADS.map((item) => (
                <a
                  key={item.file}
                  href={`${RELEASE_BASE}/${item.file}`}
                  className="p-4 rounded-2xl border flex flex-col justify-between gap-4 transition-colors hover:border-[#d046d2]"
                  style={{ backgroundColor: '#03051b', borderColor: '#172056' }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm" style={{ color: '#f8fafc' }}>
                        {item.name}
                      </span>
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor:
                            item.badge === 'Recomendado'
                              ? 'rgba(208, 70, 210, 0.18)'
                              : 'rgba(165, 180, 252, 0.12)',
                          color: item.badge === 'Recomendado' ? '#d046d2' : '#a5b4fc',
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: '#a5b4fc' }}>
                      {item.note}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold" style={{ color: '#d046d2' }}>
                    <span>{item.size}</span>
                    <span className="inline-flex items-center gap-1">
                      <FiDownload /> APK
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}

          {downloadTab === 'arch' && (
            <div
              className="p-4 rounded-2xl border space-y-3"
              style={{ backgroundColor: '#03051b', borderColor: '#172056' }}
            >
              <p className="text-sm" style={{ color: '#a5b4fc' }}>
                Instala nativamente con el <strong style={{ color: '#f8fafc' }}>PKGBUILD</strong> incluido en el repositorio:
              </p>
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl border font-mono text-xs overflow-x-auto" style={{ borderColor: '#172056', backgroundColor: '#050821', color: '#f8fafc' }}>
                <code>git clone {REPO_URL}.git && cd SBridge/packaging/aur && makepkg -si</code>
                <button
                  type="button"
                  onClick={() => handleCopy(`git clone ${REPO_URL}.git && cd SBridge/packaging/aur && makepkg -si`)}
                  className="shrink-0 p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                  aria-label="Copiar comando"
                >
                  {copiedCmd?.includes('makepkg') ? <FiCheck style={{ color: '#2f9af9' }} /> : <FiCopy style={{ color: '#a5b4fc' }} />}
                </button>
              </div>
            </div>
          )}

          <div
            className="flex items-start gap-3 p-3.5 rounded-xl border text-xs leading-relaxed"
            style={{
              backgroundColor: 'rgba(47, 154, 249, 0.08)',
              borderColor: 'rgba(47, 154, 249, 0.3)',
              color: '#a5b4fc',
            }}
          >
            <FiLock className="shrink-0 text-sm mt-0.5" style={{ color: '#2f9af9' }} />
            <span>
              La transferencia P2P por LAN y Tailscale funciona sin ningún servidor externo. El envío de archivos cifrados E2E sin conexión (FCM) requiere configurar tu propio servidor relay en Ajustes.
            </span>
          </div>
        </section>

        {/* CLI Showcase */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <FiTerminal style={{ color: '#2f9af9' }} className="text-xl" />
            <h2 className="text-2xl font-bold" style={{ color: '#f8fafc' }}>
              CLI integrado
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CLI_SNIPPETS.map((snippet) => (
              <div
                key={snippet.cmd}
                className="p-4 rounded-2xl border space-y-2"
                style={{ backgroundColor: '#080c2e', borderColor: '#172056' }}
              >
                <p className="text-xs font-medium" style={{ color: '#a5b4fc' }}>
                  {snippet.label}
                </p>
                <div
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border font-mono text-xs overflow-x-auto"
                  style={{ backgroundColor: '#03051b', borderColor: '#172056', color: '#f8fafc' }}
                >
                  <code>{snippet.cmd}</code>
                  <button
                    type="button"
                    onClick={() => handleCopy(snippet.cmd)}
                    className="shrink-0 p-1 rounded hover:bg-white/10 cursor-pointer"
                    aria-label="Copiar comando"
                  >
                    {copiedCmd === snippet.cmd ? (
                      <FiCheck style={{ color: '#2f9af9' }} />
                    ) : (
                      <FiCopy style={{ color: '#a5b4fc' }} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-center" style={{ color: '#f8fafc' }}>
            Preguntas frecuentes
          </h2>
          <div className="space-y-2.5 max-w-3xl mx-auto">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border overflow-hidden"
                  style={{ backgroundColor: '#080c2e', borderColor: '#172056' }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm cursor-pointer"
                    style={{ color: '#f8fafc' }}
                  >
                    <span>{faq.q}</span>
                    <FiChevronDown
                      className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      style={{ color: '#a5b4fc' }}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed" style={{ color: '#a5b4fc' }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SBridgeLanding;
