import React from "react"

import { useState } from "react"
import { CalendarIcon, Plus, X } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { toast } from "sonner";


export default function AddElectionModal({ open, onOpenChange }) {
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState()
  const [endDate, setEndDate] = useState()
  const [candidates, setCandidates] = useState([])
  const [newCandidate, setNewCandidate] = useState("")

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "",
    eligibleVoters: "",
    requiresApproval: false,
    allowPublicResults: true,
    enableRealTimeResults: false,
  })

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addCandidate = () => {
    if (newCandidate.trim() && !candidates.includes(newCandidate.trim())) {
      setCandidates([...candidates, newCandidate.trim()])
      setNewCandidate("")
    }
  }

  const removeCandidate = (candidate) => {
    setCandidates(candidates.filter((c) => c !== candidate))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.type || !startDate || !endDate) {

      toast.error("Please fill in all required fields.")
      return
    }

    if (candidates.length < 2) {
      toast.error("Please add at least 2 candidates.")
      return
    }

    if (startDate >= endDate) {
      toast.error("End date must be after start date.")
      return
    }

    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    toast.success(`${formData.title} has been created successfully.`)

    setLoading(false)
    onOpenChange(false)

    // Reset form
    setFormData({
      title: "",
      description: "",
      type: "",
      eligibleVoters: "",
      requiresApproval: false,
      allowPublicResults: true,
      enableRealTimeResults: false,
    })
    setStartDate(undefined)
    setEndDate(undefined)
    setCandidates([])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background text-foreground border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Create New Election</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Set up a new election with candidates, dates, and configuration settings.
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
                  className="bg-background text-foreground border-input placeholder:text-muted-foreground"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type" className="text-foreground">
                  Election Type *
                </Label>
                <Select value={formData.type} onValueChange={(value) => handleInputChange("type", value)}>
                  <SelectTrigger className="bg-background text-foreground border-input">
                    <SelectValue placeholder="Select type" className="text-muted-foreground" />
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
                className="bg-background text-foreground border-input placeholder:text-muted-foreground resize-none"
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
                className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Election Dates */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Election Period</h3>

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
                      )}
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
                      )}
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

          {/* Candidates */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Candidates</h3>

            <div className="flex gap-2">
              <Input
                value={newCandidate}
                onChange={(e) => setNewCandidate(e.target.value)}
                placeholder="Enter candidate name"
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addCandidate())}
                className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              />
              <Button type="button" onClick={addCandidate} size="sm" className="shrink-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {candidates.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {candidates.map((candidate) => (
                  <Badge
                    key={candidate}
                    variant="secondary"
                    className="flex items-center gap-1 bg-secondary text-secondary-foreground"
                  >
                    {candidate}
                    <span
                      className="h-3 w-3 cursor-pointer hover:text-destructive flex items-center"
                      onClick={() => removeCandidate(candidate)}
                    >
                      <X className="h-3 w-3" />
                    </span>
                  </Badge>
                ))}
              </div>
            )}

            <p className="text-sm text-muted-foreground">
              {candidates.length} candidate{candidates.length !== 1 ? "s" : ""} added (minimum 2 required)
            </p>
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
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create Election"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
