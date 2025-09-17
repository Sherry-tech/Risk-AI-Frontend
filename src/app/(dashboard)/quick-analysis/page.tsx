"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import axios from "axios";
import { Progress } from "@/components/ui/progress";
import { FileUpload } from "@/components/ui/file-upload";

interface AnalysisResult {
    Result: string;
    Tier: string;
    Reason: string;
    Readable: Array<{
        Field: string;
        Status: string;
        Value: string;
    }>;
    validation: any;
}

export default function QuickAnalysisPage() {
    const [file, setFile] = useState<File | null>(null);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (loading && progress < 99) {
            interval = setInterval(() => {
                setProgress(prev => {
                    const increment = Math.random() * 15;
                    const nextProgress = prev + increment;
                    return nextProgress >= 99 ? 99 : nextProgress;
                });
            }, 1250);
        }
        return () => clearInterval(interval);
    }, [loading, progress]);

    const handleAnalyze = async () => {
        if (!file) {
            toast({
                title: "Error",
                description: "Please select a file first",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        setProgress(0);
        const formData = new FormData();
        formData.append("uploaded_file_coi", file);

        try {
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/analysis/quick_coi_analysis`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (!response.data) {
                throw new Error("Analysis failed");
            }

            setProgress(100);
            setResult(response.data);
            toast({
                title: "Success",
                description: "Document analyzed successfully",
            });
        } catch (error: any) {
            console.error("Error analyzing document:", error);
            toast({
                title: "Error",
                description: error.response?.data?.detail || "Failed to analyze the document. Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setFile(null);
        setResult(null);
        setProgress(0);
    };

    return (
        <div className="flex flex-col w-full p-4">
            <div className="flex w-full flex-col space-y-8">
                <div className="space-y-4">
                    <h1 className="text-2xl font-bold">Quick COI Analysis</h1>
                    <p className="text-muted-foreground">
                        Upload a PDF file to analyze the content.
                    </p>
                </div>

                <div className="space-y-4">
                    <FileUpload
                        onFileSelect={(selectedFile) => setFile(selectedFile)}
                        accept={{
                            'application/pdf': ['.pdf']
                        }}
                    />
                    {file && (
                        <p className="text-sm text-muted-foreground">
                            Selected file: {file.name}
                        </p>
                    )}
                    <Button onClick={handleAnalyze} disabled={!file || loading}>
                        {loading ? "Analyzing..." : "Analyze Document"}
                    </Button>
                    {loading && (
                        <div className="space-y-2">
                            <Progress value={progress} className="w-full" />
                            <p className="text-sm text-gray-500">
                                Analyzing document... {Math.round(progress)}%
                            </p>
                        </div>
                    )}
                </div>

                {result && (
                    <div className="space-y-6">
                        <Card className="p-6">
                            <h2 className="mb-4 text-xl font-semibold">Analysis Result</h2>
                            <div className="grid gap-4">
                                <div>
                                    <span className="font-medium">Result:</span>{" "}
                                    <span
                                        className={`ml-2 rounded px-2 py-1 ${result.Result === "Pass"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-red-100 text-red-800"
                                            }`}
                                    >
                                        {result.Result}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-medium">Tier:</span>{" "}
                                    <span className="ml-2">{result.Tier}</span>
                                </div>
                                <div>
                                    <span className="font-medium">Reason:</span>{" "}
                                    <p className="mt-1 text-gray-600">{result.Reason}</p>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h2 className="mb-4 text-xl font-semibold">Detailed Results</h2>
                            <div className="grid gap-4">
                                {result.Readable.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between border-b pb-2"
                                    >
                                        <span className="font-medium">{item.Field}</span>
                                        <div className="flex items-center gap-4">
                                            <span>{item.Value}</span>
                                            <span
                                                className={`rounded px-2 py-1 ${item.Status === "Pass"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-red-100 text-red-800"
                                                    }`}
                                            >
                                                {item.Status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                )}
                {result && (
                    <Button onClick={handleReset} variant="outline">
                        Try Another
                    </Button>
                )}
            </div>
        </div>
    );
}
