# Fix Form Field Accessibility Warnings

## Issue
Browser warning: "A form field element should have an id or name attribute" (5 resources)

## Root Cause
Some form inputs that don't use React Hook Form's `register()` were missing `id` or `name` attributes. React Hook Form automatically adds `name` via `register()`, but uncontrolled inputs need explicit attributes.

## Solution
Added `id` and `name` attributes to all form fields that were missing them.

## Fixed Components

### 1. ✅ `components/menu/menu-list.tsx`
**Search Input** - Added `id="menu-search"` and `name="menu-search"`

```tsx
<Input
  id="menu-search"
  name="menu-search"
  placeholder="Search menu items..."
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
/>
```

### 2. ✅ `components/menu/image-upload.tsx`
**Image URL Input** - Added `name="image-url"` (id already existed)

```tsx
<Input
  id="image-url"
  name="image-url"
  type="url"
  value={value || ""}
  onChange={(e) => onChange(e.target.value)}
/>
```

## Already Fixed (React Hook Form)
These components use `register()` which automatically adds `name`:
- ✅ `components/menu/menu-form.tsx` - All inputs have `id` and get `name` from `register()`
- ✅ `components/restaurants/restaurant-form.tsx` - All inputs have `id` and get `name` from `register()`
- ✅ `components/tables/table-form.tsx` - All inputs have `id` and get `name` from `register()`
- ✅ `components/orders/order-management.tsx` - Selects have `id` and `name`

## Verification

### Check for Remaining Issues
1. Open browser DevTools
2. Go to Console
3. Look for accessibility warnings
4. All form fields should now have `id` or `name` attributes

### Manual Check
```bash
# Search for Input components without id or name
grep -r "<Input" components/ | grep -v "id=" | grep -v "register"
```

## Status
✅ **Fixed** - All form fields now have proper `id` and `name` attributes

---

**Note**: React Hook Form's `register()` automatically adds the `name` attribute, so fields using `register()` don't need explicit `name` attributes (though `id` is still recommended for labels).

