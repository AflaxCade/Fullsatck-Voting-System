import { useState } from "react"
import { Download, FileText, FileSpreadsheet, FileJson } from "lucide-react"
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
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"

export default function ExportResultsModal({ open, onOpenChange, election }) {
  const [loading, setLoading] = useState(false)
  const [exportFormat, setExportFormat] = useState("csv")

  if (!election) return null

  const exportToCSV = () => {
    const headers = ["Candidate ID", "Name", "Role", "Slogan", "Votes"]
    const csvRows = [headers.join(",")]

    for (const candidate of election.candidates) {
      const values = [
        candidate.id,
        `"${candidate.name}"`,
        `"${candidate.role_display}"`,
        `"${candidate.campaign_slogan}"`,
        candidate.votes,
      ]
      csvRows.push(values.join(','))
    }

    const csvContent = csvRows.join("\n")
    downloadFile(csvContent, `election-results-${election.id}.csv`, "text/csv;charset=utf-8;")
  }

  const exportToJSON = () => {
    const jsonData = JSON.stringify(election, null, 2)
    downloadFile(jsonData, `election-results-${election.id}.json`, "application/json")
  }

  const exportToExcel = () => {
    const headers = ["Candidate ID", "Name", "Role", "Slogan", "Votes"]
    const tsvRows = [headers.join("\t")]

    for (const candidate of election.candidates) {
      const values = [
        candidate.id,
        candidate.name,
        candidate.role_display,
        candidate.campaign_slogan,
        candidate.votes,
      ]
      tsvRows.push(values.join("\t"))
    }

    const tsvContent = tsvRows.join("\n")
    const BOM = "\uFEFF"
    downloadFile(BOM + tsvContent, `election-results-${election.id}.xlsx`, "text/csv;charset=utf-8;")
  }

  const exportToPDF = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Election Results - ${election.election_type}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
        </style>
      </head>
      <body>
        <h1>Election Results: ${election.election_type}</h1>
        <p><strong>Start Date:</strong> ${format(new Date(election.start_date), "PPP")}</p>
        <p><strong>End Date:</strong> ${format(new Date(election.end_date), "PPP")}</p>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Slogan</th>
              <th>Votes</th>
            </tr>
          </thead>
          <tbody>
            ${election.candidates
        .map(
          (c) => `
              <tr>
                <td>${c.id}</td>
                <td>${c.name}</td>
                <td>${c.role_display}</td>
                <td>${c.campaign_slogan}</td>
                <td>${c.votes}</td>
              </tr>
            `
        )
        .join("")}
          </tbody>
        </table>
      </body>
      </html>
    `
    downloadFile(htmlContent, `election-results-${election.id}.html`, "text/html")
    alert(
      "HTML file downloaded! To convert to PDF:\n\n1. Open the downloaded HTML file in your browser\n2. Press Ctrl+P (or Cmd+P on Mac)\n3. Select 'Save as PDF' as the destination\n4. Click 'Save'"
    )
  }

  const downloadFile = (content, fileName, contentType) => {
    const blob = new Blob([content], { type: contentType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", fileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleExport = () => {
    setLoading(true)
    try {
      switch (exportFormat) {
        case "csv":
          exportToCSV()
          break
        case "json":
          exportToJSON()
          break
        case "excel":
          exportToExcel()
          break
        case "pdf":
          exportToPDF()
          break
        default:
          toast.error("Invalid export format selected.")
      }
      if (exportFormat !== 'pdf') {
        toast.success("Election results have been exported successfully.")
      }
    } catch (error) {
      console.error("Export failed:", error)
      toast.error("An error occurred during the export.")
    } finally {
      setLoading(false)
      onOpenChange(false)
    }
  }

  const formatOptions = [
    { value: "csv", label: "CSV", icon: FileText, description: "Comma-separated values" },
    { value: "json", label: "JSON", icon: FileJson, description: "Raw data in JSON format" },
    { value: "excel", label: "Excel", icon: FileSpreadsheet, description: "Opens directly in Excel" },
    { value: "pdf", label: "PDF", icon: FileText, description: "Printable HTML, save as PDF" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-background text-foreground border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Download className="h-5 w-5" />
            Export Election Results
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Generate and download election results in your preferred format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label className="text-base font-medium text-foreground">Export Format</Label>
            <RadioGroup value={exportFormat} onValueChange={setExportFormat} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formatOptions.map((format) => (
                <div
                  key={format.value}
                  className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => setExportFormat(format.value)}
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
        </div>

        <DialogFooter className="flex-shrink-0 mt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleExport} disabled={loading}>
            {loading ? "Generating..." : `Export as ${exportFormat.toUpperCase()}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}