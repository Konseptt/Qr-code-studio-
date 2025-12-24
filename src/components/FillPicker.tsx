import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { useState, useEffect } from "react"
import { Circle, SquaresFour, Gradient } from "@phosphor-icons/react"

export type FillType = "solid" | "gradient" | "pattern"

export interface FillConfig {
  type: FillType
  solid?: string
  gradient?: {
    type: "linear" | "radial"
    colors: string[]
    angle?: number
  }
  pattern?: {
    type: "dots" | "grid" | "stripes" | "zigzag" | "waves"
    color: string
    backgroundColor: string
    scale: number
  }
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

  const getPreviewStyle = (): React.CSSProperties => {
    if (localValue.type === "solid" && localValue.solid) {
      return { backgroundColor: localValue.solid }
    }
    if (localValue.type === "gradient" && localValue.gradient) {
      const { type, colors, angle = 90 } = localValue.gradient
      const colorStops = colors.join(", ")
      if (type === "linear") {
        return { background: `linear-gradient(${angle}deg, ${colorStops})` }
      } else {
        return { background: `radial-gradient(circle, ${colorStops})` }
      }
    }
    if (localValue.type === "pattern" && localValue.pattern) {
      return getPatternStyle(localValue.pattern)
    }
    return { backgroundColor: "#000000" }
  }

