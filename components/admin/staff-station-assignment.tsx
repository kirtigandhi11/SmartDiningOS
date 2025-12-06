"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Users, Plus, X, ChefHat } from "lucide-react";

interface Staff {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
  };
  position: string | null;
}

interface StationStaff {
  id: string;
  staffId: string;
  role: string | null;
  isActive: boolean;
  assignedAt: string;
  staff: {
    id: string;
    userId: string;
    name: string | null;
    email: string | null;
    position: string | null;
  } | null;
}

interface KitchenStation {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  capacity: number | null;
  isActive: boolean;
}

interface StaffStationAssignmentProps {
  stationId: string;
}

export function StaffStationAssignment({ stationId }: StaffStationAssignmentProps) {
  const queryClient = useQueryClient();
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [staffRole, setStaffRole] = useState("staff");

  // Fetch station staff
  const { data: stationStaff, isLoading: staffLoading } = useQuery<StationStaff[]>({
    queryKey: ["station-staff", stationId],
    queryFn: async () => {
      const res = await fetch(`/api/admin/stations/${stationId}/staff`);
      if (!res.ok) throw new Error("Failed to fetch station staff");
      const data = await res.json();
      return data.staff || [];
    },
  });

  // Fetch all staff
  const { data: allStaff, isLoading: allStaffLoading } = useQuery<Staff[]>({
    queryKey: ["all-staff"],
    queryFn: async () => {
      const res = await fetch("/api/staff");
      if (!res.ok) throw new Error("Failed to fetch staff");
      return res.json();
    },
  });

  // Fetch station details
  const { data: station } = useQuery<KitchenStation>({
    queryKey: ["station", stationId],
    queryFn: async () => {
      const res = await fetch(`/api/kitchen/stations/${stationId}`);
      if (!res.ok) throw new Error("Failed to fetch station");
      return res.json();
    },
  });

  // Assign staff to station
  const assignMutation = useMutation({
    mutationFn: async ({ staffId, role }: { staffId: string; role: string }) => {
      const res = await fetch(`/api/admin/stations/${stationId}/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId, role }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to assign staff");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Staff assigned to station");
      queryClient.invalidateQueries({ queryKey: ["station-staff", stationId] });
      setIsAssignDialogOpen(false);
      setSelectedStaffId("");
      setStaffRole("staff");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to assign staff");
    },
  });

  // Remove staff from station
  const removeMutation = useMutation({
    mutationFn: async (staffId: string) => {
      const res = await fetch(`/api/admin/stations/${stationId}/staff?staffId=${staffId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to remove staff");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Staff removed from station");
      queryClient.invalidateQueries({ queryKey: ["station-staff", stationId] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to remove staff");
    },
  });

  const handleAssign = () => {
    if (!selectedStaffId) {
      toast.error("Please select a staff member");
      return;
    }
    assignMutation.mutate({ staffId: selectedStaffId, role: staffRole });
  };

  const handleRemove = (staffId: string) => {
    if (confirm("Are you sure you want to remove this staff member from the station?")) {
      removeMutation.mutate(staffId);
    }
  };

  // Get available staff (not already assigned)
  const assignedStaffIds = new Set(stationStaff?.map((s) => s.staffId) || []);
  const availableStaff = allStaff?.filter((s) => !assignedStaffIds.has(s.userId)) || [];

  if (staffLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Staff Assignment
            </CardTitle>
            <CardDescription>
              {station?.name} - Manage staff assignments
            </CardDescription>
          </div>
          <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsAssignDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Assign Staff
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign Staff to Station</DialogTitle>
                <DialogDescription>
                  Select a staff member to assign to this kitchen station
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="staff-select">Staff Member</Label>
                  <Select
                    value={selectedStaffId}
                    onValueChange={setSelectedStaffId}
                    disabled={allStaffLoading}
                  >
                    <SelectTrigger id="staff-select">
                      <SelectValue placeholder="Select staff member" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableStaff.length === 0 ? (
                        <SelectItem value="" disabled>
                          No available staff
                        </SelectItem>
                      ) : (
                        availableStaff.map((staff) => (
                          <SelectItem key={staff.userId} value={staff.userId}>
                            {staff.user.name || staff.user.email || "Unknown"}
                            {staff.position && ` - ${staff.position}`}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="role-input">Role</Label>
                  <Select value={staffRole} onValueChange={setStaffRole}>
                    <SelectTrigger id="role-input">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="chef">Chef</SelectItem>
                      <SelectItem value="assistant">Assistant</SelectItem>
                      <SelectItem value="supervisor">Supervisor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsAssignDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAssign}
                    disabled={!selectedStaffId || assignMutation.isPending}
                  >
                    {assignMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Assign
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {!stationStaff || stationStaff.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ChefHat className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No staff assigned to this station</p>
            <p className="text-sm">Click &quot;Assign Staff&quot; to add staff members</p>
          </div>
        ) : (
          <div className="space-y-2">
            {stationStaff.map((assignment) => (
              <div
                key={assignment.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="font-medium">
                      {assignment.staff?.name || assignment.staff?.email || "Unknown"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {assignment.staff?.position || "Staff"}
                    </div>
                  </div>
                  <Badge variant="secondary">{assignment.role || "staff"}</Badge>
                  <div className="text-xs text-muted-foreground">
                    Assigned {new Date(assignment.assignedAt).toLocaleDateString()}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(assignment.staffId)}
                  disabled={removeMutation.isPending}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

