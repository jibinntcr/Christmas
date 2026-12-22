import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';

const requireCjs = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true
    },
    fileName: fullPath
  });

  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    require: (id) => {
      if (id.startsWith('./')) {
        return loadTsModule(
          path.relative(process.cwd(), path.resolve(path.dirname(fullPath), `${id}.ts`))
        );
      }
      return requireCjs(id);
    },
    process,
    Buffer,
    URL,
    console
  };
  vm.runInNewContext(transpiled.outputText, sandbox, { filename: fullPath });
  return mod.exports;
}

const { buildOptimalCrossCityCycle } = loadTsModule('src/lib/matching.ts');
const {
  minimalRegisterSchema,
  memberLoginSchema,
  adminCreateParticipantSchema,
  sanitizeInput
} = loadTsModule('src/lib/validation.ts');

test('Secret Santa matching engine enforces bijective 1-to-1 derangement across odd and even counts', () => {
  const cities = [
    ['Hyderabad', 'Telangana'],
    ['Bengaluru', 'Karnataka'],
    ['Jaipur', 'Rajasthan'],
    ['Kochi', 'Kerala'],
    ['Pune', 'Maharashtra']
  ];

  for (const count of [2, 3, 5, 8, 11, 24, 37]) {
    const roster = Array.from({ length: count }, (_, idx) => ({
      id: `u-${idx + 1}`,
      city: cities[idx % cities.length][0],
      state: cities[idx % cities.length][1]
    }));

    for (let trial = 0; trial < 20; trial++) {
      const pairs = buildOptimalCrossCityCycle(roster);
      assert.equal(pairs.length, count);

      const givers = new Set();
      const receivers = new Set();

      for (const p of pairs) {
        assert.notEqual(p.giverId, p.receiverId, 'Self-match must never occur');
        givers.add(p.giverId);
        receivers.add(p.receiverId);
      }

      assert.equal(givers.size, count, 'Every participant must give once');
      assert.equal(receivers.size, count, 'Every participant must receive once');
    }
  }

  assert.throws(() =>
    buildOptimalCrossCityCycle([{ id: 'only-1', city: 'Pune', state: 'MH' }])
  );
});

test('New-password policy requires 8+ characters while preserving legacy 6-char login compatibility', () => {
  const shortReg = minimalRegisterSchema.safeParse({
    name: 'Dr. Test Faculty',
    email: 'faculty@example.org',
    password: 'short6',
    confirmPassword: 'short6',
    deliveryAddress: '12 Park Road, Hyderabad 500033',
    wishlist: 'Books',
    challengeToken: 'valid-looking-token-12345',
    challengeAnswer: '14'
  });
  assert.equal(shortReg.success, false, '6-char new registration must be rejected');

  const mismatchReg = minimalRegisterSchema.safeParse({
    name: 'Dr. Test Faculty',
    email: 'faculty@example.org',
    password: 'StrongPassword2026',
    confirmPassword: 'DifferentPassword2026',
    deliveryAddress: '12 Park Road, Hyderabad 500033',
    wishlist: 'Books',
    challengeToken: 'valid-looking-token-12345',
    challengeAnswer: '14'
  });
  assert.equal(mismatchReg.success, false, 'Mismatched passwords must be rejected');

  const validReg = minimalRegisterSchema.safeParse({
    name: 'Dr. Test Faculty',
    email: 'Faculty@Example.org ',
    password: 'StrongPassword2026',
    confirmPassword: 'StrongPassword2026',
    deliveryAddress: '12 Park Road, Hyderabad 500033',
    wishlist: 'Books and filter coffee',
    challengeToken: 'valid-looking-token-12345',
    challengeAnswer: '14'
  });
  assert.equal(validReg.success, true, '8+ char matching registration must pass');
  if (validReg.success) {
    assert.equal(validReg.data.email, 'faculty@example.org');
  }

  // Admin manual participant creation also enforces 8+ char temporary password
  const shortAdminCreate = adminCreateParticipantSchema.safeParse({
    name: 'Prof. Sample',
    email: 'sample@example.org',
    password: '123456'
  });
  assert.equal(shortAdminCreate.success, false);

  // Existing accounts with 6-char passwords must remain able to log in
  const legacyLogin = memberLoginSchema.safeParse({
    email: 'existing@example.org',
    password: 'sixchr',
    challengeToken: 'valid-looking-token-12345',
    challengeAnswer: '12'
  });
  assert.equal(
    legacyLogin.success,
    true,
    'Existing 6-char account login must not be invalidated'
  );
});

test('sanitizeInput strips prototype-pollution and operator-injection keys', () => {
  const dirty = JSON.parse(
    '{"name":"Prof. A","$gt":"x","nested.key":"bad","__proto__":{"polluted":true}}'
  );
  const cleaned = sanitizeInput(dirty);
  assert.equal(cleaned.name, 'Prof. A');
  assert.equal('$gt' in cleaned, false);
  assert.equal('nested.key' in cleaned, false);
  assert.equal(Object.prototype.hasOwnProperty.call(cleaned, '__proto__'), false);
});
