import { create } from "zustand";

// Define types for the data structure
interface Job {
  id: string;
  job_name: string;
}

interface Contractor {
  id: string;
  contractor_name: string;
}

interface Data {
  id: string;
  valid: boolean | null;
  coi_availibility: boolean | null;
  jobs: Job;
  contractor: Contractor;
}

// Define the store
interface DataStore {
  data: Data | null;
  setData: (newData: Data) => void;
  resetData: () => void;
}

// Create the store
export const useJobStore = create<DataStore>((set) => ({
  data: null,
  setData: (newData: Data) => set({ data: newData }),
  resetData: () => set({ data: null }),
}));
