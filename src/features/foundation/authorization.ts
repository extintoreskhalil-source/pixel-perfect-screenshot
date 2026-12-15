/** Fail closed when a company-scoped operation is not backed by an admin role. */
export function requireCompanyAdmin(role: unknown): asserts role is 'admin' {
  if (role !== 'admin') {
    throw new Error('Somente administradores podem alterar as comissões.');
  }
}

