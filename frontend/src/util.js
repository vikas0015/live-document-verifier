export const DOC_TYPES = ['Passport', 'Visa', 'Aadhaar', 'PAN Card', 'Driving License', 'Other'];

export const STATUS = {
  GENUINE: { label: 'Genuine', tone: 'lime', blurb: 'Passed every gate' },
  INCOMPLETE_SUBMISSION: { label: 'Incomplete', tone: 'amber', blurb: 'A required side is missing' },
  MANUAL_REVIEW: { label: 'Manual review', tone: 'amber', blurb: 'Evidence is not conclusive' },
  SUSPICIOUS: { label: 'Suspicious', tone: 'ember', blurb: 'Signals disagree with the document' },
  ALTERED: { label: 'Altered', tone: 'rose', blurb: 'Evidence of post-print editing' },
  AI_GENERATED: { label: 'AI-generated', tone: 'magenta', blurb: 'Synthetic document image' },
  AI_GENERATED_AND_ALTERED: { label: 'AI-generated & altered', tone: 'magenta', blurb: 'Synthetic and edited' },
};
export const statusMeta = (s) => STATUS[s] || { label: (s || 'Unknown').replaceAll('_', ' '), tone: 'amber', blurb: '' };

const REASONS = {
  AI_DETECTOR_OFFLINE_GENUINE_WITHHELD: 'The AI-generation detector is offline, so an authentic verdict is withheld.',
  DOCUMENT_STRUCTURE_VALID: 'Layout, anchors and required fields match the document specification.',
  ALL_REQUIRED_FIELDS_RESOLVED: 'Every mandatory field was found and bound to the right label.',
  AI_EVIDENCE_LOW: 'AI-generation evidence is low.',
  ALTERATION_EVIDENCE_LOW: 'No strong sign of post-print alteration.',
  AUTHENTICITY_CONFIRMED_BY_MULTI_FAMILY_CONSENSUS: 'Independent evidence families agree the document is authentic.',
  NOTE_PIXEL_FORENSICS_LIMITED_BY_SCANNER_PREPROCESSING: 'Scanner or app preprocessing limits how much pixel-level forensics can prove.',
  INCOMPLETE_SUBMISSION_MISSING_SIDE: 'One side of the document was not submitted.',
};
export const reasonText = (c) => REASONS[c] || c.replaceAll('_', ' ').toLowerCase().replace(/^./, (m) => m.toUpperCase());

export const pct = (v) => (v == null || Number.isNaN(+v) ? '—' : `${Math.round(+v * 100)}%`);
export const fmtDate = (d) => (d ? new Date(d.endsWith?.('Z') ? d : d + 'Z').toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—');
