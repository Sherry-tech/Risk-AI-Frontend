"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";
import { DeleteConfirmationModal } from "@/components/ui/delete-confirmation-modal";
import { Loader2 } from "lucide-react";

type ApiResponse<T> = {
  content: T[];
  job_count: Number;
  contractor_count: Number;
};

type Contractor = {
  id: string;
  contractor_name: string;
};

type JobInfo = {
  id: string;
  job_name: string;
};

type JobContractor = {
  id: string;
  jobs: JobInfo;
  contractor: Contractor;
};

// consider both valid and coi_availabiltiy as single value
type JobData = {
  id: string;
  valid: boolean;
  coi_availability: string;
  job_contractor: JobContractor;
};

const page = () => {
  const { toast } = useToast();
  const router = useRouter();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // State for table and data
  const [data, setData] = useState<JobData[]>([]);
  const [totalJobs, setTotalJobs] = useState<Number>(0);
  const [totalContractors, setTotalContractors] = useState<Number>(0);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  if (typeof window !== "undefined") {
    localStorage.removeItem("analysisData");
  }

  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create axios instance
  const apiInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
// Added check comment
  const handleDeleteClick = (job: { id: string; job_name: string }) => {
    setSelectedJob({ id: job.id, name: job.job_name });
    setDeleteModalOpen(true);
  };

  const handleViewJob = (jobId: string) => {
    router.push(`/job-lists/${jobId}`);
  };

  const handleDeleteJob = async () => {
    if (!selectedJob) return;

    try {
      setIsDeleting(true);
      await apiInstance.delete(`/api/v1/analysis/delete-job/${selectedJob.id}`);
      
      toast({
        title: "Job Deleted",
        description: "The job has been successfully deleted.",
      });
      
      await fetchJobData();
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || "Server error occurred while deleting the job"
        : "Failed to delete the job";
      
      toast({
        title: "Delete Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteModalOpen(false);
      setSelectedJob(null);
    }
  };

  // Columns definition with analysis navigation
  const columns: ColumnDef<JobData>[] = [
    {
      id: "job_name",
      header: "Job Name",
      accessorFn: (row) => row.job_contractor.jobs.job_name,
    },
    {
      id: "contractor_name",
      header: "Contractor Name",
      accessorFn: (row) => row.job_contractor.contractor.contractor_name,
    },
    {
      id: "valid",
      header: "Validity",
      accessorFn: (row) => {
        const valid = row.valid;
        const coiAvailability = row.coi_availability;

        return !valid && coiAvailability === "Invalid" ? `⚠️` : "✅";
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const jobId = row.original.job_contractor.jobs.id;
        const jobName = row.original.job_contractor.jobs.job_name;
        const jobParentId = row.original.id;
        return (
          <div className="flex gap-2 justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleViewJob(jobParentId)}
            >
              View
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteClick({ id: jobId, job_name: jobName })}
              disabled={isDeleting && selectedJob?.id === jobId}
            >
              {isDeleting && selectedJob?.id === jobId ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Job"
              )}
            </Button>
          </div>
        );
      },
    },
  ];

  // Fetch data function
  const fetchJobData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiInstance.get<ApiResponse<JobData>>("/api/v1/analysis/jobs");
      setTotalJobs(response.data.job_count);
      setTotalContractors(response.data.contractor_count);
      setData(response.data.content);
    } catch (err) {
      const errorMsg = axios.isAxiosError(err)
        ? err.response?.data?.message ||
          "An error occurred while fetching job data"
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

  // Fetch data on component mount
  useEffect(() => {
    fetchJobData();
  }, []);

  // Create table instance
  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // Render error state
  if (error) {
    return (
      <div className="p-4 text-red-500">
        <p>Error: {error}</p>
        <Button onClick={fetchJobData} className="mt-4">
          Retry Fetch
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Job List</h1>

      {/* Outer main div */}
      <div className="flex w-full gap-4">
        <div className="flex w-full flex-col gap-2 rounded-md border p-3 sm:w-[33%]">
          <p className="text-sm font-thin">Total Jobs</p>
          {/* ts-ignore */}
          <p className="text-lg font-bold">{`${totalJobs}`}</p>
        </div>

        <div className="flex w-full flex-col gap-2 rounded-md border p-3 sm:w-[33%]">
          <p className="text-sm font-thin">Total Contractors</p>
          <p className="text-lg font-bold">{`${totalContractors}`}</p>
        </div>
      </div>

      <div className="w-full">
        <div className="mb-4 flex flex-col gap-2 rounded-md border p-4 py-4">
          <p className="text-sm">Filters</p>
          <Input
            placeholder="Search job name"
            value={
              (table.getColumn("job_name")?.getFilterValue() as string) ?? ""
            }
            onChange={(event) =>
              table.getColumn("job_name")?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={`${header.column.columnDef.header === "Validity" ? "text-right" : header.column.columnDef.header === "Contractor Name" ? "text-center" : header.column.columnDef.header === "Actions" ? "text-center" : "text-left"}`}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {!isLoading ? (
                table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.original.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={`${cell.column.id === "valid" ? "text-right" : cell.column.id === "contractor_name" ? "text-center" : cell.column.id === "actions" ? "text-center" : "text-left"}`}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      No job data found.
                    </TableCell>
                  </TableRow>
                )
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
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
                      <span className="sr-only">Analyzing</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedJob(null);
        }}
        onConfirm={handleDeleteJob}
        isDeleting={isDeleting}
        itemType="Job"
        itemName={selectedJob?.name || ""}
      />
    </div>
  );
};

export default page;
