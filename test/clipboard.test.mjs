// The tracking number copy: Clipboard API, else (plain http) a hidden textarea with execCommand (#206 of ha-system-hub).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../custom_components/parcel/frontend/parcel-card.js', import.meta.url), 'utf8');

const load = ({ clipboard, execResult }) => {
  const appended = [];
  const focused = [];
  const field = () => ({
    value: '',
    style: {},
    focus() {},
    select() {},
    remove() { appended.splice(appended.indexOf(this), 1); },
  });
  const previous = { focus: () => focused.push('previous') };
  const document = {
    activeElement: previous,
    body: { appendChild: (el) => appended.push(el) },
    createElement: () => field(),
    execCommand: () => execResult,
    addEventListener() {},
    removeEventListener() {},
  };
  const context = {
    HTMLElement: class {},
    customElements: { get: () => true, define() {} },
    window: {},
    navigator: { language: 'en', ...(clipboard ? { clipboard } : {}) },
    document,
    console,
  };
  vm.createContext(context);
  vm.runInContext(`${source}\nthis.copy = parcelCopyText;`, context);
  return { copy: context.copy, appended, focused };
};

test('parcelCopyText uses the Clipboard API when it exists', async () => {
  const written = [];
  const { copy, appended } = load({ clipboard: { writeText: async (t) => written.push(t) }, execResult: false });
  await copy('1Z999');
  assert.deepEqual(written, ['1Z999']);
  assert.equal(appended.length, 0);
});

test('parcelCopyText falls back to execCommand over plain http, leaves no textarea and gives the focus back', async () => {
  const { copy, appended, focused } = load({ clipboard: null, execResult: true });
  await copy('1Z999');
  assert.equal(appended.length, 0);
  assert.deepEqual(focused, ['previous']);
});

test('parcelCopyText falls back when the Clipboard API refuses', async () => {
  const { copy, appended } = load({ clipboard: { writeText: async () => { throw new Error('denied'); } }, execResult: true });
  await copy('1Z999');
  assert.equal(appended.length, 0);
});

test('parcelCopyText rejects when neither works, so no copy is confirmed', async () => {
  const { copy, appended } = load({ clipboard: null, execResult: false });
  await assert.rejects(copy('1Z999'));
  assert.equal(appended.length, 0);
});
