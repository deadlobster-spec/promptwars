/**
 * Validation Utilities Unit Tests
 * Uses Node's built-in test runner (node:test) and assert/strict
 */
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeText,
  validateText,
  validateImageFile,
  validateAudioFile,
  normalizeVerdict,
  validatePreset,
  validatePresets,
  createSubmitCooldown,
  MAX_TEXT_LENGTH,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  ALLOWED_AUDIO_TYPES,
  MAX_AUDIO_SIZE,
  SUBMIT_COOLDOWN
} from '../validation.js';

// Helper to create a mock File object
function createMockFile(name, type, size) {
  const file = new Blob(['x'.repeat(size)], { type });
  Object.defineProperty(file, 'name', { value: name });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('sanitizeText', () => {
  test('removes control characters', () => {
    const input = 'Hello\x00World\x1FTest';
    assert.equal(sanitizeText(input), 'HelloWorldTest');
  });

  test('preserves newlines and tabs', () => {
    const input = 'Line 1\nLine 2\tTabbed';
    assert.equal(sanitizeText(input), 'Line 1\nLine 2\tTabbed');
  });

  test('trims whitespace', () => {
    const input = '  Hello World  ';
    assert.equal(sanitizeText(input), 'Hello World');
  });

  test('handles empty string', () => {
    assert.equal(sanitizeText(''), '');
  });

  test('handles non-string input', () => {
    assert.equal(sanitizeText(null), '');
    assert.equal(sanitizeText(undefined), '');
    assert.equal(sanitizeText(123), '');
  });
});

describe('validateText', () => {
  test('returns valid for normal text', () => {
    const result = validateText('This is a test message');
    assert.ok(result.valid);
    assert.equal(result.sanitized, 'This is a test message');
  });

  test('rejects empty string', () => {
    const result = validateText('');
    assert.ok(!result.valid);
    assert.ok(result.error.includes('enter a message'));
  });

  test('rejects whitespace only', () => {
    const result = validateText('   \n\t  ');
    assert.ok(!result.valid);
  });

  test('rejects text exceeding max length', () => {
    const longText = 'x'.repeat(MAX_TEXT_LENGTH + 1);
    const result = validateText(longText);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('too long'));
  });

  test('accepts text at max length', () => {
    const maxText = 'x'.repeat(MAX_TEXT_LENGTH);
    const result = validateText(maxText);
    assert.ok(result.valid);
  });

  test('sanitizes control characters', () => {
    const result = validateText('Test\x00message\x1F');
    assert.ok(result.valid);
    assert.equal(result.sanitized, 'Testmessage');
  });
});

describe('validateImageFile', () => {
  test('accepts valid PNG', () => {
    const file = createMockFile('test.png', 'image/png', 1024);
    const result = validateImageFile(file);
    assert.ok(result.valid);
  });

  test('accepts valid JPEG', () => {
    const file = createMockFile('test.jpg', 'image/jpeg', 1024);
    const result = validateImageFile(file);
    assert.ok(result.valid);
  });

  test('accepts valid WebP', () => {
    const file = createMockFile('test.webp', 'image/webp', 1024);
    const result = validateImageFile(file);
    assert.ok(result.valid);
  });

  test('rejects invalid MIME type', () => {
    const file = createMockFile('test.gif', 'image/gif', 1024);
    const result = validateImageFile(file);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('Invalid file type'));
  });

  test('rejects file exceeding size limit', () => {
    const file = createMockFile('large.png', 'image/png', MAX_IMAGE_SIZE + 1);
    const result = validateImageFile(file);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('too large'));
  });

  test('accepts file at size limit', () => {
    const file = createMockFile('limit.png', 'image/png', MAX_IMAGE_SIZE);
    const result = validateImageFile(file);
    assert.ok(result.valid);
  });

  test('rejects null/undefined', () => {
    const result = validateImageFile(null);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('select an image'));
  });
});

