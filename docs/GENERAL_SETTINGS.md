# General Settings Guide

## Overview

The General Settings section allows administrators to manage basic restaurant information and system configuration.

## Available Settings

### Restaurant Information

#### Restaurant Name
- **Required**: Yes
- **Purpose**: Display name of your restaurant
- **Usage**: Shown on customer menus, receipts, and throughout the system
- **Example**: "The Gourmet Kitchen"

#### Address
- **Required**: No
- **Purpose**: Physical location of the restaurant
- **Usage**: Displayed on customer-facing pages, used for delivery calculations
- **Format**: Full address including street, city, state, zip code
- **Example**: "123 Main Street, New York, NY 10001"

#### Phone Number
- **Required**: No
- **Purpose**: Contact number for customers
- **Usage**: Displayed on menus, used for order confirmations
- **Format**: International format recommended
- **Example**: "+1 (555) 123-4567"

#### Email
- **Required**: No
- **Purpose**: Business email address
- **Usage**: Order notifications, customer communications
- **Format**: Valid email address
- **Example**: "info@restaurant.com"

#### Logo URL
- **Required**: No
- **Purpose**: Restaurant branding image
- **Usage**: Displayed on menus, receipts, customer interface
- **Format**: Full URL to image file
- **Supported Formats**: PNG, JPG, SVG
- **Recommended Size**: 512x512px or larger
- **Example**: "https://example.com/logo.png"

### System Configuration

#### Currency
- **Required**: No (defaults to INR)
- **Purpose**: Currency symbol and formatting
- **Usage**: Price display throughout the system
- **Common Values**: 
  - INR (Indian Rupee)
  - USD (US Dollar)
  - EUR (Euro)
  - GBP (British Pound)
- **Example**: "INR"

#### Timezone
- **Required**: No (defaults to Asia/Kolkata)
- **Purpose**: Local timezone for the restaurant
- **Usage**: Order timestamps, reports, scheduling
- **Format**: IANA timezone identifier
- **Common Values**:
  - Asia/Kolkata (IST)
  - America/New_York (EST)
  - Europe/London (GMT)
  - Asia/Dubai (GST)
- **Example**: "Asia/Kolkata"

## How to Update Settings

1. Navigate to `/settings` page
2. Select your restaurant (if managing multiple restaurants)
3. Click on the "General" tab
4. Update the fields you want to change
5. Click "Save Settings" button
6. Wait for confirmation message

## Best Practices

### Restaurant Name
- Keep it concise and memorable
- Use consistent capitalization
- Avoid special characters that might cause display issues

### Address
- Include complete address for accurate location services
- Verify address is correct for delivery services
- Update if restaurant relocates

### Contact Information
- Keep phone and email up-to-date
- Use a dedicated business phone number
- Monitor email regularly for customer inquiries

### Logo
- Use high-resolution images
- Ensure logo is readable at small sizes
- Use transparent background (PNG) for better integration
- Test logo display on mobile devices

### Currency & Timezone
- Set currency before adding menu items
- Ensure timezone matches restaurant location
- Don't change timezone frequently (affects historical data)

## API Reference

### Get Restaurant Settings
```http
GET /api/restaurants/{id}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "restaurant": {
    "id": "clx123...",
    "name": "The Gourmet Kitchen",
    "address": "123 Main Street",
    "phone": "+15551234567",
    "email": "info@restaurant.com",
    "logo": "https://example.com/logo.png",
    "settings": {
      "currency": "INR",
      "timezone": "Asia/Kolkata"
    }
  }
}
```

### Update Restaurant Settings
```http
PUT /api/restaurants/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Name",
  "address": "New Address",
  "phone": "+15551234567",
  "email": "new@email.com",
  "logo": "https://example.com/new-logo.png",
  "settings": {
    "currency": "USD",
    "timezone": "America/New_York"
  }
}
```

## Troubleshooting

### Logo Not Displaying
- Verify URL is accessible (not behind authentication)
- Check image format is supported
- Ensure URL uses HTTPS (recommended)
- Test URL in browser directly

### Currency Not Updating
- Clear browser cache
- Refresh the page
- Verify settings were saved successfully
- Check if menu items need price updates

### Timezone Issues
- Verify timezone identifier is correct
- Check server timezone settings
- Ensure database stores UTC timestamps
- Review order timestamps after change

## Related Settings

- **Financial Settings**: Tax rates, service charges
- **Notification Settings**: Email, SMS preferences
- **Security Settings**: Authentication, access control

## Support

For issues with general settings:
1. Check this documentation
2. Verify API responses
3. Review browser console for errors
4. Contact system administrator

