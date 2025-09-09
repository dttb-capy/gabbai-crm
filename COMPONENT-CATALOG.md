# Gabbai CRM - Component Catalog
*UI Component Library Documentation*

## Component Overview

**UI Library**: shadcn/ui (Radix UI + Tailwind CSS)  
**Styling**: Tailwind CSS with custom theme  
**Icons**: Lucide React  
**Forms**: React Hook Form + Zod validation  

## Component Structure

```
/components
├── ui/                 # shadcn/ui base components
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   ├── form.tsx
│   ├── input.tsx
│   ├── label.tsx
│   ├── select.tsx
│   ├── table.tsx
│   ├── textarea.tsx
│   └── toast.tsx
├── layout/            # Layout components
│   ├── navigation.tsx
│   └── dashboard-header.tsx
├── families/          # Family-specific components
│   ├── family-form.tsx
│   └── family-list.tsx
├── members/           # Member-specific components
│   ├── member-form.tsx
│   └── member-list.tsx
└── shared/           # Shared components
    ├── search-bar.tsx
    └── csv-import.tsx
```

---

## 🎨 Base UI Components

### Button
**Location**: `/components/ui/button.tsx`  
**Source**: shadcn/ui

**Variants**:
- `default` - Primary action button (blue)
- `destructive` - Dangerous actions (red)
- `outline` - Secondary actions
- `secondary` - Alternative style
- `ghost` - Minimal style
- `link` - Text link style

**Sizes**:
- `sm` - Small button
- `default` - Normal size
- `lg` - Large button
- `icon` - Icon only button

**Usage**:
```tsx
import { Button } from "@/components/ui/button"

// Primary button
<Button onClick={handleSubmit}>Save Family</Button>

// Destructive action
<Button variant="destructive" onClick={handleDelete}>
  Delete Member
</Button>

// Icon button
<Button variant="ghost" size="icon">
  <Search className="h-4 w-4" />
</Button>
```

---

### Card
**Location**: `/components/ui/card.tsx`  
**Purpose**: Container for grouped content

**Sub-components**:
- `Card` - Main container
- `CardHeader` - Header section
- `CardTitle` - Title text
- `CardDescription` - Subtitle text
- `CardContent` - Main content area
- `CardFooter` - Footer actions

**Usage**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Cohen Family</CardTitle>
    <CardDescription>4 members</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Family details */}
  </CardContent>
  <CardFooter>
    <Button>Edit Family</Button>
  </CardFooter>
</Card>
```

---

### Form Components
**Location**: `/components/ui/form.tsx`  
**Purpose**: Form building with validation

**Components**:
- `Form` - Form provider wrapper
- `FormField` - Individual field wrapper
- `FormItem` - Field container
- `FormLabel` - Field label
- `FormControl` - Input wrapper
- `FormDescription` - Help text
- `FormMessage` - Error message

**Usage with React Hook Form**:
```tsx
const form = useForm<z.infer<typeof formSchema>>({
  resolver: zodResolver(formSchema),
  defaultValues: { familyName: "" }
})

<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="familyName"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Family Name</FormLabel>
          <FormControl>
            <Input placeholder="Enter family name" {...field} />
          </FormControl>
          <FormDescription>
            Will auto-append "Family" if not included
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  </form>
</Form>
```

---

### Input
**Location**: `/components/ui/input.tsx`  
**Purpose**: Text input fields

**Props**:
- `type` - Input type (text, email, tel, date, etc.)
- `placeholder` - Placeholder text
- `disabled` - Disable input
- `className` - Additional styles

**Hebrew Input Support**:
```tsx
<Input 
  dir="rtl"
  placeholder="שם עברי"
  className="text-right"
  {...field}
/>
```

---

### Select
**Location**: `/components/ui/select.tsx`  
**Purpose**: Dropdown selection

**Components**:
- `Select` - Main container
- `SelectTrigger` - Clickable trigger
- `SelectContent` - Dropdown content
- `SelectItem` - Individual option
- `SelectValue` - Selected value display

**Usage**:
```tsx
<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="Select status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="active">Active</SelectItem>
    <SelectItem value="inactive">Inactive</SelectItem>
    <SelectItem value="pending">Pending</SelectItem>
  </SelectContent>
