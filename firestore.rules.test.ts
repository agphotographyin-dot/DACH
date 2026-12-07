/**
 * Security rules test vectors for admin-only Firestore management (/admins/{adminUid}).
 * All public catalog content (faculties, departments, academics) is stored on hosting.
 */
export const FIRESTORE_RULE_TEST_VECTORS = {
  allowed: [
    {
      name: 'Bootstrapped admin lists /admins with limit <= 50',
      path: '/admins',
      op: 'list',
      limit: 50,
      auth: { uid: 'boot_uid', email: 'agphotography.in@gmail.com', email_verified: true },
    },
    {
      name: 'Verified admin adds another administrator UID',
      path: '/admins/secondary_admin_uid',
      op: 'create',
      auth: { uid: 'boot_uid', email: 'agphotography.in@gmail.com', email_verified: true },
      payload: {
        email: 'registrar@dac.edu.in',
        displayName: 'Registrar Office',
        role: 'admin',
        addedBy: 'boot_uid',
        createdAt: 'REQUEST_TIME',
      },
    },
  ],
  denied: [
    {
      name: 'Unauthenticated read on /admins denied',
      path: '/admins/boot_uid',
      op: 'get',
      auth: null,
    },
    {
      name: 'Any read/write to non-admin collection denied (hosting-only storage)',
      path: '/faculties/dr-nirajkumar-mehta',
      op: 'get',
      auth: { uid: 'boot_uid', email: 'agphotography.in@gmail.com', email_verified: true },
    },
    {
      name: 'Admin self-deletion denied',
      path: '/admins/boot_uid',
      op: 'delete',
      auth: { uid: 'boot_uid', email: 'agphotography.in@gmail.com', email_verified: true },
    },
    {
      name: 'Spoofed addedBy or extra shadow fields denied',
      path: '/admins/bad_uid',
      op: 'create',
      auth: { uid: 'boot_uid', email: 'agphotography.in@gmail.com', email_verified: true },
      payload: {
        email: 'bad@example.com',
        role: 'admin',
        addedBy: 'other_uid',
        extra: true,
        createdAt: 'REQUEST_TIME',
      },
    },
  ],
};
