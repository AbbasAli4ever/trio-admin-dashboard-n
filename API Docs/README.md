# TRIO - Shopify Admin Panel API Documentation

**Version:** 1.0.0
**Last Updated:** November 19, 2025

---

## Overview

This folder contains comprehensive API documentation for all modules of the TRIO - Shopify Admin Panel. Each document provides detailed information about endpoints, data models, business rules, and frontend requirements to help backend engineers implement the necessary APIs.

---

## Documentation Index

### ✅ Completed Documentation

**Essential Reading (Start Here):**

0. **[🔒 Security Guidelines](./Security-Guidelines.md)** ⚠️ **CRITICAL - READ FIRST**
   - Price manipulation prevention (CRITICAL)
   - Authentication & authorization
   - Input validation & sanitization
   - Rate limiting & abuse prevention
   - Database security
   - Security testing checklist

0. **[Project Overview for Backend Engineers](./00-Project-Overview-For-Backend.md)**
   - Complete project context
   - Business requirements
   - All 10 modules overview
   - Database schema requirements
   - Development timeline (10 weeks)
   - Deployment architecture

**Module Documentation:**

1. **[Order Management API](./01-Order-Management-API.md)** ✅ Complete
   - Order CRUD operations
   - Payment & fulfillment status management
   - Order search, filtering, and export
   - Customer association
   - Shipping address management
   - Order statistics
   - **🔒 Server-side price calculation (CRITICAL)**

### 🔄 Upcoming Documentation

2. **Product Management API** (Coming Soon)
   - Multi-section products (Cafe, Flowers, Books)
   - Product variants
   - Product collections
   - Inventory integration

3. **Inventory Management API** (Coming Soon)
   - Stock tracking
   - Reorder points
   - Stock adjustments
   - Multiple locations
   - Low stock alerts

4. **Customer Management API** (Coming Soon)
   - Customer profiles
   - Order history
   - Customer tags
   - Spending analytics

5. **Purchase Orders API** (Coming Soon)
   - Supplier orders
   - Receiving workflow
   - Purchase order tracking

6. **Gift Cards API** (Coming Soon)
   - Gift card issuance
   - Balance tracking
   - Usage history

7. **Discounts & Promotions API** (Coming Soon)
   - Discount codes
   - Promotion rules
   - Usage limits

8. **Analytics & Reporting API** (Coming Soon)
   - Revenue analytics
   - Performance metrics
   - Customer insights

9. **Settings & Configuration API** (Coming Soon)
   - Store settings
   - User preferences
   - Notification settings

---

## How to Use This Documentation

### For Backend Engineers:

1. **Read the Overview** - Understand the module's purpose and key features
2. **Study Data Models** - Implement database schemas based on provided interfaces
3. **Implement Endpoints** - Follow the exact endpoint specifications
4. **Apply Business Rules** - Ensure all business logic is correctly implemented
5. **Handle Errors** - Use the standardized error response format
6. **Test with Examples** - Use provided examples to validate your implementation

### For Frontend Engineers:

1. **Review Frontend Requirements** - Understand what UI features are needed
2. **Check API Endpoints** - Know which endpoints to call for each feature
3. **Implement Error Handling** - Display errors according to specifications
4. **Follow State Management** - Use recommended patterns for data management

---

## API Standards

All APIs in this documentation follow these standards:

### 1. Base URL
```
Development: http://localhost:3000/api
Staging: https://staging-api.trio.com/api
Production: https://api.trio.com/api
```

### 2. Authentication

All endpoints require JWT Bearer token authentication:

```bash
Authorization: Bearer <your_jwt_token>
```

**Example:**
```bash
curl -X GET https://api.trio.com/api/orders \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. Request/Response Format

**Content-Type:** `application/json`

**Success Response:**
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Optional success message"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [ /* optional validation errors */ ]
  }
}
```

### 4. HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE (no response body) |
| 400 | Bad Request | Validation error, malformed request |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 422 | Unprocessable Entity | Semantic errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |
| 503 | Service Unavailable | Temporary server issue |

### 5. Pagination

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)