</Select>
```

---

### Table
**Location**: `/components/ui/table.tsx`  
**Purpose**: Data display in rows and columns

**Components**:
- `Table` - Main container
- `TableHeader` - Header row container
- `TableBody` - Body rows container
- `TableFooter` - Footer container
- `TableRow` - Individual row
- `TableHead` - Header cell
- `TableCell` - Body cell
- `TableCaption` - Table description

**Usage**:
```tsx
<Table>
  <TableCaption>List of all families</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Family Name</TableHead>
      <TableHead>City</TableHead>
      <TableHead>Members</TableHead>
      <TableHead>Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {families.map((family) => (
      <TableRow key={family.id}>
        <TableCell>{family.familyName}</TableCell>
        <TableCell>{family.city}</TableCell>
        <TableCell>{family.memberCount}</TableCell>
        <TableCell>
          <Button size="sm">View</Button>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

---

### Dialog
**Location**: `/components/ui/dialog.tsx`  
**Purpose**: Modal dialogs for confirmations and forms

**Components**:
- `Dialog` - Main container
- `DialogTrigger` - Open trigger
- `DialogContent` - Modal content
- `DialogHeader` - Header section
- `DialogTitle` - Title text
- `DialogDescription` - Description text
- `DialogFooter` - Footer actions

**Usage**:
```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button variant="destructive">Delete</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm Deletion</DialogTitle>
      <DialogDescription>
        This will permanently delete the family and all members.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline" onClick={() => setOpen(false)}>
        Cancel
      </Button>
      <Button variant="destructive" onClick={handleDelete}>
        Delete
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## 📦 Feature Components

### Navigation
**Location**: `/components/navigation.tsx`  
**Purpose**: Main app navigation with search

**Features**:
- Logo and app name
- Navigation links
- Global search bar
- Responsive menu

**Props**:
```tsx
interface NavigationProps {
  currentPath?: string;
}
```

**Usage**:
```tsx
<Navigation currentPath={pathname} />
```

---

### FamilyForm
**Location**: `/components/families/family-form.tsx`  
**Purpose**: Create/edit family information

**Features**:
- Auto-append "Family" to name
- Address fields
- Contact information
- Join date picker
- Validation

**Props**:
```tsx
interface FamilyFormProps {
  initialData?: Family;
  onSubmit: (data: FamilyFormData) => Promise<void>;
  isLoading?: boolean;
}
```

---

### MemberForm
**Location**: `/components/members/member-form.tsx`  
**Purpose**: Create/edit member information

**Features**:
- English and Hebrew names
- RTL support for Hebrew
- Birth date picker
- Cohort status selection
- Contact fields

**Props**:
```tsx
interface MemberFormProps {
  familyId: number;
  initialData?: Member;
  onSubmit: (data: MemberFormData) => Promise<void>;
  isLoading?: boolean;
}
```

---

### SearchBar
**Location**: `/components/shared/search-bar.tsx`  
**Purpose**: Global search functionality

**Features**:
- Real-time search
- Keyboard shortcuts (Cmd+K)
- Search results dropdown
- Category filtering

**Usage**:
```tsx
<SearchBar 
  placeholder="Search families and members..."
  onResults={handleSearchResults}
/>
```

---

### CSVImport
**Location**: `/components/shared/csv-import.tsx`  
**Purpose**: Bulk import from CSV files

**Features**:
- Drag and drop upload
- CSV parsing with PapaParse
- Preview before import
- Error handling
- Progress indication

**Props**:
```tsx
interface CSVImportProps {
  onImport: (data: any[]) => Promise<void>;
  columns: string[];
  sampleData?: any[];
}
```

---

## 🎨 Design System

### Color Palette

**Primary Colors**:
```css
--primary: 222.2 47.4% 11.2%;     /* Navy blue */
--primary-foreground: 210 40% 98%; /* White text */

--secondary: 210 40% 96.1%;        /* Light gray */
--secondary-foreground: 222.2 47.4% 11.2%;

--accent: 210 40% 96.1%;           /* Accent gray */
--accent-foreground: 222.2 47.4% 11.2%;
```

**Semantic Colors**:
```css
--destructive: 0 84.2% 60.2%;      /* Red */
--destructive-foreground: 210 40% 98%;

--muted: 210 40% 96.1%;            /* Muted gray */
--muted-foreground: 215.4 16.3% 46.9%;
```

### Typography

**Font Stack**:
```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", 
             "Roboto", "Oxygen", "Ubuntu", "Cantarell", 
             "Fira Sans", "Droid Sans", "Helvetica Neue", 
             sans-serif;
```

**Hebrew Font Support**:
```css
.hebrew {
  font-family: "David Libre", "Noto Sans Hebrew", 
               "Arial Hebrew", sans-serif;
  direction: rtl;
}
```

**Font Sizes**:
- `text-xs` - 12px
- `text-sm` - 14px
- `text-base` - 16px
- `text-lg` - 18px
- `text-xl` - 20px
- `text-2xl` - 24px
- `text-3xl` - 30px

### Spacing System

Using Tailwind's spacing scale:
- `space-1` - 4px
- `space-2` - 8px
- `space-3` - 12px
- `space-4` - 16px
- `space-6` - 24px
- `space-8` - 32px

### Border Radius

- `rounded-sm` - 2px
- `rounded` - 4px
- `rounded-md` - 6px
- `rounded-lg` - 8px
- `rounded-xl` - 12px

---

## 📱 Responsive Design

### Breakpoints

```css
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop */
xl: 1280px  /* Large desktop */
2xl: 1536px /* Extra large */
```

### Mobile-First Approach

```tsx
<div className="
  grid-cols-1      // Mobile: 1 column
  sm:grid-cols-2   // Small: 2 columns
  md:grid-cols-3   // Medium: 3 columns
  lg:grid-cols-4   // Large: 4 columns
">
```

---

## ♿ Accessibility

### ARIA Labels
All interactive elements include proper ARIA labels:

```tsx
<Button aria-label="Delete family">
  <Trash2 className="h-4 w-4" />
</Button>
```

### Keyboard Navigation
- All forms support Tab navigation
- Modals trap focus
- Escape key closes dialogs
- Search: Cmd+K shortcut

### Screen Reader Support
- Semantic HTML elements
- Proper heading hierarchy
- Form labels associated with inputs
- Error messages announced

### Color Contrast
- WCAG AA compliant
- Minimum 4.5:1 for normal text
- Minimum 3:1 for large text

---

## 🔧 Component Guidelines

### Creating New Components

1. **Use shadcn/ui CLI** for base components:
```bash
npx shadcn@latest add [component-name]
```

2. **Component Structure**:
```tsx
// components/feature/component-name.tsx
"use client"

import { cn } from "@/lib/utils"

interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export function ComponentName({ 
  className, 
  children, 
  ...props 
}: ComponentProps) {
  return (
    <div className={cn("base-styles", className)} {...props}>
      {children}
    </div>
  )
}
```

3. **Form Components** with validation:
```tsx
const formSchema = z.object({
  field: z.string().min(1, "Field is required"),
})

type FormData = z.infer<typeof formSchema>
```

### Component Best Practices

1. **Server Components by Default**
   - Only use "use client" when needed
   - Keep data fetching on server

2. **Composition over Props**
   - Use children and slots
   - Avoid prop drilling

3. **Type Safety**
   - Define TypeScript interfaces
   - Use Zod for runtime validation

4. **Error Boundaries**
   - Wrap complex components
   - Provide fallback UI

5. **Loading States**
   - Show skeletons while loading
   - Disable buttons during submission

---

## 📚 Component Usage Examples

### Complete Form Example
```tsx
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const formSchema = z.object({
  familyName: z.string().min(1, "Family name is required"),
  city: z.string().optional(),
})

export function FamilyForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Handle submission
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="familyName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Family Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit">Save Family</Button>
      </form>
    </Form>
  )
}
```

---

*Last Updated: December 2024*
*Component Library: shadcn/ui v0.8.0*