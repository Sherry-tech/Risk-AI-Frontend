"use client";

import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import axios from "axios";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import useAnalysisStore from "@/stores/analysisDataStore";
import { FileUpload } from "@/components/ui/file-upload";

interface IFormInput {
  jobName: string;
  contractorName: string;
  coiDoc: File;
  endorsementDoc: File;
}

interface UploadResponse {
  job_name: string;
  contractor_name: string;
  coi_url: string;
  coi_filename: string;
  coi_local: string;
  endorsement_url: string;
  endorsement_filename: string;
  endorsement_local: string;
}

const page = () => {
  const { register, handleSubmit, setValue, reset } = useForm<IFormInput>();
  const [coiDocument, setCoiDocument] = useState<File | null>(null);
  const [endorsementDocument, setEndorsementDocument] = useState<File | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isResponseFound, setIsResponseFound] = useState<boolean>(false);
  const [endResp, setEndResp] = useState<boolean>(false);
  const [docsResult, setDocsResult] = useState<string>("");

  const { toast } = useToast();

  // Store for analysis data
  const {
    analysisData,
    setAnalysisData,
    // endorsementResponse,
    // setEndorsementResponse,
  } = useAnalysisStore();

  // Create axios instance with base configuration
  const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  const apiAnalysis = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  const onSubmit: SubmitHandler<IFormInput> = async (data) => {
    // Validate file uploads
    if (!coiDocument || !endorsementDocument) {
      toast({
        title: "Upload Error",
        description: "Please upload both COI and Endorsement documents.",
        variant: "destructive",
      });
      return;
    }

    // Create form data for submission
    const formData = new FormData();
    formData.append("job_name", data.jobName);
    formData.append("contractor_name", data.contractorName);
    formData.append("uploaded_file_coi", data.coiDoc);
    formData.append("uploaded_file_endorsement", data.endorsementDoc);

    try {
      setIsSubmitting(true);
      setIsResponseFound(false);
      setEndResp(false);

      // Send POST request to backend
      const response = await api.post<UploadResponse>(
        "/api/v1/file_upload/",
        formData,
      );

      const coiResponse = await apiAnalysis.post(
        "/api/v1/analysis/coi_result",
        response.data,
      );

      setDocsResult(coiResponse.data.coi_analysis_result.Result);

      // Fail upload toast when the documents are not valid
      if (coiResponse.data.coi_analysis_result.Result === "Fail") {
        toast({
          title: "Documents are INVALID",
          description: "Analyzing in progress...",
          variant: "destructive",
        });
      }
      // Success toast when documents are valid
      if (coiResponse.data.coi_analysis_result.Result === "Pass") {
        toast({
          title: "Documents are VALID",
          description: `Analyzing in progress...`,
        });
      }

      const endorsementApiResponse = await apiAnalysis.post(
        "/api/v1/analysis/",
        coiResponse.data.response,
      );

      // setEndorsementResponse(endorsementApiResponse.data);
      setAnalysisData(endorsementApiResponse.data);
      console.log("endorsementApiResponse --", endorsementApiResponse.data);
      setIsResponseFound(true);

      // Reset form and state
      reset();
      setCoiDocument(null);
      setEndorsementDocument(null);
    } catch (error) {
      // Error handling
      console.error("Upload Error:", error);

      toast({
        title: "Upload Failed",
        description:
          "There was an error uploading your documents. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Document Analysis</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mb-4 w-full space-y-4">
        <div className="flex flex-col">
          <label>Enter Job Name</label>
          <input
            type="text"
            {...register("jobName")}
            placeholder="Job Name"
            className="rounded-md border px-2 py-1"
            required
          />
        </div>

        <div className="flex flex-col">
          <label>Enter Contractor Name</label>
          <input
            {...register("contractorName")}
            type="text"
            placeholder="Contractor Name"
            className="rounded-md border px-2 py-1"
            required
          />
        </div>

        {/* Upload COI Documents */}
        <div className="flex flex-col space-y-2">
          <label className="font-medium">Upload COI Document</label>
          <FileUpload
            onFileSelect={(file) => {
              setCoiDocument(file);
              setValue("coiDoc", file);
            }}
            accept={{
              'application/pdf': ['.pdf']
            }}
          />
          {coiDocument && (
            <p className="text-sm text-muted-foreground">
              Selected file: {coiDocument.name}
            </p>
          )}
        </div>

        {/* Upload Endorsement Documents */}
        <div className="flex flex-col space-y-2">
          <label className="font-medium">Upload Endorsement Document</label>
          <FileUpload
            onFileSelect={(file) => {
              setEndorsementDocument(file);
              setValue("endorsementDoc", file);
            }}
            accept={{
              'application/pdf': ['.pdf']
            }}
          />
          {endorsementDocument && (
            <p className="text-sm text-muted-foreground">
              Selected file: {endorsementDocument.name}
            </p>
          )}
        </div>

        {/* Analyze button */}
        <div className="text-right">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Uploading..." : "Analyze"}
          </Button>
        </div>
      </form>

      {/* Analyzed Data */}
      {docsResult && !isResponseFound && (
        <p className="text-2xl">
          The result from COI analysis:{" "}
          <span
            className={`${docsResult === "Fail" ? "text-red-600" : "text-green-600"} font-bold`}
          >
            {docsResult === "Fail" ? "Failed" : "Passed"}
          </span>
        </p>
      )}

      {isResponseFound && (
        <>
          <hr />
          <div className="container mx-auto space-y-4 p-4">
            <h1 className="mb-4 text-2xl font-bold">Job Analysis</h1>
            <p>Tier: {analysisData.coi_data.Tier}</p>

            <div className="mt-4">
              <p>
                <span className="font-extrabold">Analysis From AI:</span>{" "}
                {analysisData?.endorsement_response
                  ? analysisData?.endorsement_response?.summary
                  : "No analysis available"}
              </p>
            </div>

            <Table className="rounded-md border p-2">
              <TableHeader>
                <TableRow>
                  <TableHead>Field</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {/* @ts-ignore */}
                {analysisData.coi_data.Readable.map(
                  // @ts-ignore
                  (val, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">
                        {val.field || val.Field || "no data available"}
                      </TableCell>
                      <TableCell className="text-right">
                        {val.status === "Pass" || val.Status === "Pass"
                          ? "✅"
                          : "⚠️"}
                      </TableCell>
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>

            <hr />
            <div className="mt-4">
              <p>
                <span className="font-extrabold">Reason:</span>{" "}
                {analysisData?.coi_data?.Reason || "No reason availalbe"}
              </p>
            </div>
          </div>
        </>
      )}

      {/* Loader */}
      {isSubmitting && (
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
      )}
    </div>
  );
};

export default page;
