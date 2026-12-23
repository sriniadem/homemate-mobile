import { create } from 'zustand';

/**
 * The property the user is working in (architecture section 6). Server data stays in TanStack Query under keys
 * that include the property id; this store only holds the selection.
 */
interface ActivePropertyState {
  activePropertyId: string | null;
  setActiveProperty: (propertyId: string | null) => void;
}

export const useActivePropertyStore = create<ActivePropertyState>()((set) => ({
  activePropertyId: null,
  setActiveProperty: (propertyId) => set({ activePropertyId: propertyId }),
}));
