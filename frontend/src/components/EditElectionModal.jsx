import React from "react"

import { useState, useEffect } from "react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { toast } from "sonner";

export default function EditElectionModal({ open, onOpenChange, election }) {
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState()
  const [endDate, setEndDate] = useState()

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "",
    eligibleVoters: "",
    requiresApproval: false,
    allowPublicResults: true,
    enableRealTimeResults: false,
  })

  // Populate form when election changes
  useEffect(() => {
    if (election) {
      setFormData({
        title: election.title,
        description: election.description,
        type: election.type,
        eligibleVoters: election.eligibleVoters.toString(),
        requiresApproval: false, // These would come from election settings
        allowPublicResults: true,
        enableRealTimeResults: false,
      })
      setStartDate(election.startDate)
      setEndDate(election.endDate)
    }
  }, [election])

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.type || !startDate || !endDate) {
      toast.error("Please fill in all required fields.")
      return
    }

    if (startDate >= endDate) {
      toast.error("End date must be after start date.")
      return
    }

    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    toast.success(`${formData.title} has been updated successfully.`)

    setLoading(false)
    onOpenChange(false)
  }

  if (!election) return null

  const canEditDates = election.status === "Draft" || election.status === "Scheduled"
  const canEditBasicInfo = election.status !== "Completed"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background text-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Edit Election</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Update election details and settings. Some fields may be locked based on election status.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Basic Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-foreground">
                  Election Title *
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="e.g., Presidential Election 2024"
                  disabled={!canEditBasicInfo}
                  className="bg-background text-foreground border-input placeholder:text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type" className="text-foreground">
                  Election Type *
                </Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => handleInputChange("type", value)}
                  disabled={!canEditBasicInfo}
                >
                  <SelectTrigger className="bg-background text-foreground border-input disabled:opacity-50 disabled:cursor-not-allowed">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-background text-foreground border-border">
                    <SelectItem value="Presidential" className="text-foreground hover:bg-accent">
                      Presidential
                    </SelectItem>
                    <SelectItem value="Governor" className="text-foreground hover:bg-accent">
                      Governor
                    </SelectItem>
                    <SelectItem value="Senate" className="text-foreground hover:bg-accent">
                      Senate
                    </SelectItem>
                    <SelectItem value="Mayor" className="text-foreground hover:bg-accent">
                      Mayor
                    </SelectItem>
                    <SelectItem value="Local" className="text-foreground hover:bg-accent">
                      Local
                    </SelectItem>
                    <SelectItem value="Other" className="text-foreground hover:bg-accent">
                      Other
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Brief description of the election..."
                rows={3}
                disabled={!canEditBasicInfo}
                className="bg-background text-foreground border-input placeholder:text-muted-foreground resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="eligibleVoters" className="text-foreground">
                Estimated Eligible Voters
              </Label>
              <Input
                id="eligibleVoters"
                type="number"
                value={formData.eligibleVoters}
                onChange={(e) => handleInputChange("eligibleVoters", e.target.value)}
                placeholder="e.g., 50000"
                disabled={!canEditBasicInfo}
                className="bg-background text-foreground border-input placeholder:text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Election Dates */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Election Period</h3>

            {!canEditDates && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Election dates cannot be modified for {election.status.toLowerCase()} elections.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Start Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground",
                        !startDate && "text-muted-foreground",
                        !canEditDates && "opacity-50 cursor-not-allowed",
                      )}
                      disabled={!canEditDates}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : "Pick start date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-background border-border" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="bg-background text-foreground"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">End Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground",
                        !endDate && "text-muted-foreground",
                        !canEditDates && "opacity-50 cursor-not-allowed",
                      )}
                      disabled={!canEditDates}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : "Pick end date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-background border-border" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      disabled={(date) => date < (startDate || new Date())}
                      initialFocus
                      className="bg-background text-foreground"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Election Settings</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-foreground">Requires Approval</Label>
                  <p className="text-sm text-muted-foreground">Votes need admin approval before counting</p>
                </div>
                <Switch
                  checked={formData.requiresApproval}
                  onCheckedChange={(checked) => handleInputChange("requiresApproval", checked)}
                  disabled={election.status === "Active" || election.status === "Completed"}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-foreground">Allow Public Results</Label>
                  <p className="text-sm text-muted-foreground">Results visible to all users during election</p>
                </div>
                <Switch
                  checked={formData.allowPublicResults}
                  onCheckedChange={(checked) => handleInputChange("allowPublicResults", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-foreground">Real-time Results</Label>
                  <p className="text-sm text-muted-foreground">Show live vote counts as they come in</p>
                </div>
                <Switch
                  checked={formData.enableRealTimeResults}
                  onCheckedChange={(checked) => handleInputChange("enableRealTimeResults", checked)}
                />
              </div>
            </div>
          </div>

          {/* Current Status Info */}
          <div className="p-4 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-medium mb-2 text-foreground">Current Status: {election.status}</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• Total Votes: {election.totalVotes.toLocaleString()}</p>
              <p>• Candidates: {election.totalCandidates}</p>
              <p>• Turnout Rate: {election.turnoutRate.toFixed(1)}%</p>
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit} disabled={loading}>
            {loading ? "Updating..." : "Update Election"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
