# Smart Plant Monitoring System - Design Documentation

## 🎨 Color Palette

### Primary Colors
```css
Primary Green:      #84B179
Secondary Green:    #A2CB8B
Soft Green:         #C7EABB
Light Cream Green:  #E8F5BD
```

### Semantic Colors
```css
/* Text Colors */
Text Primary:       #2d4a2b
Text Secondary:     #5a7a58

/* Status Colors */
Success:            #10b981 (green-500)
Warning:            #f97316 (orange-500)
Danger:             #dc2626 (red-500)
Info:               #3b82f6 (blue-500)

/* Background Colors */
Background Main:    #E8F5BD
Background Card:    #ffffff
Background Overlay: rgba(0, 0, 0, 0.5)
```

### Gradient Definitions
```css
Primary Gradient:   linear-gradient(to bottom right, #84B179, #A2CB8B)
Hero Gradient:      linear-gradient(to bottom right, #E8F5BD, #C7EABB, #A2CB8B)
Water Gradient:     linear-gradient(to bottom right, #3b82f6, #06b6d4)
```

---

## 📝 Typography

### Font Family
```css
Primary Font: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif
```

### Font Weights
- Light: 300
- Regular: 400
- Medium: 500
- Semibold: 600
- Bold: 700

### Type Scale

#### Headings
```
H1 (Hero Title):
  - Font Size: 3rem (48px) on mobile, 3.75rem (60px) on desktop
  - Font Weight: 700 (Bold)
  - Line Height: 1.2
  - Color: #2d4a2b
  - Use: Landing page hero, main title

H2 (Page Title):
  - Font Size: 2rem (32px)
  - Font Weight: 600 (Semibold)
  - Line Height: 1.5
  - Color: #2d4a2b
  - Use: Page headers, dashboard title

H3 (Section Title):
  - Font Size: 1.125rem (18px)
  - Font Weight: 600 (Semibold)
  - Line Height: 1.5
  - Color: #2d4a2b
  - Use: Card titles, section headers

H4 (Card Header):
  - Font Size: 1rem (16px)
  - Font Weight: 500 (Medium)
  - Line Height: 1.5
  - Color: #2d4a2b
  - Use: Small card headers
```

#### Body Text
```
Body Large:
  - Font Size: 1.25rem (20px)
  - Font Weight: 400 (Regular)
  - Line Height: 1.75
  - Color: #5a7a58
  - Use: Hero subtitle, large descriptions

Body Regular:
  - Font Size: 1rem (16px)
  - Font Weight: 400 (Regular)
  - Line Height: 1.5
  - Color: #5a7a58
  - Use: Standard body text, descriptions

Body Small:
  - Font Size: 0.875rem (14px)
  - Font Weight: 400 (Regular)
  - Line Height: 1.5
  - Color: #5a7a58
  - Use: Helper text, captions

Body Tiny:
  - Font Size: 0.75rem (12px)
  - Font Weight: 400 (Regular)
  - Line Height: 1.5
  - Color: #5a7a58
  - Use: Timestamps, labels
```

---

## 📐 Spacing System

### Base Unit: 4px (0.25rem)

```
Spacing Scale:
1  = 4px   (0.25rem)
2  = 8px   (0.5rem)
3  = 12px  (0.75rem)
4  = 16px  (1rem)
5  = 20px  (1.25rem)
6  = 24px  (1.5rem)
8  = 32px  (2rem)
10 = 40px  (2.5rem)
12 = 48px  (3rem)
16 = 64px  (4rem)
20 = 80px  (5rem)
24 = 96px  (6rem)
```

### Common Patterns
```
Card Padding:         24px (6)
Section Spacing:      24px (6) on mobile, 32px (8) on desktop
Component Gap:        16px (4)
Icon to Text Gap:     8px (2) - 12px (3)
Page Padding:         16px (4) on mobile, 32px (8) on desktop
```

---

## 🎯 Border Radius