describe('validateAudioFile', () => {
  test('accepts valid MP3', () => {
    const file = createMockFile('test.mp3', 'audio/mpeg', 1024);
    const result = validateAudioFile(file);
    assert.ok(result.valid);
  });

  test('accepts valid WAV', () => {
    const file = createMockFile('test.wav', 'audio/wav', 1024);
    const result = validateAudioFile(file);
    assert.ok(result.valid);
  });

  test('accepts valid OGG', () => {
    const file = createMockFile('test.ogg', 'audio/ogg', 1024);
    const result = validateAudioFile(file);
    assert.ok(result.valid);
  });

  test('accepts valid MP4/M4A', () => {
    const file = createMockFile('test.m4a', 'audio/mp4', 1024);
    const result = validateAudioFile(file);
    assert.ok(result.valid);
  });

  test('accepts valid WebM', () => {
    const file = createMockFile('test.webm', 'audio/webm', 1024);
    const result = validateAudioFile(file);
    assert.ok(result.valid);
  });

  test('accepts x-m4a', () => {
    const file = createMockFile('test.m4a', 'audio/x-m4a', 1024);
    const result = validateAudioFile(file);
    assert.ok(result.valid);
  });

  test('rejects invalid MIME type', () => {
    const file = createMockFile('test.flac', 'audio/flac', 1024);
    const result = validateAudioFile(file);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('Invalid file type'));
  });

  test('rejects file exceeding size limit', () => {
    const file = createMockFile('large.mp3', 'audio/mpeg', MAX_AUDIO_SIZE + 1);
    const result = validateAudioFile(file);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('too large'));
  });

  test('rejects null/undefined', () => {
    const result = validateAudioFile(null);
    assert.ok(!result.valid);
    assert.ok(result.error.includes('select an audio'));
  });
});