**Response:**
```json
{
  "data": [ /* items */ ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "totalItems": 100,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### 6. Filtering & Sorting

**Query Parameters:**
- Filter: `?status=active&section=cafe`
- Sort: `?sortBy=createdAt&sortOrder=desc`
- Search: `?search=keyword`

### 7. Date Format

**ISO 8601 Format:** `YYYY-MM-DDTHH:mm:ss.sssZ`

**Example:** `2025-11-19T18:30:00.000Z`

### 8. Currency Format

**Storage:** Store as numeric value in smallest unit (e.g., paisa)
**Display:** Format as string with currency symbol (e.g., "Rs 1,250")

**Example:**
```json
{
  "totalNumeric": 1250,  // For calculations
  "total": "Rs 1,250"    // For display
}
```

---

## Data Types & Enums

### Common Enums

#### Section
```typescript
enum Section {
  CAFE = "cafe",
  FLOWERS = "flowers",
  BOOKS = "books"
}
```

#### Status Types
```typescript
enum GeneralStatus {
  ACTIVE = "active",
  INACTIVE = "inactive"
}

enum StockStatus {
  IN_STOCK = "in_stock",
  LOW_STOCK = "low_stock",
  OUT_OF_STOCK = "out_of_stock"
}
```

---

## Rate Limiting

All API endpoints are rate-limited:

- **Default:** 100 requests per minute per user
- **Create Operations:** 10 requests per hour per user
- **Export Operations:** 5 requests per hour per user

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1700000000
```

When rate limit is exceeded:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "retryAfter": 60
  }
}
```

---

## Versioning

API versioning is handled via URL path:

```
/api/v1/orders
/api/v2/orders
```

**Current Version:** v1 (default, no version prefix needed)

---

## Testing

### Test Environments

- **Development:** `http://localhost:3000/api`
- **Staging:** `https://staging-api.trio.com/api`

### Test Credentials

```json
{
  "admin": {
    "email": "admin@trio.com",
    "password": "Admin@123"
  },
  "user": {
    "email": "user@trio.com",
    "password": "User@123"
  }
}
```

### Postman Collection

Import the Postman collection for easy testing:
- **File:** `TRIO-API.postman_collection.json`
- **Environment:** `TRIO-Dev.postman_environment.json`

---

## Database Schema Guidelines

### Naming Conventions

- **Tables:** Plural, snake_case (e.g., `orders`, `order_items`)
- **Columns:** snake_case (e.g., `customer_name`, `created_at`)
- **Primary Keys:** `id` (UUID preferred)
- **Foreign Keys:** `{table}_id` (e.g., `customer_id`, `product_id`)
- **Timestamps:** `created_at`, `updated_at`, `deleted_at`

### Required Fields

All tables should include:
```sql
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP,
deleted_at TIMESTAMP  -- For soft deletes
```

---

## Security Best Practices

1. **Never expose sensitive data** in error messages
2. **Validate all inputs** on the server side
3. **Use parameterized queries** to prevent SQL injection
4. **Sanitize user inputs** to prevent XSS attacks
5. **Implement CORS** properly for frontend access
6. **Use HTTPS** in production
7. **Hash passwords** using bcrypt (min 10 rounds)
8. **Implement rate limiting** on all endpoints
9. **Log all API requests** for auditing
10. **Use environment variables** for sensitive config

---

## Documentation Template

When creating new API documentation, follow this structure:

```markdown
# [Module Name] API Documentation

## Overview
- Brief description
- Key features

## Data Models
- TypeScript interfaces
- Relationships

## API Endpoints
- Endpoint details
- Request/response examples

## Business Rules
- Logic requirements
- Constraints

## Frontend Requirements
- UI specifications
- State management

## Error Handling
- Error codes
- Error responses

## Examples
- Real-world use cases
```

---

## Change Log

### Version 1.0.0 (2025-11-19)
- Initial documentation structure
- Order Management API documentation completed

---

## Contributing

### Adding New Documentation

1. Create a new file: `XX-Module-Name-API.md`
2. Follow the documentation template
3. Update this README with the new entry
4. Commit with message: `docs: add [Module Name] API documentation`

### Updating Existing Documentation

1. Update the relevant markdown file
2. Update the version history section
3. Commit with message: `docs: update [Module Name] API documentation`

---

## Support & Contact

### Team Contacts

- **Project Manager:** [Name]
- **Frontend Lead:** [Name]
- **Backend Lead:** [Name]
- **QA Lead:** [Name]

### Communication Channels

- **Slack:** #trio-development
- **Email:** dev-team@trio.com
- **Issue Tracker:** [GitHub/Jira Link]

### Getting Help

1. Check this documentation first
2. Search existing issues
3. Ask in #trio-development Slack channel
4. Create a new issue with `[API]` tag

---

## Resources

- [Project README](../README.md)
- [Features Documentation](../FEATURES.md)
- [Quick Start Guide](../QUICK_START.md)
- [Project Summary](../PROJECT_SUMMARY.md)

---

**Last Updated:** November 19, 2025
**Maintained By:** TRIO Development Team
