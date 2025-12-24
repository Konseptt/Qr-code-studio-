import { useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ListBullets, WarningCircle } from "@phosphor-icons/react"
import { motion } from "framer-motion"

interface BulkUrlInputProps {
  value: string
  onChange: (value: string) => void
}

export function BulkUrlInput({ value, onChange }: BulkUrlInputProps) {
  const [errors, setErrors] = useState<string[]>([])

  const validateUrls = (text: string) => {
    if (!text.trim()) {
      setErrors([])
      return
    }

    const urls = text.split('\n').filter(line => line.trim())
    const invalidUrls: string[] = []

    urls.forEach((url, index) => {
      try {
        new URL(url.trim())
      } catch {
        invalidUrls.push(`Line ${index + 1}: "${url.trim().substring(0, 30)}..."`)
      }
    })

    setErrors(invalidUrls)
  }

  const handleChange = (newValue: string) => {
    onChange(newValue)
    validateUrls(newValue)
  }

  const urlCount = value.split('\n').filter(line => line.trim()).length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="bulk-urls" className="flex items-center gap-2">
          <ListBullets size={18} weight="bold" />
          Bulk URLs
        </Label>
        {urlCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full"
          >
            {urlCount} {urlCount === 1 ? 'URL' : 'URLs'}
          </motion.span>
        )}
      </div>
      
      <Textarea
        id="bulk-urls"
        placeholder="Enter one URL per line:
https://example.com
https://github.com
https://google.com"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="min-h-[180px] font-mono text-sm resize-y"
      />
      
      <p className="text-xs text-muted-foreground">
        Enter multiple URLs (one per line) to generate QR codes in bulk
      </p>

      {errors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Alert variant="destructive">
            <WarningCircle size={16} weight="bold" />
            <AlertDescription>
              <p className="font-semibold mb-1">Invalid URLs detected:</p>
              <ul className="text-xs space-y-1 max-h-20 overflow-y-auto">
                {errors.slice(0, 5).map((error, i) => (
                  <li key={i}>• {error}</li>
                ))}
                {errors.length > 5 && (
                  <li className="text-muted-foreground">... and {errors.length - 5} more</li>
                )}
              </ul>
            </AlertDescription>
          </Alert>
        </motion.div>
      )}
    </div>
  )
}
