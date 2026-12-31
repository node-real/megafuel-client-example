import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadWallet, reportFailure } from './safe-config.mjs';

test('malformed private keys are rejected before calling the wallet constructor', () => {
  const name = 'MEGAFUEL_WALLET_TEST_INPUT';
  process.env[name] = '0x' + 'a'.repeat(64) + ' ';
  class Wallet {
    constructor() {
      assert.fail('Wallet should not be constructed');
    }
  }
  try {
    assert.throws(() => loadWallet(Wallet, name), /^Error: Wallet private key is missing or invalid$/);
  } finally {
    delete process.env[name];
  }
});

test('a dependency wallet error becomes a fixed error without a cause', () => {
  const name = 'MEGAFUEL_WALLET_TEST_INPUT';
  const input = 'a'.repeat(64);
  process.env[name] = input;
  class Wallet {
    constructor(value) {
      assert.equal(value, input);
      throw new Error(value);
    }
  }
  try {
    assert.throws(() => loadWallet(Wallet, name), (error) => {
      assert.equal(error.message, 'Wallet private key is missing or invalid');
      assert.equal(error.cause, undefined);
      return true;
    });
  } finally {
    delete process.env[name];
  }
});

test('reporting a failed operation only writes the fixed text and sets a failing exit code', (t) => {
  const previousExitCode = process.exitCode;
  const calls = [];
  t.mock.method(console, 'error', (...args) => calls.push(args));
  try {
    reportFailure('Failed to submit the transaction');
    assert.deepEqual(calls, [['Failed to submit the transaction']]);
    assert.equal(process.exitCode, 1);
  } finally {
    process.exitCode = previousExitCode;
  }
});
