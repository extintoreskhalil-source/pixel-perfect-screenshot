import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { extractBearerToken, requireUserIdFromClaims } from '../src/integrations/supabase/auth-guards.ts';
import { requireCompanyAdmin } from '../src/features/foundation/authorization.ts';
import { commissionForClosedSale } from '../src/features/foundation/commission.ts';

const file = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('authentication rejects absent, non-Bearer, empty, and malformed tokens', () => {
  for (const header of [null, '', 'Basic abc', 'Bearer ', 'Bearer not-a-jwt']) {
    assert.throws(() => extractBearerToken(header), /Unauthorized/);
  }
  assert.equal(extractBearerToken('Bearer a.b.c'), 'a.b.c');
});

test('authenticated server context requires a non-empty verified subject', () => {
  assert.equal(requireUserIdFromClaims({ sub: 'user-123' }), 'user-123');
  for (const claims of [null, undefined, {}, { sub: '' }, { sub: 123 }]) {
    assert.throws(() => requireUserIdFromClaims(claims), /user ID/);
  }
});

test('login, signup, OAuth, password recovery, and password reset flows are wired to Supabase auth', async () => {
  const auth = await file('../src/routes/auth.tsx');
  const reset = await file('../src/routes/reset-password.tsx');
  assert.match(auth, /signInWithPassword/);
  assert.match(auth, /auth\.signUp/);
  assert.match(auth, /signInWithOAuth/);
  assert.match(auth, /resetPasswordForEmail/);
  assert.match(reset, /auth\.getUser\(\)/);
  assert.match(reset, /auth\.updateUser\(\{ password \}\)/);
});

test('company administration is fail-closed for members and missing roles', () => {
  assert.equal(requireCompanyAdmin('admin'), undefined);
  for (const role of ['member', null, undefined, 'owner']) {
    assert.throws(() => requireCompanyAdmin(role), /Somente administradores/);
  }
});

test('commission rules calculate configured rates, require a closed sale, and reject invalid totals', () => {
  assert.equal(commissionForClosedSale(1000, 'service', true), 260);
  assert.equal(commissionForClosedSale(1000, 'product', true), 100);
  assert.equal(commissionForClosedSale(1000, 'service', false), 0);
  assert.equal(commissionForClosedSale(1000, 'service', true, { service: 27, product: 11 }), 270);
  assert.throws(() => commissionForClosedSale(-1, 'service', true), /Valor inválido/);
  assert.throws(() => commissionForClosedSale(Number.NaN, 'service', true), /Valor inválido/);
});

test('all current server functions use Supabase authentication middleware and tenant-scoped filters', async () => {
  const functions = await file('../src/features/foundation/foundation.functions.ts');
  assert.equal((functions.match(/\.middleware\(\[requireSupabaseAuth\]\)/g) ?? []).length, 2);
  assert.match(functions, /\.eq\('user_id', context\.userId\)/);
  assert.match(functions, /\.eq\('company_id', data\.companyId\)/);
  assert.match(functions, /requireCompanyAdmin\(role\?\.role\)/);
  assert.doesNotMatch(functions, /client\.server/);
});

test('server auth middleware verifies claims and derives user ID from the verified subject', async () => {
  const middleware = await file('../src/integrations/supabase/auth-middleware.ts');
  assert.match(middleware, /extractBearerToken\(request\.headers\.get\('authorization'\)\)/);
  assert.match(middleware, /supabase\.auth\.getClaims\(token\)/);
  assert.match(middleware, /requireUserIdFromClaims\(data\.claims\)/);
});

test('RLS contracts scope memberships and company data to auth.uid and restrict writes to admins', async () => {
  const migration = await file('../drizzle/migrations/0000_araguaia_foundation.sql');
  for (const table of ['companies', 'user_roles', 'company_settings', 'audit_logs']) {
    assert.match(migration, new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY`));
  }
  assert.match(migration, /own_membership ON public\.user_roles FOR SELECT TO authenticated USING\(user_id = \(select auth\.uid\(\)\)\)/);
  assert.match(migration, /company_member_read ON public\.companies FOR SELECT TO authenticated USING\(id IN \(SELECT company_id FROM public\.user_roles WHERE user_id = \(select auth\.uid\(\)\)\)\)/);
  assert.match(migration, /settings_admin_update ON public\.company_settings FOR UPDATE TO authenticated[\s\S]*role = 'admin'[\s\S]*WITH CHECK[\s\S]*role = 'admin'/);
  assert.match(migration, /audit_admin_read ON public\.audit_logs FOR SELECT TO authenticated[\s\S]*role = 'admin'/);
  assert.match(migration, /GRANT SELECT ON public\.user_roles TO authenticated/);
  assert.doesNotMatch(migration, /GRANT (?:INSERT|UPDATE|DELETE|ALL)[^;]* ON public\.user_roles TO authenticated/);
  const bootstrap = await file('../drizzle/migrations/0001_verified_admin_bootstrap.sql');
  assert.match(bootstrap, /ALTER TABLE public\.admin_bootstrap ENABLE ROW LEVEL SECURITY/);
  assert.match(bootstrap, /IF NEW\.email_confirmed_at IS NULL THEN RETURN NEW/);
  assert.match(bootstrap, /claimed_by IS NULL FOR UPDATE/);
  assert.doesNotMatch(bootstrap, /GRANT (?:SELECT|INSERT|UPDATE|DELETE|ALL)[^;]* TO authenticated/);
});

test('commission changes are bounded and audited by database trigger', async () => {
  const rules = await file('../src/features/foundation/rules.ts');
  const migration = await file('../drizzle/migrations/0000_araguaia_foundation.sql');
  const functions = await file('../src/features/foundation/foundation.functions.ts');
  assert.match(rules, /serviceCommission: z\.number\(\)\.min\(0\)\.max\(100\)/);
  assert.match(rules, /productCommission: z\.number\(\)\.min\(0\)\.max\(100\)/);
  assert.match(functions, /company_settings'\)\.update\([\s\S]*\.eq\('company_id', data\.companyId\)/);
  assert.match(migration, /CREATE TRIGGER company_settings_audit BEFORE UPDATE ON public\.company_settings/);
  assert.match(migration, /INSERT INTO public\.audit_logs\(company_id,actor_id,action,before_data,after_data\)/);
});

test('environment files are ignored while the empty template remains available', async () => {
  const ignore = await file('../.gitignore');
  const example = await file('../.env.example');
  assert.match(ignore, /^\.env$/m);
  assert.match(ignore, /^\.env\.\*$/m);
  assert.match(ignore, /^!\.env\.example$/m);
  assert.match(example, /^SUPABASE_URL=$/m);
  assert.match(example, /^VITE_SUPABASE_PUBLISHABLE_KEY=$/m);
  assert.doesNotMatch(example, /=[^\s#]/);
});

