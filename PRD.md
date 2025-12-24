# Planning Guide

A modern QR code generator that transforms user data into scannable QR codes with extensive customization options including colors, logos, and multiple export formats.

**Experience Qualities**:
1. **Empowering** - Users feel in control with extensive customization options that let them create QR codes that match their brand and style perfectly.
2. **Intuitive** - The interface guides users through data input and customization with clear visual feedback and immediate previews of their changes.
3. **Professional** - The output quality and customization depth meet business needs, producing QR codes suitable for marketing materials, business cards, and digital assets.

**Complexity Level**: Light Application (multiple features with basic state)
This is a single-view application with multiple feature areas (data input, customization, preview, export) that maintains state for user inputs and generated QR codes but doesn't require complex navigation or advanced data structures.

## Essential Features

### Data Type Selection & Input
- **Functionality**: Users select from URL, Plain Text, Wi-Fi credentials, or Contact Info (vCard) and input corresponding data
- **Purpose**: Enables QR codes for diverse use cases from website links to network sharing
- **Trigger**: User clicks data type tab or selector
- **Progression**: Select data type → Input fields appear → Fill in required fields → Data validates → QR code updates
- **Success criteria**: QR code accurately encodes the input data and can be scanned to retrieve the exact information

### Color Customization
- **Functionality**: Users pick custom foreground (QR pattern) and background fills including solid colors, gradients (linear/radial), and patterns (dots, grid, stripes, zigzag, waves)
- **Purpose**: Allows brand alignment and visual distinction while maintaining scannability with advanced styling options
- **Trigger**: User clicks fill picker inputs
- **Progression**: Click fill picker → Select fill type (solid/gradient/pattern) → Configure fill properties → Preview updates in real-time → Verify contrast is sufficient
- **Success criteria**: Selected fills apply to QR code preview, maintain sufficient contrast for scanning, and persist through regeneration

### Logo Upload & Integration
- **Functionality**: Users upload an image file to place in the QR code center
- **Purpose**: Adds branding and visual appeal while maintaining QR code functionality
- **Trigger**: User clicks upload button or drag-and-drop area
- **Progression**: Click upload → Select image file → Image processes and displays → Logo centers in QR code → Adjust size if needed
- **Success criteria**: Logo appears centered in QR code, doesn't compromise scannability, and downloads with the final QR code

### Real-time Preview
- **Functionality**: Live preview of QR code updates as users modify any input or customization
- **Purpose**: Immediate visual feedback prevents errors and enables iterative design
- **Trigger**: Any change to data, colors, or logo
- **Progression**: User makes change → QR code regenerates instantly → Preview displays new result
- **Success criteria**: Preview updates within 100ms of changes, accurately reflects all customizations, and is scannable from screen

### Multi-format Download
- **Functionality**: Export QR code as PNG, SVG, or JPEG with customizable resolution
- **Purpose**: Supports various use cases from web graphics to print materials
- **Trigger**: User clicks download button and selects format
- **Progression**: Click download → Select format (PNG/SVG/JPEG) → Choose resolution if applicable → File generates → Browser downloads file
- **Success criteria**: Downloaded file contains the exact QR code from preview, is scannable, and meets format specifications

## Edge Case Handling

- **Empty Input Fields**: Display helpful placeholder text and disable QR generation until minimum required data is entered
- **Invalid Data Format**: Validate URLs, email addresses, and phone numbers in real-time with inline error messages
- **Low Contrast Colors/Fills**: Warn users when foreground/background fill combinations may affect scannability and suggest adjustments
- **Gradient/Pattern Scannability**: Automatically warn when using complex fills that may reduce scan reliability
- **Oversized Logos**: Automatically resize uploaded logos to safe dimensions that preserve QR code functionality
- **Unsupported Image Formats**: Accept only common formats (PNG, JPG, SVG) and show clear error for others
- **Very Long Text**: Truncate or warn when text length would create too complex/large QR code
- **Network Issues During Logo Upload**: Show loading state and error recovery option if upload fails

## Design Direction

The design should evoke feelings of creativity, precision, and modernity. Users should feel like they're using a professional tool that's both powerful and approachable. The interface should feel clean and spacious, with vibrant teal accents that energize the experience against a sophisticated dark gray foundation. Interactions should feel smooth and responsive, with satisfying visual feedback that confirms every action.

## Color Selection

A vibrant and modern color scheme that balances energy with professionalism, using rich teal as the primary accent against a sophisticated dark palette.

- **Primary Color**: Vibrant Teal (oklch(0.7 0.15 195)) - Represents innovation and digital precision, used for primary actions and active states
- **Secondary Colors**: 
  - Deep Charcoal (oklch(0.25 0.01 260)) - Main background providing sophisticated depth
  - Medium Gray (oklch(0.35 0.01 260)) - Cards and elevated surfaces
  - Light Gray (oklch(0.85 0.01 260)) - Borders and dividers
