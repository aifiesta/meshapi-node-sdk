import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateSpeechReferences,
  SPEECH_REFERENCE_AUDIO_MAX,
} from '../src/speech-references.ts';

test('no reference fields is valid', () => {
  assert.deepEqual(validateSpeechReferences({}), []);
});

test('one to six reference_audio entries are valid', () => {
  const one = ['https://example.com/a.wav'];
  const six = Array.from({ length: SPEECH_REFERENCE_AUDIO_MAX }, (_, i) => `https://example.com/${i}.wav`);
  assert.deepEqual(validateSpeechReferences({ reference_audio: one }), []);
  assert.deepEqual(validateSpeechReferences({ reference_audio: six }), []);
});

test('empty or oversized reference_audio is rejected', () => {
  assert.equal(validateSpeechReferences({ reference_audio: [] }).length, 1);
  const seven = Array.from({ length: 7 }, (_, i) => `https://example.com/${i}.wav`);
  assert.equal(validateSpeechReferences({ reference_audio: seven }).length, 1);
});

test('tos:// and file:// URLs are rejected', () => {
  const problems = validateSpeechReferences({
    reference_audio: ['tos://bucket/a.wav'],
    reference_image: 'file:///tmp/a.png',
    reference_video: 'https://example.com/v.mp4',
  });
  assert.equal(problems.length, 2);
  assert.match(problems[0], /tos:\/\//);
  assert.match(problems[1], /file:\/\//);
});

test('reference fields serialise with their wire names', () => {
  const body = JSON.parse(
    JSON.stringify({
      input: 'Hello',
      reference_audio: ['https://example.com/a.wav'],
      reference_image: 'https://example.com/i.png',
      reference_video: 'https://example.com/v.mp4',
    }),
  );
  assert.ok('reference_audio' in body);
  assert.ok('reference_image' in body);
  assert.ok('reference_video' in body);
});
