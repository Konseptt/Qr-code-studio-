import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface ContactInputProps {
  firstName: string
  lastName: string
  email: string
  phone: string
  organization: string
  onFirstNameChange: (value: string) => void
  onLastNameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onOrganizationChange: (value: string) => void
}

export function ContactInput({
  firstName,
  lastName,
  email,
  phone,
  organization,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onPhoneChange,
  onOrganizationChange
}: ContactInputProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contact-first-name">First Name</Label>
          <Input
            id="contact-first-name"
            placeholder="John"
            value={firstName}
            onChange={(e) => onFirstNameChange(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-last-name">Last Name</Label>
          <Input
            id="contact-last-name"
            placeholder="Doe"
            value={lastName}
            onChange={(e) => onLastNameChange(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input
          id="contact-email"
          type="email"
          placeholder="john.doe@example.com"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-phone">Phone</Label>
        <Input
          id="contact-phone"
          type="tel"
          placeholder="+1 (555) 123-4567"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-organization">Organization (Optional)</Label>
        <Input
          id="contact-organization"
          placeholder="Acme Inc."
          value={organization}
          onChange={(e) => onOrganizationChange(e.target.value)}
        />
      </div>
    </div>
  )
}