describe('normalizeVerdict', () => {
  const validScamResponse = JSON.stringify({
    verdict: 'SCAM',
    riskScore: 95,
    scamType: 'Digital Arrest / Fake CBI Extortion',
    headline: 'Hang up immediately — this is a scam.',
    immediateSteps: [
      'Hang up the call right now.',
      'Call 1930 to report the scam.',
      'Tell a family member what happened.'
    ],
    hookTacticsDetected: [
      { tactic: 'Forced Isolation', evidence: 'Do not tell your family' },
      { tactic: 'Fake Legal Threat', evidence: 'You are under digital arrest' }
    ],
    legalRealityCheck: 'No digital arrest exists in Indian law. Police never arrest on video calls.',
    familyAlertText: 'I got a scam call pretending to be CBI. Please check on me.'
  });

  test('normalizes valid SCAM response', () => {
    const result = normalizeVerdict(validScamResponse);
    assert.equal(result.verdict, 'SCAM');
    assert.equal(result.riskScore, 95);
    assert.equal(result.scamType, 'Digital Arrest / Fake CBI Extortion');
    assert.equal(result.headline, 'Hang up immediately — this is a scam.');
    assert.equal(result.immediateSteps.length, 3);
    assert.equal(result.hookTacticsDetected.length, 2);
    assert.equal(result.legalRealityCheck, 'No digital arrest exists in Indian law. Police never arrest on video calls.');
    assert.equal(result.familyAlertText, 'I got a scam call pretending to be CBI. Please check on me.');
  });

  test('normalizes valid SAFE response', () => {
    const safeResponse = JSON.stringify({
      verdict: 'SAFE',
      riskScore: 10,
      scamType: 'Legitimate Notification',
      headline: 'This message looks genuine.',
      immediateSteps: [
        'No action needed.',
        'Continue as normal.',
        'Stay alert for unexpected requests.'
      ],
      hookTacticsDetected: [],
      legalRealityCheck: 'This appears to be a normal notification.',
      familyAlertText: 'Received a normal delivery notification.'
    });
    const result = normalizeVerdict(safeResponse);
    assert.equal(result.verdict, 'SAFE');
    assert.equal(result.riskScore, 10);
  });

  test('handles markdown code fences', () => {
    const fenced = '```json\n' + validScamResponse + '\n```';
    const result = normalizeVerdict(fenced);
    assert.equal(result.verdict, 'SCAM');
  });

  test('handles extra whitespace', () => {
    const result = normalizeVerdict('  ' + validScamResponse + '  ');
    assert.equal(result.verdict, 'SCAM');
  });

  test('falls back for malformed JSON', () => {
    const result = normalizeVerdict('not json at all');
    assert.equal(result.verdict, 'SUSPICIOUS');
    assert.equal(result.riskScore, 50);
  });

  test('falls back for null/undefined', () => {
    assert.equal(normalizeVerdict(null).verdict, 'SUSPICIOUS');
    assert.equal(normalizeVerdict(undefined).verdict, 'SUSPICIOUS');
    assert.equal(normalizeVerdict('').verdict, 'SUSPICIOUS');
  });

  test('normalizes verdict case-insensitively', () => {
    const lower = JSON.stringify({ ...JSON.parse(validScamResponse), verdict: 'scam' });
    assert.equal(normalizeVerdict(lower).verdict, 'SCAM');

    const mixed = JSON.stringify({ ...JSON.parse(validScamResponse), verdict: 'ScAm' });
    assert.equal(normalizeVerdict(mixed).verdict, 'SCAM');
  });

  test('clamps risk score to 0-100', () => {
    const high = JSON.stringify({ ...JSON.parse(validScamResponse), riskScore: 150 });
    assert.equal(normalizeVerdict(high).riskScore, 100);

    const low = JSON.stringify({ ...JSON.parse(validScamResponse), riskScore: -10 });
    assert.equal(normalizeVerdict(low).riskScore, 0);

    const float = JSON.stringify({ ...JSON.parse(validScamResponse), riskScore: 42.7 });
    assert.equal(normalizeVerdict(float).riskScore, 43);
  });

  test('handles missing fields with defaults', () => {
    const minimal = JSON.stringify({ verdict: 'SCAM' });
    const result = normalizeVerdict(minimal);
    assert.equal(result.verdict, 'SCAM');
    assert.equal(result.riskScore, 50);
    assert.equal(result.immediateSteps.length, 3);
    assert.ok(result.headline.length > 0);
  });

  test('limits immediate steps to 3', () => {
    const manySteps = JSON.stringify({
      ...JSON.parse(validScamResponse),
      immediateSteps: ['1', '2', '3', '4', '5']
    });
    const result = normalizeVerdict(manySteps);
    assert.equal(result.immediateSteps.length, 3);
  });

  test('limits hook tactics to 5', () => {
    const manyTactics = JSON.stringify({
      ...JSON.parse(validScamResponse),
      hookTacticsDetected: Array(10).fill({ tactic: 'Test', evidence: 'Evidence' })
    });
    const result = normalizeVerdict(manyTactics);
    assert.equal(result.hookTacticsDetected.length, 5);
  });

  test('filters invalid hook tactics', () => {
    const mixed = JSON.stringify({
      ...JSON.parse(validScamResponse),
      hookTacticsDetected: [
        { tactic: 'Valid', evidence: 'Good' },
        { tactic: '', evidence: 'Bad' },
        { evidence: 'Missing tactic' },
        null,
        { tactic: 'Also valid', evidence: 'Also good' }
      ]
    });
    const result = normalizeVerdict(mixed);
    assert.equal(result.hookTacticsDetected.length, 2);
  });

  test('extracts JSON from text with extra content', () => {
    const text = 'Here is the result: ' + validScamResponse + ' End of response.';
    const result = normalizeVerdict(text);
    assert.equal(result.verdict, 'SCAM');
  });

  test('truncates overly long fields', () => {
    const longHeadline = 'x'.repeat(200);
    const response = JSON.stringify({ ...JSON.parse(validScamResponse), headline: longHeadline });
    const result = normalizeVerdict(response);
    assert.ok(result.headline.length <= 120);

    const longScamType = 'x'.repeat(200);
    const response2 = JSON.stringify({ ...JSON.parse(validScamResponse), scamType: longScamType });
    const result2 = normalizeVerdict(response2);
    assert.ok(result2.scamType.length <= 200);
  });
});

describe('validatePreset', () => {
  const validPreset = {
    id: 'test-1',
    type: 'call',
    label: 'Test Preset',
    description: 'A test preset description',
    variant: 'scam',
    content: 'Test content'
  };

  test('accepts valid preset', () => {
    assert.ok(validatePreset(validPreset));
  });

  test('rejects missing id', () => {
    const { id, ...rest } = validPreset;
    assert.ok(!validatePreset(rest));
  });

  test('rejects missing type', () => {
    const { type, ...rest } = validPreset;
    assert.ok(!validatePreset(rest));
  });

  test('rejects missing label', () => {
    const { label, ...rest } = validPreset;
    assert.ok(!validatePreset(rest));
  });

  test('rejects missing description', () => {
    const { description, ...rest } = validPreset;
    assert.ok(!validatePreset(rest));
  });

  test('rejects missing variant', () => {
    const { variant, ...rest } = validPreset;
    assert.ok(!validatePreset(rest));
  });

  test('rejects missing content', () => {
    const { content, ...rest } = validPreset;
    assert.ok(!validatePreset(rest));
  });

  test('rejects empty content', () => {
    assert.ok(!validatePreset({ ...validPreset, content: '' }));
  });

  test('rejects non-object', () => {
    assert.ok(!validatePreset(null));
    assert.ok(!validatePreset('string'));
    assert.ok(!validatePreset(123));
  });
});

