import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from './ui/delete-button';
import { deleteJob, deleteContractor } from '@/services/api';
import { Card } from './ui/card';

interface Contractor {
  id: string;
  name: string;
  coiStatus: string;
}

interface Job {
  id: string;
  name: string;
  contractors: Contractor[];
}

interface JobsListProps {
  jobs: Job[];
  onJobDeleted: () => void;
  onContractorDeleted: () => void;
}

export function JobsList({ jobs, onJobDeleted, onContractorDeleted }: JobsListProps) {
  const handleJobDelete = async (jobId: string) => {
    await deleteJob(jobId);
    onJobDeleted();
  };

  const handleContractorDelete = async (contractorId: string) => {
    await deleteContractor(contractorId);
    onContractorDeleted();
  };

  return (
    <div className="space-y-6">
      {jobs.map((job) => (
        <Card key={job.id} className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">{job.name}</h2>
            <DeleteButton
              onDelete={() => handleJobDelete(job.id)}
              itemType="job"
              isCompact
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contractor Name</TableHead>
                <TableHead>COI Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {job.contractors.map((contractor) => (
                <TableRow key={contractor.id}>
                  <TableCell>{contractor.name}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        contractor.coiStatus === 'Pass'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {contractor.coiStatus}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DeleteButton
                      onDelete={() => handleContractorDelete(contractor.id)}
                      itemType="contractor"
                      isCompact
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ))}
    </div>
  );
}
