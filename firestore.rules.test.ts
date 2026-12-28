// Security test harness specification verifying the 12 adversarial payloads against firestore.rules
// Designed for @firebase/rules-unit-testing when running the Firebase Emulator Suite.

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-privilege escalation on /admins',
    collectionPath: 'admins/user_123',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'user_123', email: 'attacker@example.com', displayName: 'Attacker', role: 'super_admin' },
  },
  {
    id: 2,
    name: 'Shadow field injection on personalEvents',
    collectionPath: 'users/user_123/personalEvents/evt_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'user_123', dateKey: '2026-12-11', title: 'Prayer', isOfficial: true },
  },
  {
    id: 3,
    name: 'Unverified email spoof on dailyContent',
    collectionPath: 'dailyContent/2026-12-11',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { dateKey: '2026-12-11', celebrationTitle: 'Spoofed', published: true },
  },
  {
    id: 4,
    name: 'ID poisoning with invalid path characters',
    collectionPath: 'users/user_123/intentions/bad..id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-tenant ownership spoof',
    collectionPath: 'users/victim_456/intentions/int_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'victim_456', title: 'Spoof', answered: false },
  },
  {
    id: 6,
    name: 'Immutable ownerId modification on update',
    collectionPath: 'users/user_123/personalEvents/evt_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'other_999' },
  },
  {
    id: 7,
    name: 'Client-forged createdAt timestamp',
    collectionPath: 'users/user_123/intentions/int_2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'user_123', title: 'Test', answered: false, createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 8,
    name: 'Cross-user PII read on /users',
    collectionPath: 'users/victim_456',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized logoDataUrl payload on appConfig',
    collectionPath: 'appConfig/branding',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { logoDataUrl: 'data:image/png;base64,' + 'A'.repeat(300000) },
  },
  {
    id: 10,
    name: 'Unfiltered list query leaking unpublished dailyContent',
    collectionPath: 'dailyContent',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Type poisoning on rosaryProgress step index',
    collectionPath: 'users/user_123/rosaryProgress/current',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { currentStepIndex: 'invalid-string' },
  },
  {
    id: 12,
    name: 'Non-admin overwrite of appConfig/branding',
    collectionPath: 'appConfig/branding',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { brandName: 'HIJACKED' },
  },
];
