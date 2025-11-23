# Dining Areas Feature

## ✅ Implementation Complete

Added dining areas support to the Table Management system, allowing restaurants to organize tables by location/area.

## 📋 Features Added

### 1. **Database Schema**
- Added `diningArea` field to `Table` model (optional string)
- Examples: "Indoor", "Outdoor", "Patio", "Bar", "VIP", "Private Room", "Window"

### 2. **Table Form**
- Dining area dropdown in create/edit form
- Predefined options:
  - Indoor
  - Outdoor
  - Patio
  - Bar
  - VIP
  - Private Room
  - Window
- Optional field (can be left blank)

### 3. **Table Display**
- Dining area shown on table cards
- Format: "Capacity: X seats • Dining Area Name"
- Only displays if dining area is set

### 4. **Filtering**
- Filter buttons for each dining area
- "All Areas" button to show all tables
- Dynamic filter buttons based on existing dining areas
- Real-time filtering

### 5. **API Updates**
- `GET /api/tables` - Added `diningArea` query parameter
- `POST /api/tables` - Accepts `diningArea` in request body
- `PUT /api/tables/[id]` - Can update `diningArea`

## 🔧 Files Modified

1. **prisma/schema.prisma**
   - Added `diningArea String?` to Table model

2. **lib/api/tables.ts**
   - Added `diningArea` to `CreateTableRequest`
   - Added `diningArea` to `UpdateTableRequest`
   - Added `diningArea` to `fetchTables` parameters
   - Added `diningArea` to `TableWithRelations` interface

3. **app/api/tables/route.ts**
   - Added `diningArea` filtering in GET endpoint
   - Added `diningArea` handling in POST endpoint

4. **app/api/tables/[id]/route.ts**
   - Added `diningArea` update support in PUT endpoint

5. **components/tables/table-form.tsx**
   - Added dining area dropdown
   - Updated form schema and default values

6. **components/tables/table-management.tsx**
   - Added dining area filter buttons
   - Added dining area display in table cards
   - Added filtering logic

## 📋 Next Steps

### ⚠️ IMPORTANT: Database Migration Required

You must run the database migration to add the `diningArea` field:

```powershell
# Stop dev server first (Ctrl+C)
npm run db:push
# Or use migration
npm run db:migrate
```

Then restart your dev server:
```powershell
npm run dev
```

## 🎯 Usage

### Creating a Table with Dining Area
1. Click "Add Table"
2. Fill in table number, capacity
3. Select dining area from dropdown (optional)
4. Click "Create"

### Editing Table Dining Area
1. Click "Edit" button on table card
2. Change dining area in dropdown
3. Click "Update"

### Filtering by Dining Area
1. Filter buttons appear automatically
2. Click on any dining area to filter
3. Click "All Areas" to show all tables

## 💡 Benefits

- ✅ Better organization of tables
- ✅ Easy filtering by location
- ✅ Useful for large restaurants with multiple sections
- ✅ Helps staff locate tables quickly
- ✅ Can be used for analytics and reporting

## 🔮 Future Enhancements

Potential improvements:
- [ ] Custom dining area names (not just predefined)
- [ ] Dining area-specific settings
- [ ] Dining area analytics (most popular, occupancy rates)
- [ ] Visual map/floor plan by dining area
- [ ] Dining area capacity limits

