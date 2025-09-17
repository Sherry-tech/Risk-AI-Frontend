import { create } from "zustand";

interface Readable {
  Field: string;
  Status: string;
}

interface COIData {
  Result: string;
  Tier: string;
  Reason: string;
  Readable: Readable;
}

interface EndorsementResponse {
  summary: string;
}

interface AllData {
  coi_data: COIData;
  endorsement_response: EndorsementResponse;
}

interface Data {
  comparison: string;
  summary: string;
}

interface AnalysisStore {
  analysisData: AllData;
  setAnalysisData: (analysisData: AllData) => void;
  // endorsementResponse: EndorsementResponse | null;
  // setEndorsementResponse: (response: EndorsementResponse) => void;
}

const useAnalysisStore = create<AnalysisStore>((set) => ({
  analysisData: {
    coi_data: {
      Result: "",
      Tier: "",
      Reason: "",
      Readable: {
        Field: "",
        Status: "",
      },
    },
    endorsement_response: {
      summary: "",
    },
  },
  setAnalysisData: (data) => set({ analysisData: data }),
  // endorsementResponse: null,
  // setEndorsementResponse: (response) => set({ endorsementResponse: response }),
}));

export default useAnalysisStore;
