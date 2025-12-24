import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface UrlInputProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

export function UrlInput({ value, onChange, error }: UrlInputProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="url-input">Website URL</Label>
        <Input
          id="url-input"
          type="url"
          placeholder="https://example.com"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={error ? "border-destructive" : ""}
        />
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
      </div>
    </div>
  )
}
