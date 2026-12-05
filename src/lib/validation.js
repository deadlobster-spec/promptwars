/**
 * Validation & Sanitization Utilities
 * Pure functions for input validation, file validation, and verdict normalization.
 * No side effects, no external dependencies.
 */

/**
 * Maximum allowed text input length (characters)
 */
export const MAX_TEXT_LENGTH = 5000;

/**
 * Allowed image MIME types and max size (bytes)
 */
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Allowed audio MIME types and max size (bytes)
 */
export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'audio/webm',
  'audio/x-m4a'
];
export const MAX_AUDIO_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Submit cooldown in milliseconds
 */
export const SUBMIT_COOLDOWN = 2000;

/**
 * Sanitizes text input by removing control characters and trimming.
 * @param {string} input - Raw user input
 * @returns {string} Sanitized text
 */
export function sanitizeText(input) {
  if (typeof input !== 'string') return '';
  // Remove control characters except newlines and tabs
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

/**
 * Validates text input length and content.
 * @param {string} input - Sanitized text input
 * @returns {object} { valid: boolean, error?: string }
 */
export function validateText(input) {
  const sanitized = sanitizeText(input);
  if (!sanitized) {
    return { valid: false, error: 'Please enter a message or call script to check.' };
  }
  if (sanitized.length > MAX_TEXT_LENGTH) {
    return { valid: false, error: `Message is too long. Maximum ${MAX_TEXT_LENGTH} characters allowed.` };
  }
  return { valid: true, sanitized };
}

/**
 * Validates an image file (MIME type and size).
 * @param {File} file - File object from input
 * @returns {object} { valid: boolean, error?: string }
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file.' };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Please upload PNG, JPG, or WebP.' };
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return { valid: false, error: 'Image is too large. Maximum 5MB allowed.' };
  }
  return { valid: true };
}

/**
 * Validates an audio file (MIME type and size).
 * @param {File} file - File object from input
 * @returns {object} { valid: boolean, error?: string }
 */
export function validateAudioFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an audio file.' };
  }
  if (!ALLOWED_AUDIO_TYPES.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Please upload MP3, WAV, OGG, M4A, or WebM.' };
  }
  if (file.size > MAX_AUDIO_SIZE) {
    return { valid: false, error: 'Audio file is too large. Maximum 10MB allowed.' };
  }
  return { valid: true };
}

/**
 * Normalizes and validates Gemini API response.
 * Handles malformed JSON, markdown fences, and missing fields.
 * @param {string} rawText - Raw response text from Gemini
 * @returns {object} Normalized verdict object
 */
export function normalizeVerdict(rawText) {
  const defaultVerdict = {
    verdict: 'SUSPICIOUS',
    riskScore: 50,
    scamType: 'Unknown',
    headline: 'Could not determine. Please verify independently.',
    immediateSteps: [
      'Do not share personal or financial information.',
      'Contact the official organization directly using a known number.',
      'Talk to a trusted family member or friend.'
    ],
    hookTacticsDetected: [],
    legalRealityCheck: 'Always verify unexpected demands through official channels.',
    familyAlertText: 'I received a suspicious message/call. Please check on me.'
  };

  if (!rawText || typeof rawText !== 'string') {
    return defaultVerdict;
  }

  let parsed;
  try {
    // Strip markdown code fences if present
    let cleaned = rawText.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    }
    parsed = JSON.parse(cleaned);
  } catch {
    // Try to extract JSON object from text
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        parsed = JSON.parse(match[0]);
      } catch {
        return defaultVerdict;
      }
    } else {
      return defaultVerdict;
    }
  }

  // Normalize and validate required fields
  const verdict = normalizeVerdictField(parsed.verdict);
  const riskScore = normalizeRiskScore(parsed.riskScore);
  const scamType = typeof parsed.scamType === 'string' && parsed.scamType.trim()
    ? parsed.scamType.trim()
    : 'Unknown';
  const headline = typeof parsed.headline === 'string' && parsed.headline.trim()
    ? parsed.headline.trim().slice(0, 120)
    : defaultVerdict.headline;
  const immediateSteps = normalizeSteps(parsed.immediateSteps);
  const hookTacticsDetected = normalizeTactics(parsed.hookTacticsDetected);
  const legalRealityCheck = typeof parsed.legalRealityCheck === 'string' && parsed.legalRealityCheck.trim()
    ? parsed.legalRealityCheck.trim().slice(0, 300)
    : defaultVerdict.legalRealityCheck;
  const familyAlertText = typeof parsed.familyAlertText === 'string' && parsed.familyAlertText.trim()
    ? parsed.familyAlertText.trim().slice(0, 200)
    : defaultVerdict.familyAlertText;

  return {
    verdict,
    riskScore,
    scamType,
    headline,
    immediateSteps,
    hookTacticsDetected,
    legalRealityCheck,
    familyAlertText
  };
}

/**
 * Normalizes verdict field to allowed values.
 */
function normalizeVerdictField(value) {
  const allowed = ['SCAM', 'SUSPICIOUS', 'SAFE'];
  const normalized = String(value || '').toUpperCase().trim();
  return allowed.includes(normalized) ? normalized : 'SUSPICIOUS';
}

/**
 * Normalizes risk score to 0-100 integer.
 */
function normalizeRiskScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 50;
  return Math.max(0, Math.min(100, Math.round(num)));
}

/**
 * Normalizes immediate steps to array of 3 strings.
 */
function normalizeSteps(value) {
  const defaultSteps = [
    'Do not share personal or financial information.',
    'Contact the official organization directly using a known number.',
    'Talk to a trusted family member or friend.'
  ];
  if (!Array.isArray(value)) return defaultSteps;
  const steps = value
    .filter(s => typeof s === 'string' && s.trim())
    .map(s => s.trim().slice(0, 200))
    .slice(0, 3);
  return steps.length === 3 ? steps : defaultSteps;
}

/**
 * Normalizes hook tactics to array of {tactic, evidence} objects.
 * Requires original object to have a 'tactic' property (not just evidence).
 */
function normalizeTactics(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter(t => t && typeof t === 'object' && Object.prototype.hasOwnProperty.call(t, 'tactic'))
    .map(t => ({
      tactic: typeof t.tactic === 'string' ? t.tactic.trim().slice(0, 60) : 'Unknown tactic',
      evidence: typeof t.evidence === 'string' ? t.evidence.trim().slice(0, 200) : ''
    }))
    .filter(t => t.tactic && t.evidence)
    .slice(0, 5);
}

/**
 * Validates preset data integrity.
 * @param {object} preset - Preset object
 * @returns {boolean}
 */
export function validatePreset(preset) {
  return (
    preset &&
    typeof preset.id === 'string' &&
    typeof preset.type === 'string' &&
    typeof preset.label === 'string' &&
    typeof preset.description === 'string' &&
    typeof preset.variant === 'string' &&
    typeof preset.content === 'string' &&
    preset.content.length > 0
  );
}

/**
 * Validates all presets array.
 * @param {Array} presets - Array of preset objects
 * @returns {boolean}
 */
export function validatePresets(presets) {
  return Array.isArray(presets) && presets.length > 0 && presets.every(validatePreset);
}

/**
 * Creates a submit cooldown guard.
 * @returns {object} { canSubmit: boolean, setSubmitting: function, reset: function }
 */
export function createSubmitCooldown() {
  let lastSubmit = 0;
  return {
    canSubmit: () => Date.now() - lastSubmit >= SUBMIT_COOLDOWN,
    setSubmitting: () => { lastSubmit = Date.now(); },
    reset: () => { lastSubmit = 0; }
  };
}