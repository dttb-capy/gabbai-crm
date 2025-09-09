# Gabbai CRM - API Specification
*Version 1.0 - RESTful API Documentation*

## Base URL
- Development: `http://localhost:3000/api`
- Production: `https://[your-domain]/api`

## Authentication
*Note: Authentication not yet implemented in Phase 1*
- Future: JWT tokens in Authorization header
- Format: `Authorization: Bearer <token>`

## Response Format
All API responses follow this structure:

### Success Response
```json
{
  "success": true,
  "data": <response_data>,
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": "Optional error details"
}
```

## Status Codes
- `200` - OK: Successful GET or PUT
- `201` - Created: Successful POST
- `204` - No Content: Successful DELETE
- `400` - Bad Request: Invalid input
- `404` - Not Found: Resource not found
- `500` - Internal Server Error: Server error

---

## 📁 FAMILIES ENDPOINTS

### GET /api/families
**Description**: Retrieve all families

**Response**:
```typescript
{
  success: true,
  data: Array<{
    id: number;
    familyName: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    homePhone?: string;
    emailAddress?: string;
    status?: string;
    joinDate?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    _count?: {
      members: number;
    };
  }>
}
```

**Example Request**:
```bash
curl http://localhost:3000/api/families
```

---

### GET /api/families/[id]
**Description**: Retrieve a specific family with members

**Parameters**:
- `id` (path): Family ID

**Response**:
```typescript
{
  success: true,
  data: {
    id: number;
    familyName: string;
    // ... all family fields
    members: Array<{
      id: number;
      firstName: string;
      lastName: string;
      hebrewFirstName?: string;
      hebrewLastName?: string;
      // ... all member fields
    }>;
  }
}
```

**Error Cases**:
- `404`: Family not found

---

### POST /api/families
**Description**: Create a new family

**Request Body**:
```typescript
{
  familyName: string;         // Required, auto-appends "Family" if missing
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  homePhone?: string;
  emailAddress?: string;
  status?: string;
  joinDate?: string;         // ISO date string
  notes?: string;
}
```

**Response**: `201 Created`
```typescript
{
  success: true,
  data: {
    id: number;
    familyName: string;
    // ... all created family fields
  }
}
```

**Validation Rules**:
- `familyName` is required and must be non-empty
- Auto-appends " Family" if not present
- `emailAddress` must be valid email format if provided
- `joinDate` must be valid ISO date if provided

---

### PUT /api/families/[id]
**Description**: Update an existing family

**Parameters**:
- `id` (path): Family ID

**Request Body**:
```typescript
{
  familyName?: string;
  addressLine1?: string;
  // ... any family fields to update
}
```

**Response**:
```typescript
{
  success: true,
  data: {
    // ... updated family object
  }
}
```

---

### DELETE /api/families/[id]
**Description**: Delete a family and all associated members

**Parameters**:
- `id` (path): Family ID

**Response**: `204 No Content`

**Note**: This operation cascades to delete all family members

---

## 👥 MEMBERS ENDPOINTS

### GET /api/members
**Description**: Retrieve all members across all families

**Response**:
```typescript
{
  success: true,
  data: Array<{
    id: number;
    familyId: number;
    firstName: string;
    lastName: string;
    hebrewFirstName?: string;
    hebrewLastName?: string;
    gender?: 'M' | 'F' | 'O';
    birthDate?: string;
    email?: string;
    mobilePhone?: string;
    workPhone?: string;
    memberType?: string;
    cohortStatus?: 'Kohen' | 'Levi' | 'Yisrael';
    isChild: boolean;
    isActive: boolean;
    notes?: string;
    family?: {
      id: number;
      familyName: string;
    };
  }>
}
```

---

### GET /api/members/[id]
**Description**: Retrieve a specific member

**Parameters**:
- `id` (path): Member ID

**Response**:
```typescript
{
  success: true,
  data: {
    // ... member object with family relation
  }
}
```

---

### POST /api/members
**Description**: Create a new member

**Request Body**:
```typescript
{
  familyId: number;           // Required
  firstName: string;          // Required
  lastName: string;           // Required
  hebrewFirstName?: string;
  hebrewLastName?: string;
  gender?: 'M' | 'F' | 'O';
  birthDate?: string;         // ISO date string
  email?: string;
  mobilePhone?: string;
  workPhone?: string;
  memberType?: string;
  cohortStatus?: 'Kohen' | 'Levi' | 'Yisrael';
  isChild?: boolean;          // Default: false
  isActive?: boolean;         // Default: true
  notes?: string;
}
```

**Response**: `201 Created`

**Validation Rules**:
- `familyId` must reference existing family
- `firstName` and `lastName` are required
- `email` must be valid format if provided
- `birthDate` must be valid ISO date if provided
- `gender` must be M, F, or O if provided

