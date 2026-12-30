export interface AcademicSection {
  id: string;
  number: string;
  title: string;
  evidenceTag: 'Implemented in Prototype' | 'Literature & Methodology' | 'Proposed Cloud & Evaluation';
  summary: string;
  paragraphs: string[];
  bulletPoints?: string[];
}

export const ACADEMIC_SECTIONS: AcademicSection[] = [
  {
    id: 'abstract',
    number: '01',
    title: 'Abstract & Introduction',
    evidenceTag: 'Implemented in Prototype',
    summary:
      'LUMA CARE (A Beautiful Mind 2.0) addresses the need for simple-language, multilingual cognitive engagement supporting dementia patients, family caregivers, and hospital care teams.',
    paragraphs: [
      'Older adults experiencing age-related memory difficulties or living with dementia benefit from calm, familiar daily engagement rather than stressful testing interfaces. Many digital tools fail elder patients by using complex technical wording, English-only menus, or pass/fail scoring, while providing little support for family caregivers or hospital memory clinics introducing home-care routines.',
      'Building incrementally on Suzan’s Version 0.1 MVP, LUMA CARE v0.2 implements three clear user views: a simplified Patient interface written in everyday words across five languages (English, Hindi, Bengali, Tamil, and Kannada), a Caregiver Hub for personalisation and CSV record tracking, and a Doctor View designed to help hospital clinicians introduce the platform safely during clinic visits and discharge planning.',
    ],
  },
  {
    id: 'problem-objectives',
    number: '02',
    title: 'Problem Statement & Primary Objectives',
    evidenceTag: 'Implemented in Prototype',
    summary:
      'Reducing cognitive reading load for elder patients while connecting family caregivers and hospital introduction workflows.',
    paragraphs: [
      'Even well-intentioned cognitive apps become unusable for someone living with dementia when buttons say "Finish & Reflect" or display confusing recommendation math scores. At the same time, doctors in memory clinics and geriatric wards often want a safe, non-pharmacological tool they can recommend to families before discharge—without turning the app into a clinical diagnostic test.',
    ],
    bulletPoints: [
      'Provide ultra-simple, warm, everyday wording and large touch targets in the Patient View across 5 Indian/global languages.',
      'Support Caregivers with interest selection, comfort observation logging, explicit consent controls, and CSV export.',
      'Enable Hospital Doctors to onboard families with starter language/pacing settings, view consented comfort summaries, and generate hospital-to-home family handouts.',
      'Deliver explainable, rule-based recommendations without exposing confusing numeric weights to the elder patient.',
      'Define a scalable migration path to Python FastAPI, PostgreSQL, AWS cloud hosting, and future Scikit-learn modelling.',
    ],
  },
  {
    id: 'literature',
    number: '03',
    title: 'Evidence-Based Literature Review',
    evidenceTag: 'Literature & Methodology',
    summary:
      'Grounded in Cognitive Stimulation Therapy (CST), Reminiscence Therapy, plain-language dementia UX, and Explainable AI.',
    paragraphs: [
      'Non-pharmacological interventions—notably Cognitive Stimulation Therapy (Spector et al.) and Reminiscence Therapy (Woods et al.)—emphasise errorless, socially meaningful, interest-aligned engagement over repetitive cognitive drilling. The WHO Global Action Plan on Dementia likewise underscores family caregiver support and culturally adapted communication.',
      'Dementia-friendly HCI research highlights plain concrete vocabulary ("Start", "Listen", "Go Back", "Happy", "Calm"), uncluttered screens, >= 48px touch targets, and calm voice narration as critical to preserving autonomy and dignity. Explainable AI (XAI) studies further confirm that caregivers and clinicians trust recommendations more when plain-language reasons are visible.',
    ],
  },
  {
    id: 'methodology',
    number: '04',
    title: 'Research Methodology & Ethical Boundaries',
    evidenceTag: 'Literature & Methodology',
    summary:
      'Iterative Design Science Research (DSR) enforcing strict non-diagnostic boundaries across home and hospital settings.',
    paragraphs: [
      'The project follows incremental Design Science Research: Version 0.1 MVP established core multilingual activities, voice assist, and local persistence; Version 0.2 refines patient readability for dementia accessibility, introduces the Hospital Doctor view, formalises L1–L3 architectures, and enforces granular consent controls.',
      'Ethical Guardrail: Across Patient, Caregiver, and Doctor interfaces, LUMA CARE never diagnoses dementia, never infers cognitive severity from activity duration or choices, and gates clinician summaries behind explicit patient/caregiver consent.',
    ],
  },
  {
    id: 'design-implementation',
    number: '05',
    title: 'System Design & Incremental Implementation',
    evidenceTag: 'Implemented in Prototype',
    summary:
      'Three-role architecture (Patient, Caregiver, Doctor) aligned 1-to-1 with target FastAPI and PostgreSQL schemas.',
    paragraphs: [
      'In the implemented prototype, the Patient View removes numeric rule scores, technical jargon, and memory-burdening logins. Patients enter without passwords or PINs via three zero-memory modes managed by caregivers: a Persistent Device session on a dedicated tablet, Caregiver-Launched Kiosk Mode (locked across browser reloads until verified caregiver unlock), or a printed QR badge scanned on shared tablets.',
      'Across activities, the Patient View displays simple everyday titles ("Words & Sayings", "Photos & Stories", "Music & Sounds", "Match the Flowers", "Daily Steps", "Calm Breathing") and one-line warm reasons ("You enjoy Classical Music"). Meanwhile, the Caregiver Hub retains full transparency into the deterministic rule engine, and the Doctor View connects via caregiver-approved Share Codes (`care_links`) for consented hospital transition summaries.',
    ],
  },
  {
    id: 'testing-evaluation',
    number: '06',
    title: 'Testing & Evaluation Plan (Actual vs. Proposed)',
    evidenceTag: 'Proposed Cloud & Evaluation',
    summary:
      'Separating verified prototype software checks from proposed clinical/hospital usability studies.',
    paragraphs: [
      'Actual Implemented Verification: Static TypeScript validation, Vite production build verification, deterministic rule-engine checks, Web Speech API multilingual voice synthesis checks, and RFC-4180 CSV / family handout export verification.',
      'Proposed Academic Evaluation (Not Yet Executed): Future ethics-approved pilot testing in geriatric outpatient clinics would evaluate patient comprehension of simplified labels, caregiver burden/usability via System Usability Scale (SUS), WCAG 2.1 AA audits, and clinician feedback on hospital-to-home onboarding workflows.',
    ],
  },
  {
    id: 'results-discussion',
    number: '07',
    title: 'Prototype Outcomes & Discussion',
    evidenceTag: 'Implemented in Prototype',
    summary:
      'Shows how one platform can adapt its language complexity by user role—ultra-simple for patients, structured for caregivers and hospital clinicians.',
    paragraphs: [
      'Separating the cognitive simplicity needed by an elder dementia patient from the structured oversight needed by caregivers and doctors resolves a common tension in healthcare software: patients experience warmth and clarity without feeling tested, while families and doctors gain practical coordination tools.',
    ],
  },
  {
    id: 'limitations-future',
    number: '08',
    title: 'Limitations & Future Scope',
    evidenceTag: 'Proposed Cloud & Evaluation',
    summary:
      'Browser voice/storage limitations today and planned AWS, FastAPI, PostgreSQL, and Scikit-learn evolution.',
    paragraphs: [
      'Current Prototype Limitations: (1) Browser Web Speech API availability for Hindi, Bengali, Tamil, and Kannada varies by device; (2) Data currently persists in browser localStorage rather than multi-device hospital/home sync; (3) No human-subject hospital trial has been conducted yet.',
      'Future Scope: Deploying FastAPI + PostgreSQL on AWS with RBAC authentication across Patient, Caregiver, and Doctor accounts, integrating cloud neural regional TTS, and running offline Python/Scikit-learn preference studies on consented comfort logs.',
    ],
  },
  {
    id: 'references',
    number: '09',
    title: 'Key References & 10-Slide Viva Outline',
    evidenceTag: 'Literature & Methodology',
    summary:
      'Evidence-based references and structured viva defense outline.',
    paragraphs: [
      'References: (1) WHO (2017), Global Action Plan on the Public Health Response to Dementia 2017–2025; (2) Spector, A. et al. (2003), Cognitive Stimulation Therapy for dementia, British Journal of Psychiatry; (3) Woods, B. et al. (2018), Reminiscence therapy for dementia, Cochrane Reviews; (4) W3C (2018/2023), WCAG 2.1 Accessibility Guidelines; (5) Government of India (2023), Digital Personal Data Protection (DPDP) Act.',
    ],
    bulletPoints: [
      'Slide 1: Title, Project Vision & LUMA CARE Identity (Built on v0.1 MVP)',
      'Slide 2: Multilingual & Plain-Language Gap for Elder Dementia Patients',
      'Slide 3: Three-Role Ecosystem: Patient, Caregiver & Hospital Doctor',
      'Slide 4: Evidence Base (CST, Reminiscence Therapy, Dementia-Friendly UX, XAI)',
      'Slide 5: Ethical Boundaries (Non-Diagnostic, Consent-First Sharing)',
      'Slide 6: L1/L2/L3 Architecture & Target AWS + FastAPI + PostgreSQL Stack',
      'Slide 7: Database Schema, RBAC & Explainable Recommendation Engine',
      'Slide 8: Live Prototype Walkthrough (5 Languages, 6 Simple Activities, Caregiver & Doctor Views)',
      'Slide 9: Verification Completed vs. Proposed Hospital Pilot Evaluation',
      'Slide 10: Limitations, Future Scikit-learn Integration & Conclusion',
    ],
  },
];

export function generateAcademicMarkdownExport(): string {
  const lines: string[] = [
    '# A Beautiful Mind 2.0 — LUMA CARE',
    '## Multilingual Personalised Cognitive Engagement and Caregiver Support Platform',
    '',
    '> **Ethical Boundary:** LUMA CARE is a non-diagnostic cognitive engagement platform for patients, family caregivers, and hospital care teams. It does not diagnose, treat, or infer dementia from activity performance.',
    '',
  ];

  for (const sec of ACADEMIC_SECTIONS) {
    lines.push(`## ${sec.number}. ${sec.title}`);
    lines.push(`*Status: ${sec.evidenceTag}*`);
    lines.push('');
    lines.push(`**Summary:** ${sec.summary}`);
    lines.push('');
    for (const p of sec.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (sec.bulletPoints) {
      for (const b of sec.bulletPoints) {
        lines.push(`- ${b}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}
