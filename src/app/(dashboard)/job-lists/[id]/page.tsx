"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Building2, FileText, CheckCircle, AlertTriangle, Loader2, Shield, Car, HardHat, Umbrella } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type COIAnalysis = {
  Result: string;
  Tier: string;
  Reason: string;
  Readable: Array<{
    Field: string;
    Status: string;
    Value: string | number;
  }>;
  Validation: {
    Commercial_Liability: Record<string, string>;
    Automobile_Liability: Record<string, string>;
    Worker_Compensation: Record<string, string>;
    Personal: Record<string, string>;
    Commercial: Record<string, string | number>;
    Automobile: Record<string, string | number>;
    Umbrella: Record<string, string | number>;
    Workers: Record<string, string | number>;
  };
};

type JobDetail = {
  id: string;
  valid: boolean;
  coi_availability: string;
  coi_analysis: COIAnalysis;
  coi_validation: COIAnalysis['Validation'] | null;
  endorsement_analysis: {
    comparison: string;
    summary: string;
  };
};

const JobDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [jobDetail, setJobDetail] = useState<JobDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const jobId = params.id as string;

  // Create axios instance
  const apiInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  const fetchJobDetail = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiInstance.get(`/api/v1/analysis/${jobId}`);
      // Handle the response structure with content array
      if (response.data.content && response.data.content.length > 0) {
        setJobDetail(response.data.content[0]);
      } else {
        setJobDetail(response.data);
      }
    } catch (err) {
      const errorMsg = axios.isAxiosError(err)
        ? err.response?.data?.message || "An error occurred while fetching job details"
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

  useEffect(() => {
    if (jobId) {
      fetchJobDetail();
    }
  }, [jobId]);

  const getValidityIcon = (valid: boolean, coiAvailability: string) => {
    if (valid) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    if (coiAvailability === "Invalid") {
      return <AlertTriangle className="h-5 w-5 text-orange-500" />;
    }
    return <AlertTriangle className="h-5 w-5 text-red-500" />;
  };

  const getValidityText = (valid: boolean, coiAvailability: string) => {
    if (valid) {
      return "Valid";
    }
    if (coiAvailability === "Invalid") {
      return "Warning";
    }
    return "Invalid";
  };

  const getValidityBadgeVariant = (valid: boolean, coiAvailability: string) => {
    if (valid) {
      return "default";
    }
    if (coiAvailability === "Invalid") {
      return "secondary";
    }
    return "destructive";
  };

  const getStatusBadge = (status: string) => {
    const isPass = status.toLowerCase() === "pass" || status.toLowerCase() === "valid";
    const isWarning = status.toLowerCase() === "warning";
    
    if (isPass) {
      return <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">Pass</Badge>;
    } else if (isWarning) {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Warning</Badge>;
    } else {
      return <Badge variant="destructive">Fail</Badge>;
    }
  };

  const formatDate = (timestamp: string) => {
    try {
      const date = new Date(parseInt(timestamp));
      return date.toLocaleDateString();
    } catch {
      return timestamp;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p>Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error || !jobDetail) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        
        <div className="text-center py-8">
          <p className="text-red-500 mb-4">
            {error || "Job not found"}
          </p>
          <Button onClick={fetchJobDetail}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Button>
        <div className="flex items-center gap-2">
          {getValidityIcon(jobDetail.valid, jobDetail.coi_availability)}
          <h1 className="text-2xl font-bold">Job Analysis #{jobDetail.id}</h1>
        </div>
      </div>

      {/* Overall Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Overall Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Badge variant={getValidityBadgeVariant(jobDetail.valid, jobDetail.coi_availability)}>
              {getValidityText(jobDetail.valid, jobDetail.coi_availability)}
            </Badge>
            <span className="text-sm text-muted-foreground">
              COI Availability: {jobDetail.coi_availability}
            </span>
            {jobDetail.coi_analysis && (
              <Badge variant="outline">
                {jobDetail.coi_analysis.Result} - {jobDetail.coi_analysis.Tier}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* COI Analysis Summary */}
      {jobDetail.coi_analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              COI Analysis Summary
            </CardTitle>
            <CardDescription>{jobDetail.coi_analysis.Reason}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">Result</p>
                  <p className="text-lg font-bold">{jobDetail.coi_analysis.Result}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">Tier</p>
                  <p className="text-lg font-bold">{jobDetail.coi_analysis.Tier}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <p className="text-lg font-bold">{jobDetail.valid ? "Valid" : "Invalid"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Field Analysis */}
      {jobDetail.coi_analysis?.Readable && jobDetail.coi_analysis.Readable.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Detailed Field Analysis
            </CardTitle>
            <CardDescription>Comprehensive breakdown of each field validation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {jobDetail.coi_analysis.Readable.map((field, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{field.Field}</p>
                    <p className="text-xs text-gray-600">{field.Value}</p>
                  </div>
                  {getStatusBadge(field.Status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Commercial Liability */}
      {(jobDetail.coi_validation?.Commercial_Liability || jobDetail.coi_analysis?.Validation?.Commercial_Liability) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Commercial Liability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(jobDetail.coi_validation?.Commercial_Liability || jobDetail.coi_analysis.Validation.Commercial_Liability || {}).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-muted-foreground">{key}</span>
                  {getStatusBadge(value)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Automobile Liability */}
      {(jobDetail.coi_validation?.Automobile_Liability || jobDetail.coi_analysis?.Validation?.Automobile_Liability) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Automobile Liability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(jobDetail.coi_validation?.Automobile_Liability || jobDetail.coi_analysis.Validation.Automobile_Liability || {}).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-muted-foreground">{key}</span>
                  {getStatusBadge(value)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Worker Compensation */}
      {(jobDetail.coi_validation?.Worker_Compensation || jobDetail.coi_analysis?.Validation?.Worker_Compensation) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardHat className="h-5 w-5" />
              Worker Compensation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(jobDetail.coi_validation?.Worker_Compensation || jobDetail.coi_analysis.Validation.Worker_Compensation || {}).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-muted-foreground">{key}</span>
                  {getStatusBadge(value)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personal Information */}
      {(jobDetail.coi_validation?.Personal || jobDetail.coi_analysis?.Validation?.Personal) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(jobDetail.coi_validation?.Personal || jobDetail.coi_analysis.Validation.Personal || {}).map(([key, value]) => (
                <div key={key}>
                  <label className="text-sm font-medium text-muted-foreground">{key}</label>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Policy Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Commercial Policy */}
        {(jobDetail.coi_validation?.Commercial || jobDetail.coi_analysis?.Validation?.Commercial) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Commercial Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(jobDetail.coi_validation?.Commercial || jobDetail.coi_analysis.Validation.Commercial || {}).map(([key, value]) => (
                <div key={key}>
                  <label className="text-sm font-medium text-muted-foreground">{key.replace(/_/g, ' ')}</label>
                  <p className="text-sm font-medium">
                    {key.includes('date') ? formatDate(value as string) : value}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Automobile Policy */}
        {(jobDetail.coi_validation?.Automobile || jobDetail.coi_analysis?.Validation?.Automobile) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                Automobile Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(jobDetail.coi_validation?.Automobile || jobDetail.coi_analysis.Validation.Automobile || {}).map(([key, value]) => (
                <div key={key}>
                  <label className="text-sm font-medium text-muted-foreground">{key.replace(/_/g, ' ')}</label>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Umbrella Policy */}
        {(jobDetail.coi_validation?.Umbrella || jobDetail.coi_analysis?.Validation?.Umbrella) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Umbrella className="h-5 w-5" />
                Umbrella Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(jobDetail.coi_validation?.Umbrella || jobDetail.coi_analysis.Validation.Umbrella || {}).map(([key, value]) => (
                <div key={key}>
                  <label className="text-sm font-medium text-muted-foreground">{key.replace(/_/g, ' ')}</label>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Workers Policy */}
      {(jobDetail.coi_validation?.Workers || jobDetail.coi_analysis?.Validation?.Workers) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardHat className="h-5 w-5" />
              Workers Policy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(jobDetail.coi_validation?.Workers || jobDetail.coi_analysis.Validation.Workers || {}).map(([key, value]) => (
                <div key={key}>
                  <label className="text-sm font-medium text-muted-foreground">{key.replace(/_/g, ' ')}</label>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Endorsement Analysis */}
      {jobDetail.endorsement_analysis && (
        <Card>
          <CardHeader>
            <CardTitle>Endorsement Analysis</CardTitle>
            <CardDescription>{jobDetail.endorsement_analysis.summary}</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="text-sm">
              {jobDetail.endorsement_analysis.comparison}
            </Badge>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={() => router.push(`/quick-analysis?jobId=${jobId}`)}
        >
          Run New Analysis
        </Button>
        <Button
          variant="outline"
          onClick={() => router.push(`/job-lists`)}
        >
          View All Jobs
        </Button>
      </div>
    </div>
  );
};

export default JobDetailPage;