describe('validatePresets', () => {
  const validPresets = [
    { id: '1', type: 'call', label: 'A', description: 'D', variant: 'scam', content: 'C' },
    { id: '2', type: 'warrant', label: 'B', description: 'D', variant: 'scam', content: 'C' },
    { id: '3', type: 'safe', label: 'C', description: 'D', variant: 'safe', content: 'C' }
  ];

  test('accepts valid array', () => {
    assert.ok(validatePresets(validPresets));
  });

  test('rejects non-array', () => {
    assert.ok(!validatePresets('not array'));
    assert.ok(!validatePresets(null));
  });

  test('rejects array with invalid preset', () => {
    const mixed = [...validPresets, { id: '4', type: 'call' }];
    assert.ok(!validatePresets(mixed));
  });

  test('rejects empty array', () => {
    assert.ok(!validatePresets([]));
  });
});

describe('createSubmitCooldown', () => {
  test('allows first submit', () => {
    const cooldown = createSubmitCooldown();
    assert.ok(cooldown.canSubmit());
  });

  test('blocks rapid submits', () => {
    const cooldown = createSubmitCooldown();
    cooldown.setSubmitting();
    assert.ok(!cooldown.canSubmit());
  });

  test('allows submit after cooldown', async () => {
    const cooldown = createSubmitCooldown();
    cooldown.setSubmitting();
    assert.ok(!cooldown.canSubmit());
    await new Promise(r => setTimeout(r, SUBMIT_COOLDOWN + 10));
    assert.ok(cooldown.canSubmit());
  });

  test('reset clears cooldown', () => {
    const cooldown = createSubmitCooldown();
    cooldown.setSubmitting();
    assert.ok(!cooldown.canSubmit());
    cooldown.reset();
    assert.ok(cooldown.canSubmit());
  });

  test('each instance has independent state', () => {
    const c1 = createSubmitCooldown();
    const c2 = createSubmitCooldown();
    c1.setSubmitting();
    assert.ok(!c1.canSubmit());
    assert.ok(c2.canSubmit());
  });
});

describe('Constants', () => {
  test('MAX_TEXT_LENGTH is 5000', () => {
    assert.equal(MAX_TEXT_LENGTH, 5000);
  });

  test('ALLOWED_IMAGE_TYPES includes png, jpeg, webp', () => {
    assert.ok(ALLOWED_IMAGE_TYPES.includes('image/png'));
    assert.ok(ALLOWED_IMAGE_TYPES.includes('image/jpeg'));
    assert.ok(ALLOWED_IMAGE_TYPES.includes('image/webp'));
  });

  test('MAX_IMAGE_SIZE is 5MB', () => {
    assert.equal(MAX_IMAGE_SIZE, 5 * 1024 * 1024);
  });

  test('ALLOWED_AUDIO_TYPES includes expected types', () => {
    assert.ok(ALLOWED_AUDIO_TYPES.includes('audio/mpeg'));
    assert.ok(ALLOWED_AUDIO_TYPES.includes('audio/wav'));
    assert.ok(ALLOWED_AUDIO_TYPES.includes('audio/ogg'));
    assert.ok(ALLOWED_AUDIO_TYPES.includes('audio/mp4'));
    assert.ok(ALLOWED_AUDIO_TYPES.includes('audio/webm'));
    assert.ok(ALLOWED_AUDIO_TYPES.includes('audio/x-m4a'));
  });

  test('MAX_AUDIO_SIZE is 10MB', () => {
    assert.equal(MAX_AUDIO_SIZE, 10 * 1024 * 1024);
  });

  test('SUBMIT_COOLDOWN is 2000ms', () => {
    assert.equal(SUBMIT_COOLDOWN, 2000);
  });
});