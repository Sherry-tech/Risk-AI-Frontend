import { create } from "zustand";

interface Contractor {
  id: string;
  created_at: string;
  contractor_name: string;
}

interface ContractorStore {
  data: Contractor[];
  setData: (data: Contractor[]) => void;
}

const useContractorStore = create<ContractorStore>((set) => ({
  data: [],
  setData: (data) => set({ data: data }),
}));

export default useContractorStore;
