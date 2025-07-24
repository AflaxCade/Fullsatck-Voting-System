import { useState } from "react"
import { Download, FileText, FileSpreadsheet, BarChart3, Calendar } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner";


export default function ExportResultsModal({ open, onOpenChange, election }) {
  const [loading, setLoading] = useState(false)
  const [exportFormat, setExportFormat] = useState("pdf")
  const [reportType, setReportType] = useState("summary")
  const [includeOptions, setIncludeOptions] = useState({
    voterTurnout: true,
    candidateDetails: true,
    voteBreakdown: true,
    timeline: false,
    demographics: false,
    auditTrail: false,
  })

  const handleExport = async () => {
    if (!election) return

    setLoading(true)

    // Simulate export generation
    await new Promise((resolve) => setTimeout(resolve, 3000))

    toast.success(`${election.title} results have been exported successfully.`)

    setLoading(false)
    onOpenChange(false)
  }

  const handleOptionChange = (option, checked) => {
    setIncludeOptions((prev) => ({ ...prev, [option]: !!checked }))
  }

  if (!election) return null

  const formatOptions = [
    { value: "pdf", label: "PDF Report", icon: FileText, description: "Professional formatted report" },
    { value: "excel", label: "Excel Spreadsheet", icon: FileSpreadsheet, description: "Raw data for analysis" },
    { value: "csv", label: "CSV Data", icon: BarChart3, description: "Comma-separated values" },
  ]

  const reportTypes = [
    { value: "summary", label: "Summary Report", description: "Key results and statistics" },
    { value: "detailed", label: "Detailed Report", description: "Comprehensive analysis with charts" },
    { value: "raw", label: "Raw Data", description: "All vote records and metadata" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] bg-background text-foreground border-border flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Download className="h-5 w-5" />
            Export Election Results
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Generate and download election results in your preferred format.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-6">
          {/* Election Info */}
          <div className="p-4 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-medium text-foreground">{election.title}</h4>
            <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
              <div className="text-foreground">
                <span className="font-medium">Status:</span> {election.status}
              </div>
              <div className="text-foreground">
                <span className="font-medium">Total Votes:</span> {election.totalVotes.toLocaleString()}
              </div>
              <div className="text-foreground">
                <span className="font-medium">Turnout:</span> {election.turnoutRate.toFixed(1)}%
              </div>
              <div className="text-foreground">
                <span className="font-medium">Candidates:</span> {election.totalCandidates}
              </div>
            </div>
          </div>

          {/* Export Format */}
          <div className="space-y-3">
            <Label className="text-base font-medium text-foreground">Export Format</Label>
            <RadioGroup value={exportFormat} onValueChange={setExportFormat}>
              {formatOptions.map((format) => (
                <div
                  key={format.value}
                  className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50"
                >
                  <RadioGroupItem value={format.value} id={format.value} />
                  <format.icon className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1">
                    <label htmlFor={format.value} className="font-medium cursor-pointer text-foreground">
                      {format.label}
                    </label>
                    <p className="text-sm text-muted-foreground">{format.description}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Report Type */}
          <div className="space-y-3">
            <Label className="text-base font-medium text-foreground">Report Type</Label>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="bg-background text-foreground border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background text-foreground border-border">
                {reportTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value} className="text-foreground hover:bg-accent">
                    <div>
                      <div className="font-medium">{type.label}</div>
                      <div className="text-sm text-muted-foreground">{type.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Include Options */}
          <div className="space-y-3">
            <Label className="text-base font-medium text-foreground">Include in Report</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="voterTurnout"
                  checked={includeOptions.voterTurnout}
                  onCheckedChange={(checked) => handleOptionChange("voterTurnout", !!checked)}
                />
                <label htmlFor="voterTurnout" className="text-sm font-medium cursor-pointer text-foreground">
                  Voter Turnout Statistics
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="candidateDetails"
                  checked={includeOptions.candidateDetails}
                  onCheckedChange={(checked) => handleOptionChange("candidateDetails", !!checked)}
                />
                <label htmlFor="candidateDetails" className="text-sm font-medium cursor-pointer text-foreground">
                  Candidate Information
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="voteBreakdown"
                  checked={includeOptions.voteBreakdown}
                  onCheckedChange={(checked) => handleOptionChange("voteBreakdown", !!checked)}
                />
                <label htmlFor="voteBreakdown" className="text-sm font-medium cursor-pointer text-foreground">
                  Vote Breakdown by Region
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="timeline"
                  checked={includeOptions.timeline}
                  onCheckedChange={(checked) => handleOptionChange("timeline", !!checked)}
                />
                <label htmlFor="timeline" className="text-sm font-medium cursor-pointer text-foreground">
                  Voting Timeline
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="demographics"
                  checked={includeOptions.demographics}
                  onCheckedChange={(checked) => handleOptionChange("demographics", !!checked)}
                />
                <label htmlFor="demographics" className="text-sm font-medium cursor-pointer text-foreground">
                  Demographic Analysis
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auditTrail"
                  checked={includeOptions.auditTrail}
                  onCheckedChange={(checked) => handleOptionChange("auditTrail", !!checked)}
                />
                <label htmlFor="auditTrail" className="text-sm font-medium cursor-pointer text-foreground">
                  Audit Trail
                </label>
              </div>
            </div>
          </div>

          {/* Preview Info */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="font-medium text-blue-900 dark:text-blue-100">Export Preview</span>
            </div>
            <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <p>• Format: {formatOptions.find((f) => f.value === exportFormat)?.label}</p>
              <p>• Type: {reportTypes.find((t) => t.value === reportType)?.label}</p>
              <p>• Sections: {Object.values(includeOptions).filter(Boolean).length} included</p>
              <p>
                • Estimated size:{" "}
                {exportFormat === "pdf" ? "2-5 MB" : exportFormat === "excel" ? "500 KB - 2 MB" : "50-200 KB"}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 mt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleExport} disabled={loading}>
            {loading ? "Generating..." : "Export Results"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
