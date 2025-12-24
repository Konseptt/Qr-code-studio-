import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface TextInputProps {
  value: string
  onChange: (value: string) => void
}

export function TextInput({ value, onChange }: TextInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="text-input">Your Text</Label>
      <Textarea
        id="text-input"
        placeholder="Enter any text you want to encode..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        className="resize-none"
      />
      <p className="text-sm text-muted-foreground">
        {value.length} characters
      </p>
    </div>
  )
}
