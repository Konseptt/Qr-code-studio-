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
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <DownloadSimple size={18} weight="duotone" className="text-primary sm:w-5 sm:h-5" />
            Download QR Code
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Choose your preferred format and size for the QR code download.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 py-3 sm:py-4">
          <div className="space-y-2 sm:space-y-3">
            <Label className="text-sm">Format</Label>
            <RadioGroup value={format} onValueChange={setFormat}>
              {(["png", "jpeg", "svg"] as const).map((fmt) => {
                const Icon = formatIcons[fmt]
                return (
                  <motion.div
                    key={fmt}
                    className="flex items-start sm:items-center space-x-2"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <RadioGroupItem value={fmt} id={`format-${fmt}`} className="mt-0.5 sm:mt-0" />
                    <Label htmlFor={`format-${fmt}`} className="font-normal cursor-pointer flex items-center gap-2 flex-1 text-sm">
                      <Icon size={16} weight="duotone" className="text-muted-foreground shrink-0 sm:w-[18px] sm:h-[18px]" />
                      <span className="flex-1">
                        <span className="font-medium">{fmt.toUpperCase()}</span>
                        <span className="hidden sm:inline"> - </span>
                        <span className="block sm:inline text-xs sm:text-sm text-muted-foreground">
                          {fmt === "png" ? "Best for web and digital use" :
                          fmt === "jpeg" ? "Smaller file size" :
                          "Scalable vector format"}
                        </span>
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
                className="space-y-2 sm:space-y-3"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Label htmlFor="size-select" className="text-sm">Size</Label>
                <Select value={size.toString()} onValueChange={(v) => setSize(parseInt(v))}>
                  <SelectTrigger id="size-select" className="text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="512" className="text-sm">512 × 512 px</SelectItem>
                    <SelectItem value="1024" className="text-sm">1024 × 1024 px</SelectItem>
                    <SelectItem value="2048" className="text-sm">2048 × 2048 px</SelectItem>
                    <SelectItem value="4096" className="text-sm">4096 × 4096 px</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)} className="w-full sm:w-auto text-sm">
            Cancel
          </Button>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
            <Button onClick={handleDownload} className="gap-2 w-full text-sm">
              <DownloadSimple size={16} weight="bold" />
              Download
            </Button>
          </motion.div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
