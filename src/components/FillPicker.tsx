import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"

export interface FillConfig {
  type: "solid"
  solid: string
}

interface FillPickerProps {
  label: string
  value: FillConfig
  onChange: (value: FillConfig) => void
}

export function FillPicker({ label, value, onChange }: FillPickerProps) {
  const [localValue, setLocalValue] = useState<FillConfig>(value)

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleChange = (newValue: FillConfig) => {
    setLocalValue(newValue)
    onChange(newValue)
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <button
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-md border border-input bg-card hover:bg-secondary transition-colors"
            type="button"
          >
            <div
              className="w-10 h-10 rounded border-2 border-border flex-shrink-0"
              style={{ backgroundColor: localValue.solid }}
            />
            <span className="text-sm font-medium">{localValue.solid}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Color</Label>
              <input
                type="color"
                value={localValue.solid || "#000000"}
                onChange={(e) => handleChange({ type: "solid", solid: e.target.value })}
                className="w-full h-12 rounded cursor-pointer border border-input"
              />
            </div>
            <div className="space-y-2">
              <Label>Hex Value</Label>
              <Input
                type="text"
                value={localValue.solid || "#000000"}
                onChange={(e) => handleChange({ type: "solid", solid: e.target.value })}
                placeholder="#000000"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
