import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export const deleteJob = async (jobId: string) => {
  try {
    const response = await api.delete(`/api/v1/jobs/${jobId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteContractor = async (contractorId: string) => {
  try {
    const response = await api.delete(`/api/v1/contractors/${contractorId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
