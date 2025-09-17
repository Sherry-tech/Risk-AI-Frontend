"use client"
import React, { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from "@/components/ui/table";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import useContractorStore from "@/stores/contractorStore";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";
import { DeleteConfirmationModal } from "@/components/ui/delete-confirmation-modal";

interface JobData {
  job_contractor: {
    contractor: {
      id: string;
    };
    jobs: {
      job_name: string;
    };
  };
}

const ContractorList = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jobsData, setJobsData] = useState<JobData[]>([]);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedContractor, setSelectedContractor] = useState<{ id: string; name: string } | null>(null);

  const { data, setData } = useContractorStore();
  const { toast } = useToast();

  // Fetch jobs data
  const fetchJobs = async () => {
    try {
      const response = await api.get("/api/v1/analysis/jobs");
      setJobsData(response.data.content);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
  };

  // API call to fetch contractors
  const fetchContractors = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get(`/api/v1/analysis/contractors`);
      setData(response.data.content);
    } catch (err) {
      const errorMsg = axios.isAxiosError(err)
        ? err.response?.data?.message ||
          "An error occurred while fetching contractors data"
        : "An unexpected error occurred";

      setError(errorMsg);
      toast({
        title: "Fetch Failed",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Check if contractor has associated jobs
  const checkContractorJobs = (contractorId: string) => {
    const associatedJob = jobsData.find(
      (job) => job.job_contractor.contractor.id === contractorId
    );
    
    if (associatedJob) {
      return {
        hasJobs: true,
        jobName: associatedJob.job_contractor.jobs.job_name
      };
    }
    
    return { hasJobs: false };
  };

  const handleDeleteClick = (contractor: { id: string; contractor_name: string }) => {
    setSelectedContractor({ id: contractor.id, name: contractor.contractor_name });
    setDeleteModalOpen(true);
  };

  // Handle contractor deletion
  const handleDeleteContractor = async () => {
    if (!selectedContractor) return;

    try {
      setIsDeleting(selectedContractor.id);
      
      // Check if contractor has associated jobs
      const jobsCheck = checkContractorJobs(selectedContractor.id);
      if (jobsCheck.hasJobs) {
        toast({
          title: "Cannot Delete Contractor",
          description: `This contractor is associated with the job: ${jobsCheck.jobName}. Please remove the job first.`,
          variant: "destructive",
        });
        setDeleteModalOpen(false);
        return;
      }

      // If no jobs, proceed with deletion
      console.log('Attempting to delete contractor:', selectedContractor.id);
      const response = await api.delete(`/api/v1/analysis/delete-contractor/${selectedContractor.id}`);
      console.log('Delete response:', response);
      
      toast({
        title: "Contractor Deleted",
        description: "The contractor has been successfully deleted.",
      });
      
      // Refresh both contractors and jobs data
      await Promise.all([fetchContractors(), fetchJobs()]);
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || "Server error occurred while deleting the contractor"
        : "Failed to delete the contractor";
      
      toast({
        title: "Delete Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(null);
      setDeleteModalOpen(false);
      setSelectedContractor(null);
    }
  };

  useEffect(() => {
    fetchContractors();
    fetchJobs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Contractors</h1>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Contractor Name</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!isLoading ? (
            data.map((contractor) => (
              <TableRow key={contractor.id} className="h-5">
                <TableCell>{contractor.contractor_name}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteClick(contractor)}
                    disabled={isDeleting === contractor.id}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={2} className="h-24 text-center">
                <div role="status" className="flex justify-center">
                  <svg
                    aria-hidden="true"
                    className="h-12 w-12 animate-spin fill-black text-gray-200 dark:text-gray-600"
                    viewBox="0 0 100 101"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                      fill="currentColor"
                    />
                    <path
                      d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                      fill="currentFill"
                    />
                  </svg>
                  <span className="sr-only">Loading</span>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedContractor(null);
        }}
        onConfirm={handleDeleteContractor}
        isDeleting={!!isDeleting}
        itemType="Contractor"
        itemName={selectedContractor?.name || ""}
      />
    </div>
  );
};

export default ContractorList;