```css
Border Radius Scale:
xs:     4px   (0.25rem)   - Small elements
sm:     8px   (0.5rem)    - Badges, tags
md:     12px  (0.75rem)   - Inputs, small buttons
lg:     16px  (1rem)      - Standard cards, buttons
xl:     20px  (1.25rem)   - Large cards
2xl:    24px  (1.5rem)    - Hero cards, modal
3xl:    28px  (1.75rem)   - Special large cards
full:   9999px            - Pills, circular elements
```

### Component Usage
- **Buttons**: 16px (lg) for standard, 9999px (full) for pill buttons
- **Cards**: 24px (2xl) for main cards, 20px (xl) for nested cards
- **Inputs**: 12px (md)
- **Badges/Tags**: 9999px (full)
- **Modal**: 24px (2xl)

---

## 🎭 Shadows

```css
Shadow Scale:

sm:  0 1px 2px 0 rgba(0, 0, 0, 0.05)
    - Use: Subtle elevation, small cards

md:  0 4px 6px -1px rgba(0, 0, 0, 0.1), 
     0 2px 4px -1px rgba(0, 0, 0, 0.06)
    - Use: Standard cards, dropdowns

lg:  0 10px 15px -3px rgba(0, 0, 0, 0.1), 
     0 4px 6px -2px rgba(0, 0, 0, 0.05)
    - Use: Important cards, floating elements

xl:  0 20px 25px -5px rgba(0, 0, 0, 0.1), 
     0 10px 10px -5px rgba(0, 0, 0, 0.04)
    - Use: Modals, overlays, hero cards

2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25)
    - Use: Maximum elevation, special emphasis
```

---

## 🧩 Component Specifications

### Buttons

#### Primary Button
```
Background:         #84B179
Text Color:         #ffffff
Font Size:          16px
Font Weight:        500 (Medium)
Padding:            12px 24px (vertical, horizontal)
Border Radius:      16px
Shadow:             lg on hover
Hover State:        Background → #A2CB8B
Transition:         all 0.3s ease
```

#### Secondary Button
```
Background:         #ffffff
Text Color:         #84B179
Border:             2px solid #84B179
Font Size:          16px
Font Weight:        500 (Medium)
Padding:            12px 24px
Border Radius:      16px
Hover State:        Background → rgba(132, 177, 121, 0.1)
```

#### Pill Button (CTA)
```
Background:         #84B179
Text Color:         #ffffff
Font Size:          16px
Font Weight:        500
Padding:            16px 32px
Border Radius:      9999px (full)
Shadow:             lg
Icon Gap:           8px
Hover State:        Shadow → xl, slight scale
```

### Cards

#### Dashboard Card
```
Background:         #ffffff
Border Radius:      24px
Padding:            24px
Shadow:             xl
Hover State:        Shadow → 2xl, slight scale (1.02)
Transition:         all 0.3s ease
```

#### Stat Card (Sensor)
```
Background:         #ffffff
Border Radius:      24px
Padding:            24px
Min Height:         auto
Shadow:             xl
Icon Container:     
  - Size: 40px × 40px
  - Border Radius: 12px
  - Background: Gradient per type
```

#### Info Card
```
Background:         rgba(232, 245, 189, 0.3)
Border Radius:      16px
Padding:            16px
Border:             1px solid rgba(132, 177, 121, 0.2)
```

### Inputs

#### Text Input
```
Background:         #ffffff
Border:             2px solid #e5e7eb
Border Radius:      12px
Padding:            12px 16px
Font Size:          16px
Focus State:        Border → #84B179
Transition:         all 0.2s ease
```

#### Time Picker
```
Same as Text Input
Type:               time
```

#### Range Slider
```
Track Background:   #e5e7eb
Active Track:       #84B179
Thumb:              #84B179
Thumb Size:         16px
Height:             4px
Border Radius:      full
```

### Toggle Switch

```
Width:              56px (14 = 3.5rem)
Height:             28px (7 = 1.75rem)
Border Radius:      full
Background Off:     #cbced4
Background On:      #84B179
Thumb Size:         20px (5)
Thumb Background:   #ffffff
Transition:         0.2s ease
```

### Progress Bar (Circular)