- **Accent Color**: Electric Teal (oklch(0.75 0.18 195)) - Bright highlight for CTAs and important interactive elements
- **Foreground/Background Pairings**:
  - Primary Teal (oklch(0.7 0.15 195)): White text (oklch(0.98 0 0)) - Ratio 7.2:1 ✓
  - Deep Charcoal (oklch(0.25 0.01 260)): Light text (oklch(0.95 0.01 260)) - Ratio 12.8:1 ✓
  - Medium Gray (oklch(0.35 0.01 260)): Light text (oklch(0.95 0.01 260)) - Ratio 9.5:1 ✓
  - Accent Teal (oklch(0.75 0.18 195)): Dark text (oklch(0.2 0.01 260)) - Ratio 8.9:1 ✓

## Font Selection

Typefaces should communicate technical precision while maintaining approachability and excellent readability across all UI elements.

- **Primary**: Space Grotesk (Headings & Labels) - Modern geometric sans-serif that balances technical precision with warmth
- **Secondary**: Inter (Body & Inputs) - Clean, highly legible for UI text and form inputs

- **Typographic Hierarchy**:
  - H1 (App Title): Space Grotesk Bold/32px/tight letter spacing (-0.02em)
  - H2 (Section Headers): Space Grotesk SemiBold/24px/tight letter spacing (-0.01em)
  - H3 (Card Titles): Space Grotesk Medium/18px/normal letter spacing
  - Body (Instructions): Inter Regular/15px/relaxed line height (1.6)
  - Labels: Inter Medium/14px/normal line height (1.4)
  - Input Text: Inter Regular/14px/normal line height (1.4)
  - Button Text: Inter SemiBold/14px/slight letter spacing (0.01em)

## Animations

Animations should provide clear functional feedback while adding moments of delight during QR code generation and customization. Use smooth, physics-based transitions (250-300ms with ease-out curves) for state changes like tab switching and panel expansion. The QR code preview should update instantly without animation to maintain responsiveness, but the initial generation can include a subtle scale-in effect (150ms) to celebrate creation. Color picker interactions and button hovers should respond with quick 100ms transitions. Logo upload should show a smooth fade-in once processed. Download actions can include a satisfying scale+fade animation to confirm success.

## Component Selection

- **Components**:
  - **Tabs**: For data type selection (URL, Text, Wi-Fi, Contact) and fill type selection (Solid, Gradient, Pattern) with clear visual distinction between active and inactive states
  - **Card**: To contain input sections, customization controls, and preview area with subtle elevation
  - **Input**: Standard text inputs for URLs, text, and contact information with clear focus states
  - **Label**: Paired with all inputs for accessibility and clarity
  - **Button**: Primary buttons for generation and download, secondary for reset/clear actions
  - **Popover**: For fill picker interface attached to fill input triggers
  - **Dialog**: For format selection and resolution options before download
  - **Select**: For gradient type and pattern type selection
  - **Slider**: For gradient angle, pattern scale adjustments
  - **Separator**: To divide major sections visually (input vs. preview vs. customization)
  - **Badge**: To display active data type and format selections
  - **Alert**: For validation errors and scannability warnings
  
- **Customizations**:
  - **Fill Picker Component**: Custom component combining a fill preview swatch with tabs for solid/gradient/pattern options
  - **Logo Upload Zone**: Custom drag-and-drop area with preview thumbnail and remove option
  - **QR Preview Canvas**: Custom canvas-based component for real-time QR code rendering with gradient/pattern support and responsive sizing
  
- **States**:
  - Buttons: Default (teal bg), Hover (lighter teal), Active (pressed scale 0.98), Disabled (muted gray)
  - Inputs: Default (gray border), Focus (teal border with ring), Error (red border), Filled (darker background)
  - Tabs: Inactive (gray), Hover (light teal bg), Active (teal bg with white text)
  - Cards: Default (subtle shadow), Hover on interactive cards (increased shadow)
  
- **Icon Selection**:
  - QrCode: Main app icon and generation button
  - Link: URL data type
  - TextAa: Plain text data type
  - WifiHigh: Wi-Fi credentials data type
  - IdentificationCard: Contact info data type
  - Palette: Color customization
  - Image: Logo upload
  - DownloadSimple: Download action
  - ArrowClockwise: Regenerate/reset
  - Warning: Validation alerts
  - Check: Success confirmation
  
- **Spacing**:
  - Page padding: p-6 (24px) on mobile, p-8 (32px) on desktop
  - Section gaps: gap-8 (32px) between major sections
  - Card padding: p-6 (24px)
  - Form field spacing: gap-4 (16px) between fields
  - Button padding: px-6 py-2.5 (24px horizontal, 10px vertical)
  - Icon-text gap: gap-2 (8px)
  
- **Mobile**:
  - Stack layout vertically instead of side-by-side on <768px
  - Preview section moves below input/customization sections
  - Full-width buttons and inputs
  - Collapsible customization sections with accordion behavior
  - Touch-friendly tap targets (minimum 44x44px)
  - Color pickers optimized for touch with larger swatches
  - Single-column tabs that scroll horizontally if needed
