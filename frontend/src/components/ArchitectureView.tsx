import React, { useState } from 'react';
import { Copy, Check, ArrowRightLeft, ShieldCheck, MousePointerClick } from 'lucide-react';
import {
  DATA_DICTIONARY,
  FASTAPI_ENDPOINTS,
  POSTGRES_DDL,
  SECURITY_PRIVACY_CONTROLS,
} from '../data/architectureData';

type ArchTab =
  | 'l1'
  | 'l2'
  | 'l3'
  | 'schema'
  | 'dfd'
  | 'api'
  | 'algorithm'
  | 'security';

type NodeTone = 'teal' | 'amber' | 'sage';

interface DiagramNode {
  id: string;
  label: string;
  sublabel: string;
  layerTag: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: NodeTone;
  inputsOutputs: string;
  safeguard: string;
}

interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone: NodeTone;
  bidirectional?: boolean;
  labelDx?: number;
  labelDy?: number;
}

const TONE_STYLES: Record<
  NodeTone,
  {
    fill: string;
    activeFill: string;
    stroke: string;
    badgeBg: string;
    badgeText: string;
    titleText: string;
    pillClass: string;
  }
> = {
  teal: {
    fill: '#F0FDFA',
    activeFill: '#CCFBF1',
    stroke: '#0F766E',
    badgeBg: '#CCFBF1',
    badgeText: '#115E59',
    titleText: '#134E4A',
    pillClass: 'bg-teal-50 text-teal-900 border-teal-200',
  },
  amber: {
    fill: '#FFFBEB',
    activeFill: '#FEF3C7',
    stroke: '#D97706',
    badgeBg: '#FEF3C7',
    badgeText: '#92400E',
    titleText: '#78350F',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  sage: {
    fill: '#F4F7EE',
    activeFill: '#E6F0D8',
    stroke: '#4D7C0F',
    badgeBg: '#ECFCCB',
    badgeText: '#3F6212',
    titleText: '#365314',
    pillClass: 'bg-lime-50 text-lime-900 border-lime-200',
  },
};

const L1_NODES: DiagramNode[] = [
  {
    id: 'l1-patient',
    label: 'Patient Kiosk',
    sublabel: 'Voice-First · 5 Languages',
    layerTag: 'User Portal',
    x: 24,
    y: 26,
    width: 200,
    height: 80,
    tone: 'teal',
    inputsOutputs: 'Inputs: Touch taps, speech & mood check-ins · Outputs: Gentle audio prompts & calming activities.',
    safeguard: 'Zero-memory QR/kiosk entry; zero scores, errors, or clinical jargon shown to the elder.',
  },
  {
    id: 'l1-caregiver',
    label: 'Caregiver Dashboard',
    sublabel: 'Profiles · Consent · Trends',
    layerTag: 'User Portal',
    x: 24,
    y: 132,
    width: 200,
    height: 80,
    tone: 'amber',
    inputsOutputs: 'Inputs: Interests, consent toggles & notes · Outputs: Affinity insights, QR badges & 2-hr doctor passes.',
    safeguard: 'Strict family consent controls halt session logging or doctor sharing the moment a toggle is paused.',
  },
  {
    id: 'l1-doctor',
    label: 'Doctor OPD Portal',
    sublabel: 'Consented Wellness View',
    layerTag: 'User Portal',
    x: 24,
    y: 238,
    width: 200,
    height: 80,
    tone: 'sage',
    inputsOutputs: 'Inputs: 2-hr OPD pin or approved care link · Outputs: Non-diagnostic comfort summary & home tips.',
    safeguard: 'Read-only access automatically expires after the OPD window and omits diagnostic labels.',
  },
  {
    id: 'l1-gateway',
    label: 'Consent & RBAC Gateway',
    sublabel: 'Role Scope & Token Guard',
    layerTag: 'Security Layer',
    x: 286,
    y: 122,
    width: 196,
    height: 100,
    tone: 'amber',
    inputsOutputs: 'Inputs: QR badge, Bearer JWT or kiosk cookie · Outputs: Role-scoped claims & consent verification.',
    safeguard: 'Every route validates role boundaries and active consent flags before reading or writing records.',
  },
  {
    id: 'l1-cloud',
    label: 'LUMA CARE Cloud Platform',
    sublabel: 'Voice · Activities · Ranker',
    layerTag: 'Core Platform',
    x: 540,
    y: 122,
    width: 196,
    height: 100,
    tone: 'teal',
    inputsOutputs: 'Inputs: Session comfort & spoken turns · Outputs: Multilingual voice replies & affinity rankings.',
    safeguard: 'Processes passive gentle metrics (duration, calm taps) without measuring failure or cognitive decline.',
  },
  {
    id: 'l1-abdm',
    label: 'ABDM / ABHA Layer',
    sublabel: '14-Digit ABHA · Consent Link',
    layerTag: 'Health Exchange',
    x: 786,
    y: 122,
    width: 170,
    height: 100,
    tone: 'sage',
    inputsOutputs: 'Inputs: Optional ABHA address & consent artifact · Outputs: Portable OPD wellness handover.',
    safeguard: 'ABHA linking is completely optional, opt-in per visit, and transmits wellness summaries only.',
  },
];

const L1_EDGES: DiagramEdge[] = [
  {
    id: 'e-l1-p-g',
    from: 'l1-patient',
    to: 'l1-gateway',
    label: 'QR / Kiosk Session',
    x1: 224,
    y1: 66,
    x2: 286,
    y2: 146,
    tone: 'teal',
    labelDy: -10,
  },
  {
    id: 'e-l1-c-g',
    from: 'l1-caregiver',
    to: 'l1-gateway',
    label: 'Consent & Edits',
    x1: 224,
    y1: 172,
    x2: 286,
    y2: 172,
    tone: 'amber',
    labelDy: -9,
  },
  {
    id: 'e-l1-d-g',
    from: 'l1-doctor',
    to: 'l1-gateway',
    label: '2-Hr OPD Pass',
    x1: 224,
    y1: 278,
    x2: 286,
    y2: 198,
    tone: 'sage',
    labelDy: 14,
  },
  {
    id: 'e-l1-g-c',
    from: 'l1-gateway',
    to: 'l1-cloud',
    label: 'Scoped Access',
    x1: 482,
    y1: 172,
    x2: 540,
    y2: 172,
    tone: 'amber',
    labelDy: -9,
  },
  {
    id: 'e-l1-c-a',
    from: 'l1-cloud',
    to: 'l1-abdm',
    label: 'ABHA Share',
    x1: 736,
    y1: 172,
    x2: 786,
    y2: 172,
    tone: 'sage',
    bidirectional: true,
    labelDy: -9,
  },
];

const L2_NODES: DiagramNode[] = [
  {
    id: 'l2-auth',
    label: 'Zero-Memory Auth &',
    sublabel: 'Permanent QR Engine',
    layerTag: 'Module 01',
    x: 24,
    y: 42,
    width: 230,
    height: 88,
    tone: 'amber',
    inputsOutputs: 'Inputs: Printed QR badge or device cookie · Outputs: Passwordless patient session & ABHA/ID link.',
    safeguard: 'Eliminates PINs/passwords for elders while caregivers retain instant remote revocation.',
  },
  {
    id: 'l2-voice',
    label: 'Multilingual Sarvam AI Voice',
    sublabel: '& Companion Engine',
    layerTag: 'Module 02',
    x: 24,
    y: 208,
    width: 230,
    height: 88,
    tone: 'teal',
    inputsOutputs: 'Inputs: Speech recognition & selected language · Outputs: Calm .wav audio via Sarvam /api/speak.',
    safeguard: 'Respectful 0.82x elder pacing in 5 Indian languages with zero retention of raw microphone audio.',
  },
  {
    id: 'l2-activity',
    label: 'Web Audio Pentatonic &',
    sublabel: 'Activity Engine',
    layerTag: 'Module 03',
    x: 356,
    y: 42,
    width: 238,
    height: 88,
    tone: 'teal',
    inputsOutputs: 'Inputs: Pad taps, flower matches & calm pauses · Outputs: Synthesized notes & 12s golden gentle hints.',
    safeguard: 'Errorless design guarantees zero buzzers, zero timers, and calming rewards on every touch.',
  },
  {
    id: 'l2-ranker',
    label: 'Passive Comfort &',
    sublabel: 'Affinity Ranker',
    layerTag: 'Module 04',
    x: 356,
    y: 208,
    width: 238,
    height: 88,
    tone: 'sage',
    inputsOutputs: 'Inputs: Duration, positive taps, time-of-day & mood · Outputs: Explainable "What Works Best" rankings.',
    safeguard: 'Uses deterministic weighted rules framed strictly as comfort affinity, never clinical scoring.',
  },
  {
    id: 'l2-exporter',
    label: 'Clinical Reporting &',
    sublabel: 'FHIR Exporter',
    layerTag: 'Module 05',
    x: 696,
    y: 124,
    width: 238,
    height: 92,
    tone: 'amber',
    inputsOutputs: 'Inputs: Consented 30-day trends & affinity summary · Outputs: 1-page OPD printable summary & CSV.',
    safeguard: 'Exports require explicit caregiver consent and strip raw conversational text from clinical briefs.',
  },
];

const L2_EDGES: DiagramEdge[] = [
  {
    id: 'e-l2-au-ac',
    from: 'l2-auth',
    to: 'l2-activity',
    label: 'Patient Profile',
    x1: 254,
    y1: 86,
    x2: 356,
    y2: 86,
    tone: 'amber',
    labelDy: -10,
  },
  {
    id: 'e-l2-au-vo',
    from: 'l2-auth',
    to: 'l2-voice',
    label: 'Locale (EN/HI/BN/TA/KN)',
    x1: 139,
    y1: 130,
    x2: 139,
    y2: 208,
    tone: 'teal',
    labelDx: 68,
    labelDy: 4,
  },
  {
    id: 'e-l2-vo-ac',
    from: 'l2-voice',
    to: 'l2-activity',
    label: 'Spoken Guidance',
    x1: 254,
    y1: 222,
    x2: 356,
    y2: 112,
    tone: 'teal',
    bidirectional: true,
    labelDy: -10,
  },
  {
    id: 'e-l2-ac-ra',
    from: 'l2-activity',
    to: 'l2-ranker',
    label: 'Taps, Duration & Mood',
    x1: 475,
    y1: 130,
    x2: 475,
    y2: 208,
    tone: 'sage',
    labelDx: 68,
    labelDy: 4,
  },
  {
    id: 'e-l2-vo-ra',
    from: 'l2-voice',
    to: 'l2-ranker',
    label: 'Companion Check-ins',
    x1: 254,
    y1: 252,
    x2: 356,
    y2: 252,
    tone: 'sage',
    labelDy: -10,
  },
  {
    id: 'e-l2-ra-ex',
    from: 'l2-ranker',
    to: 'l2-exporter',
    label: 'Affinity & Mood Trends',
    x1: 594,
    y1: 244,
    x2: 696,
    y2: 184,
    tone: 'amber',
    labelDy: 14,
  },
];

const L3_NODES: DiagramNode[] = [
  {
    id: 'l3-frontend',
    label: 'React + Tailwind Frontend',
    sublabel: 'SPA · Web Audio · Recharts',
    layerTag: 'Client Tier',
    x: 24,
    y: 120,
    width: 220,
    height: 98,
    tone: 'teal',
    inputsOutputs: 'Inputs: User taps, speech input & chart filters · Outputs: REST payloads & buffered .wav audio playback.',
    safeguard: 'Tokens live in memory/HttpOnly cookies only; offline fallback ensures patient calm never breaks.',
  },
  {
    id: 'l3-fastapi',
    label: 'Python FastAPI REST Gateway',
    sublabel: 'Pydantic · RBAC · Consent',
    layerTag: 'API Tier',
    x: 344,
    y: 120,
    width: 230,
    height: 98,
    tone: 'amber',
    inputsOutputs: 'Inputs: Authenticated HTTPS JSON requests · Outputs: Validated DB queries & TTS synthesis requests.',
    safeguard: 'Enforces parameterized queries, role checks, and consent_records validation on every endpoint.',
  },
  {
    id: 'l3-sarvam',
    label: 'Sarvam AI Bulbul v3 +',
    sublabel: 'Local .wav Cache',
    layerTag: 'Voice AI Tier',
    x: 676,
    y: 34,
    width: 260,
    height: 92,
    tone: 'teal',
    inputsOutputs: 'Inputs: POST /api/speak {text, language_code} · Outputs: Warm Indian-accent .wav audio stream.',
    safeguard: 'Server-side API keys never leave the backend; static prompts cache locally to minimize latency.',
  },
  {
    id: 'l3-postgres',
    label: 'PostgreSQL Database',
    sublabel: 'users · patient_profiles · care_links',
    layerTag: 'Persistence Tier',
    x: 676,
    y: 198,
    width: 260,
    height: 108,
    tone: 'sage',
    inputsOutputs: 'Tables: users, patient_profiles, care_links, activity_sessions, doctor_share_tokens.',
    safeguard: 'Encrypted at rest with schema-level prohibitions against diagnostic or cognitive impairment fields.',
  },
];

const L3_EDGES: DiagramEdge[] = [
  {
    id: 'e-l3-fe-fa',
    from: 'l3-frontend',
    to: 'l3-fastapi',
    label: 'HTTPS JSON + JWT',
    x1: 244,
    y1: 169,
    x2: 344,
    y2: 169,
    tone: 'amber',
    bidirectional: true,
    labelDy: -10,
  },
  {
    id: 'e-l3-fa-sa',
    from: 'l3-fastapi',
    to: 'l3-sarvam',
    label: 'POST /api/speak (.wav)',
    x1: 574,
    y1: 146,
    x2: 676,
    y2: 84,
    tone: 'teal',
    bidirectional: true,
    labelDy: -12,
  },
  {
    id: 'e-l3-fa-pg',
    from: 'l3-fastapi',
    to: 'l3-postgres',
    label: 'Async Parameterized SQL',
    x1: 574,
    y1: 192,
    x2: 676,
    y2: 248,
    tone: 'sage',
    bidirectional: true,
    labelDy: 16,
  },
];

interface InteractiveLayerDiagramProps {
  title: string;
  subtitle: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  viewBox: string;
  defaultSelectedId: string;
  ariaLabel: string;
  extraCaption?: string;
}

const InteractiveLayerDiagram: React.FC<InteractiveLayerDiagramProps> = ({
  title,
  subtitle,
  nodes,
  edges,
  viewBox,
  defaultSelectedId,
  ariaLabel,
  extraCaption,
}) => {
  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);
  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const connectedNodeIds = new Set<string>([selectedNode.id]);
  const connectedEdgeIds = new Set<string>();
  edges.forEach((edge) => {
    if (edge.from === selectedNode.id || edge.to === selectedNode.id) {
      connectedEdgeIds.add(edge.id);
      connectedNodeIds.add(edge.from);
      connectedNodeIds.add(edge.to);
    }
  });

  const selectedTone = TONE_STYLES[selectedNode.tone];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-display font-bold text-stone-900">{title}</h2>
          <p className="text-sm text-stone-600 mt-1">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-3 py-1.5">
          <MousePointerClick className="w-3.5 h-3.5 text-teal-700" />
          Click any box to trace its data flow
        </span>
      </div>

      {/* Interactive Layered SVG Flow Diagram */}
      <div className="overflow-x-auto border border-stone-200 rounded-2xl p-4 sm:p-5 bg-[#FAF7F2]">
        <svg viewBox={viewBox} className="w-full min-w-[740px] h-auto" role="img" aria-label={ariaLabel}>
          <defs>
            {(['teal', 'amber', 'sage'] as NodeTone[]).map((tone) => (
              <React.Fragment key={tone}>
                <marker
                  id={`arrow-${tone}-end`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={TONE_STYLES[tone].stroke} />
                </marker>
                <marker
                  id={`arrow-${tone}-start`}
                  viewBox="0 0 10 10"
                  refX="2"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 10 1 L 0 5 L 10 9 z" fill={TONE_STYLES[tone].stroke} />
                </marker>
              </React.Fragment>
            ))}
            <filter id="node-glow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F766E" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Directional Edges */}
          {edges.map((edge) => {
            const isActive = connectedEdgeIds.has(edge.id);
            const strokeColor = TONE_STYLES[edge.tone].stroke;
            const midX = (edge.x1 + edge.x2) / 2 + (edge.labelDx ?? 0);
            const midY = (edge.y1 + edge.y2) / 2 + (edge.labelDy ?? 0);

            return (
              <g
                key={edge.id}
                style={{
                  opacity: isActive ? 1 : 0.22,
                  transition: 'opacity 200ms ease',
                }}
              >
                <line
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={strokeColor}
                  strokeWidth={isActive ? 2.6 : 1.5}
                  strokeDasharray={isActive ? undefined : '4 3'}
                  markerEnd={`url(#arrow-${edge.tone}-end)`}
                  markerStart={edge.bidirectional ? `url(#arrow-${edge.tone}-start)` : undefined}
                />
                <rect
                  x={midX - 58}
                  y={midY - 10}
                  width="116"
                  height="18"
                  rx="6"
                  fill="#FAF7F2"
                  fillOpacity={0.94}
                  stroke={isActive ? strokeColor : '#E7E5E4'}
                  strokeWidth={isActive ? 1 : 0.8}
                />
                <text
                  x={midX}
                  y={midY + 2.5}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={isActive ? 700 : 500}
                  fill={isActive ? strokeColor : '#57534E'}
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Clickable Rounded Node Cards */}
          {nodes.map((node) => {
            const isSelected = node.id === selectedNode.id;
            const isConnected = connectedNodeIds.has(node.id);
            const tone = TONE_STYLES[node.tone];
            const centerX = node.x + node.width / 2;

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${node.label} ${node.sublabel}`}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                style={{
                  cursor: 'pointer',
                  opacity: isConnected ? 1 : 0.58,
                  transition: 'opacity 200ms ease',
                }}
                filter={isSelected ? 'url(#node-glow)' : undefined}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx="14"
                  fill={isSelected ? tone.activeFill : tone.fill}
                  stroke={tone.stroke}
                  strokeWidth={isSelected ? 2.8 : 1.5}
                />
                {/* Layer Badge */}
                <rect
                  x={centerX - 46}
                  y={node.y + 10}
                  width="92"
                  height="18"
                  rx="9"
                  fill={tone.badgeBg}
                />
                <text
                  x={centerX}
                  y={node.y + 22}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill={tone.badgeText}
                >
                  {node.layerTag}
                </text>
                {/* Node Title & Sublabel */}
                <text
                  x={centerX}
                  y={node.y + 47}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fill={tone.titleText}
                >
                  {node.label}
                </text>
                <text
                  x={centerX}
                  y={node.y + 66}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="500"
                  fill="#44403C"
                >
                  {node.sublabel}
                </text>
                {node.id === 'l3-postgres' && (
                  <text
                    x={centerX}
                    y={node.y + 84}
                    textAnchor="middle"
                    fontSize="9.2"
                    fontWeight="600"
                    fill="#3F6212"
                  >
                    activity_sessions · doctor_share_tokens
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Quick Selector Strip + 2-Line Selected Node Details Card */}
      <div className="bg-[#FAF7F2] border border-stone-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${selectedTone.pillClass}`}>
              {selectedNode.layerTag}
            </span>
            <h3 className="text-base sm:text-lg font-display font-bold text-stone-900">
              {selectedNode.label} {selectedNode.sublabel.startsWith('&') || selectedNode.id.startsWith('l2-') || selectedNode.id === 'l3-sarvam' ? selectedNode.sublabel : `— ${selectedNode.sublabel}`}
            </h3>
          </div>
          {extraCaption && <span className="text-xs text-stone-500">{extraCaption}</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="bg-white border border-stone-200 rounded-xl p-3.5 flex items-start gap-2.5">
            <ArrowRightLeft className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <p className="text-stone-700 leading-snug">
              <strong className="text-stone-900">Inputs &amp; Outputs:</strong>{' '}
              {selectedNode.inputsOutputs}
            </p>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl p-3.5 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-stone-700 leading-snug">
              <strong className="text-stone-900">Privacy &amp; Ethical Safeguard:</strong>{' '}
              {selectedNode.safeguard}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ARCH_TABS: { id: ArchTab; label: string }[] = [
  { id: 'l1', label: 'L1 Conceptual' },
  { id: 'l2', label: 'L2 Modules' },
  { id: 'l3', label: 'L3 Technical' },
  { id: 'schema', label: 'PostgreSQL & Dictionary' },
  { id: 'dfd', label: 'Data Flow (DFD)' },
  { id: 'api', label: 'FastAPI Specs' },
  { id: 'algorithm', label: 'Recommendation Engine' },
  { id: 'security', label: 'Security & Privacy' },
];

export const ArchitectureView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ArchTab>('l1');
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(POSTGRES_DDL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="border-b border-stone-200 pb-5 space-y-2">
        <p className="text-sm font-medium text-teal-800">
          System Architecture Blueprint · Aligned with Prototype v0.2 &amp; Target Cloud Stack
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-900">
          LUMA CARE Architecture &amp; Technical Specifications
        </h1>
        <p className="text-sm text-stone-600 max-w-3xl">
          Written in beginner-friendly engineering language while maintaining academic rigor. Every table, API route, and rule matches the active application and defines the target AWS, FastAPI, PostgreSQL, and Scikit-learn roadmap.
        </p>
      </div>

      {/* Tab Selector */}
      <div className="flex flex-wrap gap-1.5 bg-[#F4EFE6] p-1.5 rounded-xl border border-stone-200">
        {ARCH_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-stone-900 shadow-sm font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* L1: Interactive Conceptual Ecosystem */}
      {activeTab === 'l1' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
          <InteractiveLayerDiagram
            title="L1. Conceptual Ecosystem Diagram"
            subtitle="Explore how the three user portals route through consent verification into LUMA CARE and optional ABDM / ABHA health sharing."
            nodes={L1_NODES}
            edges={L1_EDGES}
            viewBox="0 0 980 340"
            defaultSelectedId="l1-gateway"
            ariaLabel="Interactive L1 Conceptual Ecosystem Diagram"
            extraCaption="Soft Teal: Patient & AI · Amber: Caregiver & Consent · Sage: Clinical Interop"
          />
        </section>
      )}

      {/* L2: Interactive Functional Modules */}
      {activeTab === 'l2' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
          <InteractiveLayerDiagram
            title="L2. Functional Modules Architecture"
            subtitle="Interactive map of the five specialized engines powering passwordless elder entry, Indian-language voice companionship, errorless activities, and consented reporting."
            nodes={L2_NODES}
            edges={L2_EDGES}
            viewBox="0 0 960 330"
            defaultSelectedId="l2-voice"
            ariaLabel="Interactive L2 Functional Modules Diagram"
            extraCaption="Zero-Memory Auth -> Voice & Activities -> Passive Affinity -> Clinical Export"
          />
        </section>
      )}

      {/* L3: Interactive Technical Stack & Data Flow */}
      {activeTab === 'l3' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-8">
          <InteractiveLayerDiagram
            title="L3. Technical Stack &amp; Data Flow Pipeline"
            subtitle="Traces live data from the React + Tailwind client through the Python FastAPI REST Gateway to Sarvam AI Bulbul v3 TTS and encrypted PostgreSQL persistence."
            nodes={L3_NODES}
            edges={L3_EDGES}
            viewBox="0 0 960 335"
            defaultSelectedId="l3-fastapi"
            ariaLabel="Interactive L3 Technical Stack Diagram"
            extraCaption="Prototype Express bridge mirrors target FastAPI contracts"
          />

          <div className="overflow-x-auto border-t border-stone-200 pt-6">
            <h3 className="text-base font-display font-bold text-stone-900 mb-3">
              Prototype (v0.2) vs. Target Cloud Stack (v1.0)
            </h3>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-stone-500">
                  <th className="py-3 pr-4 font-semibold">System Layer</th>
                  <th className="py-3 pr-4 font-semibold">Current Prototype (v0.2 Implemented)</th>
                  <th className="py-3 font-semibold">Target Cloud Stack (v1.0 Roadmap)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">Frontend UI</td>
                  <td className="py-3.5 pr-4 text-stone-700">React 19 + TypeScript + Tailwind CSS (Vite SPA) + Recharts</td>
                  <td className="py-3.5 text-stone-700">React SPA hosted on AWS S3 + CloudFront CDN (HTTPS)</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">Voice &amp; Audio</td>
                  <td className="py-3.5 pr-4 text-stone-700">Sarvam AI Bulbul v3 (/api/speak) + Web Speech fallback + Web Audio pentatonic synth</td>
                  <td className="py-3.5 text-stone-700">Sarvam AI Bulbul v3 + Local .wav phrase cache + Bhashini regional neural TTS</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">Backend API</td>
                  <td className="py-3.5 pr-4 text-stone-700">Express TypeScript REST server + FastAPI TTS microservice</td>
                  <td className="py-3.5 text-stone-700">Python FastAPI (async REST + Pydantic validation) on AWS ECS Fargate / App Runner</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">Database</td>
                  <td className="py-3.5 pr-4 text-stone-700">Local session persistence + server JSON store + RFC-4180 CSV export</td>
                  <td className="py-3.5 text-stone-700">PostgreSQL 16 (users, patient_profiles, care_links, activity_sessions, doctor_share_tokens)</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">Auth &amp; RBAC</td>
                  <td className="py-3.5 pr-4 text-stone-700">Zero-Memory Patient Entry (Device Cookie, Kiosk Lock, Permanent QR Badge) + 2-Hr Doctor Pass</td>
                  <td className="py-3.5 text-stone-700">JWT Auth + HttpOnly Device/Kiosk Cookies + Role-Based Access Control across FastAPI</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-stone-900">Personalisation / ML</td>
                  <td className="py-3.5 pr-4 text-stone-700">Deterministic Explainable Affinity Ranker + Peak Time-of-Day insights</td>
                  <td className="py-3.5 text-stone-700">Offline Python + Scikit-learn preference clustering with caregiver override pins</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PostgreSQL Schema & Data Dictionary */}
      {activeTab === 'schema' && (
        <section className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-display font-bold text-stone-900">
                  PostgreSQL Database Schema (DDL)
                </h2>
                <p className="text-sm text-stone-600">
                  Relational schema designed for AWS RDS PostgreSQL with strict non-diagnostic constraints.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg cursor-pointer"
              >
                {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSql ? 'Copied SQL' : 'Copy PostgreSQL DDL'}</span>
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{POSTGRES_DDL}</code>
            </pre>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
            <h2 className="text-xl font-display font-bold text-stone-900">
              Data Dictionary
            </h2>
            {DATA_DICTIONARY.map((table) => (
              <div key={table.tableName} className="space-y-2 border-t border-stone-200/70 pt-4 first:border-t-0 first:pt-0">
                <h3 className="text-base font-mono font-semibold text-teal-800">
                  {table.tableName}
                </h3>
                <p className="text-sm text-stone-600">{table.purpose}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-500">
                        <th className="py-2 pr-4 font-semibold">Column</th>
                        <th className="py-2 pr-4 font-semibold">Type</th>
                        <th className="py-2 pr-4 font-semibold">Constraints</th>
                        <th className="py-2 font-semibold">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {table.columns.map((col) => (
                        <tr key={col.column}>
                          <td className="py-2 pr-4 font-mono text-stone-900">{col.column}</td>
                          <td className="py-2 pr-4 font-mono text-stone-600">{col.type}</td>
                          <td className="py-2 pr-4 text-stone-600">{col.constraints}</td>
                          <td className="py-2 text-stone-700">{col.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Data Flow Diagrams */}
      {activeTab === 'dfd' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-display font-bold text-stone-900">
              Data Flow Diagrams (DFD Level 0 &amp; Level 1)
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Illustrates how preferences, consent checks, engagement sessions, and explainable recommendations flow cleanly.
            </p>
          </div>

          <div className="border border-stone-200 rounded-xl p-4 bg-[#FAF7F2] overflow-x-auto">
            <svg viewBox="0 0 880 320" className="w-full min-w-[680px] h-auto" role="img" aria-label="DFD Level 1 Diagram">
              {/* External Entities */}
              <rect x="20" y="20" width="150" height="58" rx="8" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
              <text x="95" y="53" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">Elder Patient</text>

              <rect x="20" y="130" width="150" height="58" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              <text x="95" y="163" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">Family Caregiver</text>

              <rect x="20" y="240" width="150" height="58" rx="8" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
              <text x="95" y="273" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">Hospital Doctor</text>

              {/* Processes */}
              <circle cx="320" cy="55" r="44" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
              <text x="320" y="50" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">1.0 Run</text>
              <text x="320" y="66" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">Activity</text>

              <circle cx="320" cy="165" r="44" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              <text x="320" y="160" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">2.0 Consent</text>
              <text x="320" y="176" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">&amp; Profile</text>

              <circle cx="320" cy="270" r="42" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
              <text x="320" y="265" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">3.0 Clinic</text>
              <text x="320" y="281" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">Summary</text>

              <circle cx="560" cy="155" r="50" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
              <text x="560" y="149" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">4.0 Explainable</text>
              <text x="560" y="165" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">Recommender</text>

              {/* Data Stores */}
              <rect x="700" y="40" width="160" height="50" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
              <text x="780" y="70" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">D1: Consent &amp; Profile</text>

              <rect x="700" y="130" width="160" height="50" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
              <text x="780" y="160" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">D2: Engagement Logs</text>

              <rect x="700" y="220" width="160" height="50" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
              <text x="780" y="250" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="600">D3: CSV / Handout</text>

              {/* Flow lines */}
              <line x1="170" y1="50" x2="276" y2="50" stroke="#475569" strokeWidth="1.5" />
              <text x="223" y="42" textAnchor="middle" fill="#475569" fontSize="10">Mood &amp; Voice</text>

              <line x1="170" y1="160" x2="276" y2="160" stroke="#475569" strokeWidth="1.5" />
              <text x="223" y="152" textAnchor="middle" fill="#475569" fontSize="10">Interests/Consent</text>

              <line x1="170" y1="270" x2="278" y2="270" stroke="#475569" strokeWidth="1.5" />
              <text x="223" y="262" textAnchor="middle" fill="#475569" fontSize="10">Home Guidance</text>

              <line x1="364" y1="55" x2="700" y2="145" stroke="#475569" strokeWidth="1.2" />
              <line x1="364" y1="165" x2="700" y2="65" stroke="#475569" strokeWidth="1.2" />
              <line x1="362" y1="270" x2="700" y2="165" stroke="#475569" strokeWidth="1.2" />
              <line x1="610" y1="155" x2="700" y2="155" stroke="#475569" strokeWidth="1.2" />
              <line x1="560" y1="105" x2="170" y2="75" stroke="#0f766e" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1="780" y1="180" x2="780" y2="220" stroke="#475569" strokeWidth="1.2" />
            </svg>
          </div>
        </section>
      )}

      {/* FastAPI Specs */}
      {activeTab === 'api' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-display font-bold text-stone-900">
              Python FastAPI REST Specifications
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Target backend endpoints designed with role-based access control and consent verification.
            </p>
          </div>

          <div className="space-y-4">
            {FASTAPI_ENDPOINTS.map((ep) => (
              <div key={ep.path} className="border border-stone-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 font-mono text-sm">
                    <span className="font-bold text-teal-800">{ep.method}</span>
                    <span className="text-stone-900 font-semibold">{ep.path}</span>
                  </div>
                  <span className="text-xs text-stone-500">{ep.roleAccess}</span>
                </div>
                <p className="text-sm text-stone-700">{ep.summary}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  {ep.requestSample && (
                    <div className="bg-[#FAF7F2] border border-stone-200 rounded-lg p-3 overflow-x-auto">
                      <div className="text-stone-500 mb-1">Request Body</div>
                      <code className="text-stone-900">{ep.requestSample}</code>
                    </div>
                  )}
                  <div className="bg-[#FAF7F2] border border-stone-200 rounded-lg p-3 overflow-x-auto">
                    <div className="text-stone-500 mb-1">Response</div>
                    <code className="text-stone-900">{ep.responseSample}</code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendation Algorithm */}
      {activeTab === 'algorithm' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-display font-bold text-stone-900">
              Explainable Rule-Based Recommendation Algorithm
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Transparent weighted scoring implemented in <code className="font-mono">src/engine/recommender.ts</code> — zero black-box inference.
            </p>
          </div>

          <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-5 font-mono text-xs sm:text-sm text-stone-900 space-y-2">
            <div>Score(category) = InterestMatch(0..40) + ComfortHistory(8..25) + VarietyBalance(5..20) + PaceFit(10..15) + CaregiverPin(0 or 30)</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-stone-700">
            <div className="border border-stone-200 rounded-xl p-4 space-y-1">
              <h3 className="font-semibold text-stone-900">Why Rule-Based First?</h3>
              <p>In eldercare, families and researchers must understand why an activity was suggested. Deterministic weights guarantee zero hallucinated explanations and immediate responsiveness even on day one.</p>
            </div>
            <div className="border border-stone-200 rounded-xl p-4 space-y-1">
              <h3 className="font-semibold text-stone-900">Future Scikit-learn Path</h3>
              <p>Once consented cloud datasets grow, offline Python pipelines using Scikit-learn (e.g., Ridge Regression or interpretable Decision Trees on comfort tags) can tune weights while keeping caregiver override pins supreme.</p>
            </div>
          </div>
        </section>
      )}

      {/* Security & Privacy */}
      {activeTab === 'security' && (
        <section className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-display font-bold text-stone-900">
              Security, Privacy &amp; Healthcare Ethical Framework
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Designed around dignity, data minimisation, explicit consent, and strict non-diagnostic boundaries.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-stone-500">
                  <th className="py-3 pr-4 font-semibold">Control Domain</th>
                  <th className="py-3 pr-4 font-semibold">Implemented in Prototype (v0.2)</th>
                  <th className="py-3 font-semibold">Target Cloud Hardening (AWS + FastAPI)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SECURITY_PRIVACY_CONTROLS.map((row) => (
                  <tr key={row.layer}>
                    <td className="py-3.5 pr-4 font-semibold text-stone-900">{row.layer}</td>
                    <td className="py-3.5 pr-4 text-stone-700">{row.currentMvp}</td>
                    <td className="py-3.5 text-stone-700">{row.targetCloud}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
