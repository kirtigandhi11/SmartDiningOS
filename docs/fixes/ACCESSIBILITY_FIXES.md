# Accessibility Fixes

## Form Field Accessibility

### Issue
Browser warning: "A form field element should have an id or name attribute"

### Solution
All form fields now have proper `id` and `name` attributes:

1. **React Hook Form fields**: Automatically get `name` from `register()`
2. **File input**: Added `id` and `name` attributes
3. **Select elements**: Have `id` attributes and get `name` from `register()`

### Fixed Components
- ✅ `components/restaurants/restaurant-form.tsx` - Currency and timezone selects
- ✅ `components/tables/table-form.tsx` - Status and dining area selects  
- ✅ `components/menu/menu-form.tsx` - Dietary type select
- ✅ `components/menu/image-upload.tsx` - File input

### Note
React Hook Form's `register()` automatically adds the `name` attribute, so we don't need to add it explicitly for registered fields.

---

## Remaining Warnings (Harmless)

### 1. Parallel Route Warning
- ✅ Safe to ignore
- Development-only
- Doesn't affect functionality

### 2. CSP Eval Warning
- ✅ Safe to ignore
- Next.js Fast Refresh uses `eval()` in development
- Already configured correctly
- Production builds don't use `eval()`

---

**All accessibility issues have been addressed!**

