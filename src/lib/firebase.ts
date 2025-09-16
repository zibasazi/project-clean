// Firebase client SDK configuration
// This is a mock implementation for development

export const auth = {
  currentUser: null,
  signInWithEmailAndPassword: async (email: string, password: string) => ({
    user: { uid: 'mock-user-id', email },
  }),
  signOut: async () => {},
  onAuthStateChanged: (callback: (user: any) => void) => {
    callback(null);
    return () => {};
  },
};

export const db = {
  collection: (name: string) => ({
    doc: (id: string) => ({
      get: async () => ({
        exists: false,
        data: () => null,
      }),
      set: async (data: any) => {},
      update: async (data: any) => {},
      delete: async () => {},
    }),
    add: async (data: any) => ({
      id: `mock-${Date.now()}`,
    }),
    where: (field: string, operator: string, value: any) => ({
      get: async () => ({
        docs: [],
        empty: true,
        size: 0,
      }),
    }),
  }),
};

export default { auth, db };
