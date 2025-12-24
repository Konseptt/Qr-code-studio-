import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DownloadSimple } from "@phosphor-icons/react"

interface DownloadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDownload: (format: string, size: number) => void
}

export function DownloadDialog({ open, onOpenChange, onDownload }: DownloadDialogProps) {
  const [format, setFormat] = useState("png")
  const [size, setSize] = useState(1024)

  const handleDownload = () => {
    onDownload(format, size)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Download QR Code</DialogTitle>
          <DialogDescription>
            Choose your preferred format and size for the QR code download.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Format</Label>
            <RadioGroup value={format} onValueChange={setFormat}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="png" id="format-png" />
                <Label htmlFor="format-png" className="font-normal cursor-pointer">
                  PNG - Best for web and digital use
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="jpeg" id="format-jpeg" />
                <Label htmlFor="format-jpeg" className="font-normal cursor-pointer">
                  JPEG - Smaller file size
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="svg" id="format-svg" />
                <Label htmlFor="format-svg" className="font-normal cursor-pointer">
                  SVG - Scalable vector format
                </Label>
              </div>
            </RadioGroup>
          </div>

          {format !== 'svg' && (
            <div className="space-y-3">
              <Label htmlFor="size-select">Size</Label>
              <Select value={size.toString()} onValueChange={(v) => setSize(parseInt(v))}>
                <SelectTrigger id="size-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="512">512 × 512 px</SelectItem>
                  <SelectItem value="1024">1024 × 1024 px</SelectItem>
                  <SelectItem value="2048">2048 × 2048 px</SelectItem>
                  <SelectItem value="4096">4096 × 4096 px</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleDownload} className="gap-2">
            <DownloadSimple size={16} weight="bold" />
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