  const getPatternStyle = (pattern: NonNullable<FillConfig["pattern"]>): React.CSSProperties => {
    const { type, color, backgroundColor, scale } = pattern
    const size = 20 * scale

    switch (type) {
      case "dots":
        return {
          backgroundColor,
          backgroundImage: `radial-gradient(circle, ${color} ${size * 0.15}px, transparent ${size * 0.15}px)`,
          backgroundSize: `${size}px ${size}px`
        }
      case "grid":
        return {
          backgroundColor,
          backgroundImage: `
            linear-gradient(${color} ${size * 0.05}px, transparent ${size * 0.05}px),
            linear-gradient(90deg, ${color} ${size * 0.05}px, transparent ${size * 0.05}px)
          `,
          backgroundSize: `${size}px ${size}px`
        }
      case "stripes":
        return {
          backgroundColor,
          backgroundImage: `repeating-linear-gradient(45deg, ${color}, ${color} ${size * 0.3}px, transparent ${size * 0.3}px, transparent ${size * 0.6}px)`
        }
      case "zigzag":
        return {
          backgroundColor,
          backgroundImage: `linear-gradient(135deg, ${color} 25%, transparent 25%), linear-gradient(225deg, ${color} 25%, transparent 25%), linear-gradient(45deg, ${color} 25%, transparent 25%), linear-gradient(315deg, ${color} 25%, ${backgroundColor} 25%)`,
          backgroundSize: `${size}px ${size}px`,
          backgroundPosition: `0 0, 0 0, ${size / 2}px ${size / 2}px, ${size / 2}px ${size / 2}px`
        }
      case "waves":
        return {
          backgroundColor,
          backgroundImage: `repeating-radial-gradient(circle at 0 0, transparent 0, ${backgroundColor} ${size * 0.5}px, transparent ${size}px), repeating-linear-gradient(${color}55, ${color})`,
        }
      default:
        return { backgroundColor }
    }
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
              style={getPreviewStyle()}
            />
            <span className="text-sm font-medium capitalize">{localValue.type}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <Tabs 
            value={localValue.type} 
            onValueChange={(v) => handleChange({ ...localValue, type: v as FillType })}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="solid" className="gap-1.5">
                <Circle size={14} weight="fill" />
                <span className="text-xs">Solid</span>
              </TabsTrigger>
              <TabsTrigger value="gradient" className="gap-1.5">
                <Gradient size={14} weight="fill" />
                <span className="text-xs">Gradient</span>
              </TabsTrigger>
              <TabsTrigger value="pattern" className="gap-1.5">
                <SquaresFour size={14} weight="fill" />
                <span className="text-xs">Pattern</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="solid" className="space-y-4">
              <div className="space-y-2">
                <Label>Color</Label>
                <input
                  type="color"
                  value={localValue.solid || "#000000"}
                  onChange={(e) => handleChange({ ...localValue, solid: e.target.value })}
                  className="w-full h-12 rounded cursor-pointer border border-input"
                />
              </div>
              <div className="space-y-2">
                <Label>Hex Value</Label>
                <Input
                  type="text"
                  value={localValue.solid || "#000000"}
                  onChange={(e) => handleChange({ ...localValue, solid: e.target.value })}
                  placeholder="#000000"
                />
              </div>
            </TabsContent>

            <TabsContent value="gradient" className="space-y-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={localValue.gradient?.type || "linear"}
                  onValueChange={(v) => handleChange({
                    ...localValue,
                    gradient: {
                      type: v as "linear" | "radial",
                      colors: localValue.gradient?.colors || ["#000000", "#ffffff"],
                      angle: localValue.gradient?.angle || 90
                    }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="linear">Linear</SelectItem>
                    <SelectItem value="radial">Radial</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Start Color</Label>
                <input
                  type="color"
                  value={localValue.gradient?.colors?.[0] || "#000000"}
                  onChange={(e) => handleChange({
                    ...localValue,
                    gradient: {
                      type: localValue.gradient?.type || "linear",
                      colors: [e.target.value, localValue.gradient?.colors?.[1] || "#ffffff"],
                      angle: localValue.gradient?.angle || 90
                    }
                  })}
                  className="w-full h-10 rounded cursor-pointer border border-input"
                />
              </div>

              <div className="space-y-2">
                <Label>End Color</Label>
                <input
                  type="color"
                  value={localValue.gradient?.colors?.[1] || "#ffffff"}
                  onChange={(e) => handleChange({
                    ...localValue,
                    gradient: {
                      type: localValue.gradient?.type || "linear",
                      colors: [localValue.gradient?.colors?.[0] || "#000000", e.target.value],
                      angle: localValue.gradient?.angle || 90
                    }
                  })}
                  className="w-full h-10 rounded cursor-pointer border border-input"
                />
              </div>

              {localValue.gradient?.type === "linear" && (
                <div className="space-y-2">
                  <Label>Angle: {localValue.gradient?.angle || 90}°</Label>
                  <Slider
                    value={[localValue.gradient?.angle || 90]}
                    onValueChange={([angle]) => handleChange({
                      ...localValue,
                      gradient: {
                        type: "linear",
                        colors: localValue.gradient?.colors || ["#000000", "#ffffff"],
                        angle
                      }
                    })}
                    min={0}
                    max={360}
                    step={15}
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="pattern" className="space-y-4">
              <div className="space-y-2">
                <Label>Pattern Type</Label>
                <Select
                  value={localValue.pattern?.type || "dots"}
                  onValueChange={(v) => handleChange({
                    ...localValue,
                    pattern: {
                      type: v as "dots" | "grid" | "stripes" | "zigzag" | "waves",
                      color: localValue.pattern?.color || "#000000",
                      backgroundColor: localValue.pattern?.backgroundColor || "#ffffff",
                      scale: localValue.pattern?.scale || 1
                    }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dots">Dots</SelectItem>
                    <SelectItem value="grid">Grid</SelectItem>
                    <SelectItem value="stripes">Stripes</SelectItem>
                    <SelectItem value="zigzag">Zigzag</SelectItem>
                    <SelectItem value="waves">Waves</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Pattern Color</Label>
                <input
                  type="color"
                  value={localValue.pattern?.color || "#000000"}
                  onChange={(e) => handleChange({
                    ...localValue,
                    pattern: {
                      type: localValue.pattern?.type || "dots",
                      color: e.target.value,
                      backgroundColor: localValue.pattern?.backgroundColor || "#ffffff",
                      scale: localValue.pattern?.scale || 1
                    }
                  })}
                  className="w-full h-10 rounded cursor-pointer border border-input"
                />
              </div>

              <div className="space-y-2">
                <Label>Background Color</Label>
                <input
                  type="color"
                  value={localValue.pattern?.backgroundColor || "#ffffff"}
                  onChange={(e) => handleChange({
                    ...localValue,
                    pattern: {
                      type: localValue.pattern?.type || "dots",
                      color: localValue.pattern?.color || "#000000",
                      backgroundColor: e.target.value,
                      scale: localValue.pattern?.scale || 1
                    }
                  })}
                  className="w-full h-10 rounded cursor-pointer border border-input"
                />
              </div>

              <div className="space-y-2">
                <Label>Scale: {localValue.pattern?.scale || 1}x</Label>
                <Slider
                  value={[localValue.pattern?.scale || 1]}
                  onValueChange={([scale]) => handleChange({
                    ...localValue,
                    pattern: {
                      type: localValue.pattern?.type || "dots",
                      color: localValue.pattern?.color || "#000000",
                      backgroundColor: localValue.pattern?.backgroundColor || "#ffffff",
                      scale
                    }
                  })}
                  min={0.5}
                  max={3}
                  step={0.1}
                />
              </div>
            </TabsContent>
          </Tabs>
        </PopoverContent>
      </Popover>
    </div>
  )
}
