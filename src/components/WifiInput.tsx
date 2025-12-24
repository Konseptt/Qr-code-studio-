import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface WifiInputProps {
  ssid: string
  password: string
  encryption: string
  onSsidChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onEncryptionChange: (value: string) => void
}

export function WifiInput({
  ssid,
  password,
  encryption,
  onSsidChange,
  onPasswordChange,
  onEncryptionChange
}: WifiInputProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="wifi-ssid">Network Name (SSID)</Label>
        <Input
          id="wifi-ssid"
          placeholder="My WiFi Network"
          value={ssid}
          onChange={(e) => onSsidChange(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="wifi-encryption">Security Type</Label>
        <Select value={encryption} onValueChange={onEncryptionChange}>
          <SelectTrigger id="wifi-encryption">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WPA">WPA/WPA2</SelectItem>
            <SelectItem value="WEP">WEP</SelectItem>
            <SelectItem value="nopass">No Password</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {encryption !== "nopass" && (
        <div className="space-y-2">
          <Label htmlFor="wifi-password">Password</Label>
          <Input
            id="wifi-password"
            type="password"
            placeholder="Network password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
          />
        </div>
      )}
    </div>
  )
}
