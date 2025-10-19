import { useState, useEffect } from "react";
import { Calendar as CalendarIcon, ChevronsUpDown } from "lucide-react";
import { format, parseISO, set } from "date-fns";
import axios from "axios";
import { toast } from "sonner";
import { getValidAccessToken } from "../utils/tokenHelper";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "./ui/skeleton";

export default function EditElectionModal({ open, onOpenChange, election, onElectionUpdated }) {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  const [electionType, setElectionType] = useState("");
  const [startDate, setStartDate] = useState();
  const [startTime, setStartTime] = useState("09:00");
  const [endDate, setEndDate] = useState();
  const [endTime, setEndTime] = useState("17:00");
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [allCandidates, setAllCandidates] = useState([]);

  const [isFetchingCandidates, setIsFetchingCandidates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (election) {
      const typeMapping = {
        Presidential: "PR",
        "Vice Presidential": "VP",
        Secretary: "SC",
      };

      const start = parseISO(election.start_date);
      const end = parseISO(election.end_date);

      setElectionType(typeMapping[election.election_type] || "");
      setStartDate(start);
      setStartTime(format(start, "HH:mm"));
      setEndDate(end);
      setEndTime(format(end, "HH:mm"));
      setSelectedCandidates(election.candidates || []);
    }
  }, [election]);

  const getElectionStatus = (election) => {
    if (!election?.start_date || !election?.end_date) return "Draft";
    const now = new Date();
    const start = parseISO(election.start_date);
    const end = parseISO(election.end_date);
    if (now < start) return "Upcoming";
    if (now > end) return "Ended";
    return "Active";
  };

  const electionStatus = election ? getElectionStatus(election) : null;
  const isEditable = electionStatus === "Upcoming";

  useEffect(() => {
    const fetchCandidates = async () => {
      if (open) {
        setIsFetchingCandidates(true);
        try {
          const tokens = await getValidAccessToken();
          if (!tokens?.access) {
            toast.error("Authentication error. Please log in again.");
            return;
          }
          const response = await axios.get(`${apiUrl}/api/candidates/active/`, {
            headers: { Authorization: `JWT ${tokens.access}` }
          });
          setAllCandidates(response.data || []);
        } catch (error) {
          console.error("Error fetching candidates:", error);
          toast.error("Failed to fetch candidates.");
        } finally {
          setIsFetchingCandidates(false);
        }
      }
    };

    if (isEditable) {
      fetchCandidates();
    }
  }, [open, isEditable, apiUrl]);

  const handleClose = () => {
    onOpenChange(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isEditable) {
      toast.warning("This election cannot be edited as it is active or has ended.");
      return;
    }

    if (!electionType || !startDate || !endDate || selectedCandidates.length < 2) {
      toast.error("Please fill all required fields and select at least 2 candidates.");
      return;
    }

    const startDateTime = set(startDate, {
      hours: parseInt(startTime.split(":")[0]),
      minutes: parseInt(startTime.split(":")[1]),
    });

    const endDateTime = set(endDate, {
      hours: parseInt(endTime.split(":")[0]),
      minutes: parseInt(endTime.split(":")[1]),
    });

    if (startDateTime >= endDateTime) {
      toast.error("End date and time must be after start date and time.");
      return;
    }

    setIsSubmitting(true);
    try {
      const tokens = await getValidAccessToken();
      const payload = {
        election_type: electionType,
        candidates: selectedCandidates.map((c) => c.id),
        start_date: startDateTime.toISOString(),
        end_date: endDateTime.toISOString(),
      };

      await axios.patch(`${apiUrl}/api/elections/${election.id}/`, payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `JWT ${tokens.access}`,
        },
      });

      toast.success("Election updated successfully!");
      if (onElectionUpdated) {
        onElectionUpdated();
      }
      handleClose();
    } catch (error) {
      console.error("Error updating election:", error);
      toast.error(
        error.response?.data?.detail ||
        Object.values(error.response?.data || {})?.flat()?.join(" ") ||
        "Failed to update election."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCandidateSelect = (candidate) => {
    setSelectedCandidates((prev) =>
      prev.some((c) => c.id === candidate.id)
        ? prev.filter((c) => c.id !== candidate.id)
        : [...prev, candidate]
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Election</DialogTitle>
          <DialogDescription>
            Update the details for this election.
            {!isEditable && electionStatus && (
              <span className="text-yellow-600 block mt-2">
                This election is {electionStatus.toLowerCase()} and cannot be edited.
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Election Type *</Label>
              <Select required value={electionType} onValueChange={setElectionType} disabled={!isEditable}>
                <SelectTrigger>
                  <SelectValue placeholder="Select election type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PR">Presidential</SelectItem>
                  <SelectItem value="VP">Vice Presidential</SelectItem>
                  <SelectItem value="SC">Secretary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date & Time *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")} disabled={!isEditable}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus disabled={!isEditable} />
                  </PopoverContent>
                </Popover>
                <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} disabled={!isEditable} />
              </div>
              <div className="space-y-2">
                <Label>End Date & Time *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")} disabled={!isEditable}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={endDate} onSelect={setEndDate} disabled={(date) => date < (startDate || new Date()) || !isEditable} initialFocus />
                  </PopoverContent>
                </Popover>
                <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} disabled={!isEditable} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Candidates * <span className="text-muted-foreground">(min. 2)</span></Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between" disabled={!isEditable}>
                    <span>
                      {selectedCandidates.length > 0 ? `${selectedCandidates.length} selected` : "Select candidates"}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)] max-h-60 overflow-y-auto">
                  <DropdownMenuLabel>Available Candidates</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {isFetchingCandidates ? (
                    <div className="p-2 space-y-2">
                      <Skeleton className="h-6" />
                      <Skeleton className="h-6" />
                      <Skeleton className="h-6" />
                    </div>
                  ) : allCandidates.length > 0 ? (
                    allCandidates.map((candidate) => (
                      <DropdownMenuCheckboxItem
                        key={candidate.id}
                        checked={selectedCandidates.some((c) => c.id === candidate.id)}
                        onSelect={(e) => e.preventDefault()}
                        onCheckedChange={() => handleCandidateSelect(candidate)}
                        className="pr-4"
                        disabled={!isEditable}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span>{candidate.name}</span>
                          <span className="text-xs text-muted-foreground font-medium">
                            {candidate.role_display}
                          </span>
                        </div>
                      </DropdownMenuCheckboxItem>
                    ))
                  ) : (
                    <div className="p-2 text-sm text-muted-foreground">No active candidates found.</div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || isFetchingCandidates || !isEditable}>
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V4a4 4 0 00-4 4H4z"></path>
                  </svg>
                  Updating...
                </>
              ) : (
                "Update Election"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}