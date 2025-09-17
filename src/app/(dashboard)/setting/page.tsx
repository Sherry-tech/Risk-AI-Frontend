"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

const page = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  // Fetch current email
  const fetchEmail = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/api/v1/settings/get_email");
      setEmail(response.data.email);
    } catch (error) {
      console.error("Error fetching email:", error);
      toast({
        title: "Error",
        description: "Failed to fetch email settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Update email
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }

    setIsUpdating(true);
    try {
      await api.post("/api/v1/settings/update_email", { email });
      
      // Show success toast immediately after successful API call
      toast({
        description: "Email updated successfully",
      });
      
      // Optionally refresh the email
      await fetchEmail();
    } catch (error) {
      console.error("Error updating email:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update email. Please try again.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    fetchEmail();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Email configuration and toggle button */}
      <div className="space-y-6 rounded-md border p-6">
        {isLoading ? (
          <div className="flex items-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading email settings...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <Input 
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isUpdating}
            />
            <div className="text-right">
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Email"
                )}
              </Button>
            </div>
          </form>
        )}

        <hr />
      </div>
      <Toaster />
    </div>
  );
};

export default page;
