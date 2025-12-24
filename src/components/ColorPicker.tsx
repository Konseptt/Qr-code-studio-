import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { motion } from "framer-motion"

interface ColorPickerProps {
  label: string
  value: string
  onChange: (value: string)=> void
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const [localValue, setLocalValue] = useState(value)

  const handleChange = (newValue: string) => {
    setLocalValue(newValue)
    onChange(newValue)
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <motion.button
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-md border border-input bg-card hover:bg-secondary transition-colors"
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className="w-10 h-10 rounded border-2 border-border flex-shrink-0"
              style={{ backgroundColor: localValue }}
              whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.3 } }}
            />
            <span className="text-sm font-medium uppercase">{localValue}</span>
          </motion.button>
        </PopoverTrigger>
        <PopoverContent className="w-64" align="start">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`color-input-${label}`}>Hex Color</Label>
              <Input
                id={`color-input-${label}`}
                type="text"
                value={localValue}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="#000000"
              />
            </div>
            <div className="space-y-2">
              <Label>Color Picker</Label>
              <input
                type="color"
                value={localValue}
                onChange={(e) => handleChange(e.target.value)}
                className="w-full h-12 rounded cursor-pointer border border-input"
              />
            </div>
            <div className="grid grid-cols-6 gap-2">
              {[
                "#000000", "#FFFFFF", "#FF0000", "#00FF00", "#0000FF", "#FFFF00",
                "#FF00FF", "#00FFFF", "#FFA500", "#800080", "#008080", "#808080"
              ].map((color) => (
                <motion.button
                  key={color}
                  type="button"
                  className="w-8 h-8 rounded border-2 border-border"
                  style={{ backgroundColor: color }}
                  onClick={() => handleChange(color)}
                  whileHover={{ scale: 1.2, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400 }}
                />
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