```
Size:               128px (32rem)
Stroke Width:       8px
Background Circle:  #e5e7eb
Progress Circle:    Color per type
  - Temperature:    #f97316 (orange)
  - Humidity:       #3b82f6 (blue)
  - Soil Moisture:  #84B179 (green)
Cap:                round
Transition:         stroke-dashoffset 0.5s ease
```

### Badges

```
Padding:            4px 12px
Border Radius:      full
Font Size:          12px
Font Weight:        500

Status Colors:
- Normal:   Background: rgba(16, 185, 129, 0.1), Text: #10b981
- Warning:  Background: rgba(249, 115, 22, 0.1), Text: #f97316
- Danger:   Background: rgba(220, 38, 38, 0.1), Text: #dc2626
- Info:     Background: rgba(59, 130, 246, 0.1), Text: #3b82f6
```

---

## 📱 Responsive Breakpoints

```css
Mobile:       < 640px    (sm)
Tablet:       640px - 1023px (md to lg)
Desktop:      ≥ 1024px   (lg)
Large:        ≥ 1280px   (xl)
```

### Layout Behavior

#### Mobile (< 640px)
- Single column layout
- Bottom navigation bar (fixed)
- Hamburger menu for sidebar
- Full-width cards
- Stack all elements vertically
- Padding: 16px

#### Tablet (640px - 1023px)
- 2 column grid for cards where applicable
- Bottom navigation + hamburger menu
- Padding: 24px
- Larger touch targets (48px minimum)

#### Desktop (≥ 1024px)
- Fixed sidebar (width: 256px)
- Content area: calc(100% - 256px)
- 2-3 column grid
- Padding: 32px
- Hover states active

---

## 🎬 Animations

### Transitions
```css
Standard:      all 0.3s ease
Fast:          all 0.2s ease
Slow:          all 0.5s ease
```

### Motion Effects

#### Fade In
```
Initial:    opacity: 0
Animate:    opacity: 1
Duration:   0.6s
Easing:     ease-out
```

#### Slide Up
```
Initial:    opacity: 0, y: 20px
Animate:    opacity: 1, y: 0
Duration:   0.6s
Easing:     ease-out
```

#### Scale Hover
```
Hover:      scale: 1.02
Duration:   0.3s
Easing:     ease
```

#### Water Droplet Animation
```
Keyframes:  
  - opacity: [0, 1, 0]
  - y: [0, 100, 200]
  - scale: [0.5, 1, 0.5]
Duration:   2s
Repeat:     infinite
Delay:      stagger by 0.3s
Easing:     ease-in-out
```

#### Pulse (Status Indicator)
```
Animation:  pulse
Duration:   2s
Repeat:     infinite
Effect:     opacity change (1 → 0.5 → 1)
```

---

## 🎨 Component Color Mapping

### Sensor Cards
```
Temperature:
  Icon Background:  linear-gradient(to-br, #fb923c, #ef4444)
  Progress Color:   #f97316
  
Humidity:
  Icon Background:  linear-gradient(to-br, #60a5fa, #06b6d4)
  Progress Color:   #3b82f6
  
Soil Moisture:
  Icon Background:  linear-gradient(to-br, #84B179, #A2CB8B)
  Progress Color:   #84B179
```

### Chart Colors
```
Temperature Line:   #f97316
Humidity Line:      #3b82f6
Soil Moisture Line: #84B179
Bar Chart:          #84B179
Grid Lines:         #E8F5BD
```

---

## 🔤 Icon System