---

### PUT /api/members/[id]
**Description**: Update an existing member

**Parameters**:
- `id` (path): Member ID

**Request Body**: Any member fields to update

**Response**: Updated member object

---

### DELETE /api/members/[id]
**Description**: Delete a member

**Parameters**:
- `id` (path): Member ID

**Response**: `204 No Content`

---

## 🔍 SEARCH ENDPOINTS

### GET /api/search
**Description**: Global search across families and members

**Query Parameters**:
- `q` (required): Search query string (min 2 characters)

**Response**:
```typescript
{
  success: true,
  data: {
    families: Array<{
      id: number;
      familyName: string;
      city?: string;
      memberCount: number;
    }>;
    members: Array<{
      id: number;
      firstName: string;
      lastName: string;
      hebrewFirstName?: string;
      hebrewLastName?: string;
      familyId: number;
      familyName: string;
    }>;
  }
}
```

**Search Fields**:
- Families: familyName, addressLine1, city, emailAddress, homePhone
- Members: firstName, lastName, hebrewFirstName, hebrewLastName, email, mobilePhone

**Example**:
```bash
curl "http://localhost:3000/api/search?q=cohen"
```

---

## 📤 IMPORT/EXPORT ENDPOINTS

### POST /api/import/families
**Description**: Import families from CSV

**Request**: Multipart form data with CSV file

**CSV Format**:
```csv
Family Name,Address Line 1,City,State,Zip Code,Home Phone,Email
"Cohen Family","123 Main St","Brooklyn","NY","11201","718-555-0101","cohen@example.com"
```

**Response**:
```typescript
{
  success: true,
  data: {
    imported: number;
    skipped: number;
    errors: string[];
  }
}
```

---

## 📊 PLANNED ENDPOINTS (Phase 2)

### Yahrzeit Management
- `GET /api/yahrzeits` - List all yahrzeits
- `POST /api/yahrzeits` - Create yahrzeit
- `GET /api/yahrzeits/upcoming` - Get upcoming yahrzeits
- `GET /api/yahrzeits/notifications` - Get pending notifications

### Donation Tracking
- `GET /api/donations` - List donations
- `POST /api/donations` - Record donation
- `GET /api/donations/receipts/[id]` - Generate receipt
- `GET /api/reports/donations` - Donation reports

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

### Communications
- `POST /api/emails/send` - Send email
- `GET /api/emails/templates` - Email templates
- `POST /api/emails/bulk` - Bulk email

---

## 🔒 Security Considerations

### Current Implementation
- Basic input validation
- SQL injection prevention via Drizzle ORM
- XSS prevention via React

### Future Implementation
- JWT authentication
- Rate limiting
- API key management
- CORS configuration
- Request signing
- Audit logging

---

## 📝 Error Handling

### Standard Error Format
```typescript
interface ApiError {
  success: false;
  error: string;
  details?: {
    field?: string;
    message?: string;
    code?: string;
  };
  timestamp?: string;
  requestId?: string;
}
```

### Common Error Codes
- `VALIDATION_ERROR` - Input validation failed
- `NOT_FOUND` - Resource not found
- `DUPLICATE_ENTRY` - Unique constraint violation
- `FOREIGN_KEY_ERROR` - Referenced resource not found
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `RATE_LIMITED` - Too many requests

---

## 🧪 Testing

### Test with cURL
```bash
# Get all families
curl http://localhost:3000/api/families

# Create a family
curl -X POST http://localhost:3000/api/families \
  -H "Content-Type: application/json" \
  -d '{"familyName":"Test","city":"New York"}'

# Search
curl "http://localhost:3000/api/search?q=test"
```

### Test with JavaScript
```javascript
// Get families
const response = await fetch('/api/families');
const data = await response.json();

// Create member
const response = await fetch('/api/members', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    familyId: 1,
    firstName: 'John',
    lastName: 'Doe'
  })
});
```

---

## 📈 Performance Guidelines

### Pagination (To Be Implemented)
```
GET /api/families?page=1&limit=50
```

### Filtering (To Be Implemented)
```
GET /api/families?status=active&city=Brooklyn
```

### Sorting (To Be Implemented)
```
GET /api/families?sort=familyName&order=asc
```

### Field Selection (To Be Implemented)
```
GET /api/families?fields=id,familyName,city
```

---

## 🔄 Versioning Strategy

### Current Version: 1.0
- No versioning in URL currently
- Future: `/api/v2/` for breaking changes
- Deprecation notices in headers
- Backward compatibility for 6 months

---

*Last Updated: December 2024*
*Next Review: After Phase 2 Implementation*