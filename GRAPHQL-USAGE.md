# GraphQL Usage Guide

## Overview

The GraphQL API is now fully set up with type-safe queries and mutations using URQL and graphql-codegen.

## Quick Start

### 1. Writing Queries

Create queries using the `gql` template literal tag:

```typescript
import { gql } from 'urql'

const GetPropertiesQuery = gql`
  query GetProperties {
    properties {
      id
      displayName
      type
      specifications {
        bedrooms
        bathrooms
        internalSqm
      }
    }
  }
`
```

### 2. Using Queries in Components

Use the auto-generated typed hooks:

```typescript
import { useGetPropertiesQuery } from '@/generated/graphql'

function PropertiesList() {
  const [result] = useGetPropertiesQuery()

  const { data, fetching, error } = result

  if (fetching) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {data?.properties.map(property => (
        <div key={property.id}>
          <h3>{property.displayName}</h3>
          <p>{property.specifications?.bedrooms} bedrooms</p>
        </div>
      ))}
    </div>
  )
}
```

### 3. Mutations

Mutations work the same way:

```typescript
import { gql } from 'urql'
import { useCreateWorkOrderMutation } from '@/generated/graphql'

const CreateWorkOrder = gql`
  mutation CreateWorkOrder($input: CreateWorkOrderInput!) {
    createWorkOrder(input: $input) {
      id
      title
      status
      createdAt
    }
  }
`

function SubmitWorkOrderForm() {
  const [, createWorkOrder] = useCreateWorkOrderMutation()

  const handleSubmit = async (formData) => {
    const result = await createWorkOrder({
      input: {
        propertyId: 'E9',
        title: formData.title,
        description: formData.description,
        category: 'PLUMBING',
        priority: 'MEDIUM',
      }
    })

    if (result.error) {
      console.error('Failed to create work order:', result.error)
    } else {
      console.log('Work order created:', result.data?.createWorkOrder)
    }
  }

  return <form onSubmit={handleSubmit}>...</form>
}
```

## Backend Endpoints

### Production
- **URL**: `https://app.maleebeach.com/graphql`
- Used in production builds

### Development
- **Proxy**: `/graphql` → `https://app.maleebeach.com/graphql`
- Vite dev server proxies requests to deployed backend
- Enables development against production API

## Type Generation

### Generate Types

```bash
# Generate once
npm run codegen

# Watch mode (regenerates on schema changes)
npm run codegen:watch
```

### Generated Files

- `src/generated/graphql.ts` - All TypeScript types (1,759 lines)
- `src/generated/gql.ts` - Template literal tag for queries
- `src/generated/fragment-masking.ts` - Fragment utilities
- `src/generated/index.ts` - Main exports

## Authentication

The URQL client automatically injects JWT tokens from localStorage:

```typescript
// Token is read from 'auth-storage' in localStorage
// Automatically added to Authorization header
```

When authentication fails:
1. Client detects `UNAUTHENTICATED` error
2. Clears auth storage
3. Redirects to `/login`

## Available Queries & Mutations

See `GRAPHQL.md` for the complete list of 90+ operations across 13 domains:

- **Authentication**: me, login, logout, passkey registration
- **Properties**: properties, property, updateProperty
- **Services**: services, propertyServices, subscribeToService
- **Work Orders**: workOrders, workOrder, createWorkOrder
- **Invoices**: invoices, invoice, markInvoicePaid
- **Contracts**: contracts, warranties, createContract
- **Assets**: assets, asset, createAsset
- **Vendors**: vendors, vendor, createVendor, createRFQ
- **Projects**: projects, project, createProject, updateProjectTask
- **Calendar**: calendarEvents (aggregates tasks, warranties, contracts)
- **Announcements**: announcements, createAnnouncement
- **Permissions**: myPermissions, checkPermission, grantPermission

## Best Practices

### 1. Fragment Reuse

Use fragments for reusable field selections:

```typescript
const PropertyFields = gql`
  fragment PropertyFields on Property {
    id
    displayName
    type
    specifications {
      bedrooms
      bathrooms
    }
  }
`

const GetPropertiesQuery = gql`
  ${PropertyFields}

  query GetProperties {
    properties {
      ...PropertyFields
    }
  }
`
```

### 2. Error Handling

Always handle errors and loading states:

```typescript
const [result] = useQuery({ query: GetPropertiesQuery })

if (result.fetching) return <LoadingSpinner />
if (result.error) return <ErrorMessage error={result.error} />
if (!result.data) return <NoDataMessage />

return <DataDisplay data={result.data} />
```

### 3. Variables

Use variables for dynamic queries:

```typescript
const GetPropertyQuery = gql`
  query GetProperty($id: ID!) {
    property(id: $id) {
      id
      displayName
    }
  }
`

const [result] = useGetPropertyQuery({ variables: { id: propertyId } })
```

### 4. Optimistic Updates

For better UX, use optimistic updates:

```typescript
const [, updateWorkOrder] = useUpdateWorkOrderStatusMutation()

const handleStatusChange = (id: string, newStatus: string) => {
  updateWorkOrder(
    { id, status: newStatus },
    {
      optimistic: {
        __typename: 'Mutation',
        updateWorkOrderStatus: {
          __typename: 'WorkOrder',
          id,
          status: newStatus,
        },
      },
    }
  )
}
```

## Troubleshooting

### Schema Changes Not Reflected

Run codegen after backend schema updates:

```bash
npm run codegen
```

### Type Errors

Ensure generated types are up to date:

```bash
npm run codegen
npm run typecheck
```

### Network Errors

Check Vite proxy configuration in `vite.config.ts`:

```typescript
proxy: {
  '/graphql': {
    target: 'https://app.maleebeach.com',
    changeOrigin: true,
    secure: true,
  }
}
```

## Next Steps

1. **Migrate Pages**: Replace mock data with GraphQL queries
2. **Write Tests**: Add integration tests for GraphQL operations
3. **Add Subscriptions**: Implement real-time updates via SSE
4. **Optimize**: Add DataLoader for N+1 query prevention

## Resources

- [URQL Documentation](https://formidable.com/open-source/urql/)
- [GraphQL Code Generator](https://the-guild.dev/graphql/codegen)
- [GRAPHQL.md](./GRAPHQL.md) - Complete schema documentation
- [GRAPHQL-TASKS.md](./GRAPHQL-TASKS.md) - Implementation progress