### Icon Library
**Source**: Lucide React (https://lucide.dev)

### Common Icons & Usage
```
Droplets:       Water, moisture, watering
Thermometer:    Temperature
Gauge:          Monitoring, metrics
Sprout:         Plant, soil
Clock:          Schedule, time
Calendar:       Date, scheduler
Settings:       Configuration
Home:           Dashboard
BarChart3:      Analytics, history
Power:          On/Off control
Plus:           Add new
Trash2:         Delete
Filter:         Filter data
Bell:           Notifications
Wifi:           Connection status
Sun/Moon:       Theme toggle
User:           Profile
Save:           Save settings
Check:          Success, completed
AlertCircle:    Warning, info
```

### Icon Sizes
```
xs:  16px (w-4 h-4)    - Inline with text
sm:  20px (w-5 h-5)    - Small buttons, badges
md:  24px (w-6 h-6)    - Standard buttons, menu
lg:  32px (w-8 h-8)    - Large buttons, headers
xl:  40px (w-10 h-10)  - Feature cards
2xl: 48px (w-12 h-12)  - Hero sections
```

---

## 📊 Chart Specifications

### Area Chart
```
Type:               Area with gradient
Line Width:         2px
Grid:               Dashed (3,3)
Grid Color:         #E8F5BD
Axis Color:         #5a7a58
Tooltip:            Default recharts
Height:             250px
Responsive:         100% width
```

### Bar Chart
```
Type:               Bar
Bar Radius:         [8, 8, 0, 0] (top rounded)
Bar Color:          #84B179
Grid:               Dashed (3,3)
Grid Color:         #E8F5BD
Axis Color:         #5a7a58
Height:             300px
```

### Line Chart
```
Type:               Line (multiple series)
Line Width:         2px
Point:              None (smooth line)
Grid:               Dashed (3,3)
Legend:             Bottom
Colors:             Temperature: #f97316
                    Humidity: #3b82f6
                    Soil: #84B179
```

---

## 🎯 Accessibility

### Contrast Ratios
```
Primary Text (#2d4a2b) on Light BG:     ≥ 7:1 (AAA)
Secondary Text (#5a7a58) on Light BG:   ≥ 4.5:1 (AA)
White on Primary (#84B179):             ≥ 4.5:1 (AA)
```

### Touch Targets
```
Minimum:            44px × 44px
Recommended:        48px × 48px
Button Height:      Minimum 44px
```

### Focus States
```
Outline:            2px solid #84B179
Outline Offset:     2px
Border Radius:      inherit
```

---

## 📄 Page Layouts

### Landing Page
```
Structure:
1. Fixed Navbar (h: 64px)
2. Hero Section (padding: 128px top, 80px bottom)
   - Max Width: 1280px
   - Grid: 2 columns (desktop), 1 column (mobile)
3. Stats Section (padding: 80px bottom)
   - Max Width: 1280px
```

### Dashboard Layout
```
Structure:
1. Sidebar (width: 256px, fixed, desktop only)
2. Main Content Area
   - Padding: 32px (desktop), 16px (mobile)
   - Bottom Padding: 96px (mobile for bottom nav)
3. Header Section
4. Sensor Cards Grid (3 columns desktop, 1 mobile)
5. Charts Grid (2 columns desktop, 1 mobile)
```

### Modal/Dialog
```
Backdrop:           rgba(0, 0, 0, 0.5) with blur
Container:
  - Max Width: 448px (lg)
  - Background: #ffffff
  - Border Radius: 24px
  - Padding: 32px
  - Shadow: 2xl
  - Position: Center screen
```

---

## 🎨 Glassmorphism Effects

```css
Background:         rgba(255, 255, 255, 0.8) to 0.9
Backdrop Filter:    blur(12px)
Border:             1px solid rgba(255, 255, 255, 0.3)
Shadow:             lg to xl
Use Cases:          Navbar, floating cards, modals
```

---

## 📝 Notes for Figma Recreation

1. **Auto Layout**: Use auto layout for all components with consistent spacing
2. **Component Variants**: Create variants for button states (default, hover, active, disabled)
3. **Color Styles**: Define all colors as local styles
4. **Text Styles**: Create text styles for all typography scales
5. **Effects**: Save shadows and blurs as reusable effects
6. **Grid**: Use 8px grid system
7. **Constraints**: Set proper constraints for responsive behavior
8. **Prototyping**: Add smart animate for smooth transitions

---

## 📦 Asset Export Settings

```
Icons:          SVG, 24×24px
Images:         PNG, @2x for retina
Spacing:        Use 4px base unit
Naming:         component-name/variant-state
```

---

**Created for**: Smart Plant Monitoring & Automatic Watering System  
**Version**: 1.0  
**Last Updated**: May 12, 2026
