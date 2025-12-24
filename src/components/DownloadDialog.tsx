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
import { DownloadSimple, FileImage, FileSvg, FileJpg } from "@phosphor-icons/react"
import { motion, AnimatePresence } from "framer-motion"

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

  const formatIcons = {
    png: FileImage,
    jpeg: FileJpg,
    svg: FileSvg,
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DownloadSimple size={20} weight="duotone" className="text-primary" />
            Download QR Code
          </DialogTitle>
          <DialogDescription>
            Choose your preferred format and size for the QR code download.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Format</Label>
            <RadioGroup value={format} onValueChange={setFormat}>
              {(["png", "jpeg", "svg"] as const).map((fmt) => {
                const Icon = formatIcons[fmt]
                return (
                  <motion.div
                    key={fmt}
                    className="flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <RadioGroupItem value={fmt} id={`format-${fmt}`} />
                    <Label htmlFor={`format-${fmt}`} className="font-normal cursor-pointer flex items-center gap-2 flex-1">
                      <Icon size={18} weight="duotone" className="text-muted-foreground" />
                      <span className="flex-1">
                        {fmt.toUpperCase()} - {
                          fmt === "png" ? "Best for web and digital use" :
                          fmt === "jpeg" ? "Smaller file size" :
                          "Scalable vector format"
                        }
                      </span>
                    </Label>
                  </motion.div>
                )
              })}
            </RadioGroup>
          </div>

          <AnimatePresence mode="wait">
            {format !== 'svg' && (
              <motion.div 
                className="space-y-3"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button onClick={handleDownload} className="gap-2">
              <DownloadSimple size={16} weight="bold" />
              Download
            </Button>
          </motion.div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
