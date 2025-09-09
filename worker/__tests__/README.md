# GraphQL Backend Testing

This directory contains comprehensive tests for the GraphQL backend API, covering schema validation, resolver functionality, authentication, authorization, performance, and integration testing.

## Test Structure

### 📋 **Test Files**

- **`schema.test.ts`** - GraphQL schema validation and structure tests
- **`resolvers.test.ts`** - Unit tests for GraphQL resolvers with authentication
- **`integration.test.ts`** - Full integration tests with Hono + GraphQL Yoga
- **`performance.test.ts`** - Performance benchmarks and optimization tests
- **`graphql-test-utils.ts`** - Shared testing utilities and helpers

## 🚀 **Running Tests**

### All GraphQL Tests
```bash
npm run test:worker
```

### Specific Test Suites
```bash
# Schema and resolver tests only
npm run test:graphql

# Integration tests with full server
npm run test:integration  

# Performance benchmarks
npm run test:performance

# Individual test files
npx vitest run worker/__tests__/schema.test.ts
npx vitest run worker/__tests__/resolvers.test.ts
```

### Watch Mode (Development)
```bash
npx vitest watch worker/__tests__
```

### Coverage Reports
```bash
npm run test:coverage
```

## 🧪 **Test Categories**

### **Schema Validation Tests**
- GraphQL schema syntax validation
- Type definition completeness
- Query/Mutation field verification
- Input type validation
- Enum validation

### **Resolver Unit Tests**
- Authentication enforcement
- Authorization by role (Owner/Agent/Admin)
- Multi-tenant data isolation
- Error handling and edge cases
- Data validation and sanitization

### **Integration Tests**
- Full Hono + GraphQL Yoga server testing
- HTTP request/response handling
- CORS configuration
- JWT token authentication flow
- End-to-end query execution

### **Performance Tests**
- Query execution speed benchmarks
- Concurrent request handling
- Memory usage optimization
- N+1 query pattern detection
- Load testing scenarios

## 📊 **Testing Utilities**

### **executeAuthenticatedQuery()**
Execute GraphQL queries with authenticated user context:

```typescript
const result = await executeAuthenticatedQuery(`
  query {
    me {
      id
      name
      email
    }
  }
`)
```

### **executeUnauthenticatedQuery()**
Test authentication enforcement:

```typescript
const result = await executeUnauthenticatedQuery(`
  query {
    properties {
      id
      displayName  
    }
  }
`)
// Should return authentication error
```

### **executeCrossTenantQuery()**
Test multi-tenant data isolation:

```typescript
const result = await executeCrossTenantQuery(`
  query {
    properties {
      id
      displayName
    }
  }
`, {}, 'different-tenant')
// Should return empty results
```

### **Common Query/Mutation Templates**
Pre-built GraphQL queries for consistent testing:

```typescript
import { queries, mutations } from './graphql-test-utils'

// Use predefined queries
await executeAuthenticatedQuery(queries.PROPERTY_DASHBOARD, { propertyId: 'E9' })
await executeAuthenticatedQuery(mutations.SUBMIT_WORK_ORDER, { input: workOrderData })
```

### **Test Data Generators**
Generate consistent test data:

```typescript
const workOrderInput = generateWorkOrderInput({
  title: 'Custom test work order',
  priority: 'URGENT'
})
```

## 🔍 **Testing Best Practices**

### **Test Organization**
- Group related tests in `describe()` blocks
- Use descriptive test names that explain the expected behavior
- Follow AAA pattern: Arrange, Act, Assert

### **Authentication Testing**
Always test both authenticated and unauthenticated scenarios:

```typescript
it('should return user data for authenticated requests', async () => {
  const result = await executeAuthenticatedQuery(queries.ME)
  expectGraphQLSuccess(result)
})

it('should reject unauthenticated requests', async () => {
  const result = await executeUnauthenticatedQuery(queries.ME)  
  expectGraphQLError(result, 'Not authenticated')
})
```

### **Multi-Tenant Testing**
Verify tenant isolation in all queries:

```typescript
it('should isolate data by tenant', async () => {
  const result = await executeCrossTenantQuery(queries.PROPERTIES)
  const data = expectGraphQLSuccess(result)
  expect(data.properties).toHaveLength(0) // No cross-tenant access
})
```

### **Error Handling**
Test both success and failure scenarios:

```typescript
it('should handle invalid property ID', async () => {
  const result = await executeAuthenticatedQuery(
    queries.PROPERTY_DASHBOARD, 
    { propertyId: 'INVALID' }
  )
  expectGraphQLError(result, 'Property not found')
})
```

### **Performance Testing**
Set reasonable performance expectations:

```typescript
it('should execute queries quickly', async () => {
  const startTime = process.hrtime.bigint()
  await executeAuthenticatedQuery(queries.ME)
  const endTime = process.hrtime.bigint()
  
  const executionTime = Number(endTime - startTime) / 1_000_000
  expect(executionTime).toBeLessThan(100) // Less than 100ms
})
```

## 🎯 **Adding New Tests**

### **For New Query/Mutation**
1. Add the GraphQL query to `queries` or `mutations` in `graphql-test-utils.ts`
2. Create unit tests in `resolvers.test.ts`
3. Add integration test in `integration.test.ts`
4. Add performance test if needed

### **For New Schema Types**
1. Add type validation test in `schema.test.ts`
2. Update `graphql-test-utils.ts` with any new mock data
3. Test the type in resolver tests

### **Example: Adding New Feature Tests**
```typescript
// 1. Add to graphql-test-utils.ts
export const queries = {
  // ... existing queries
  NEW_FEATURE: `
    query NewFeature($id: ID!) {
      newFeature(id: $id) {
        id
        name
      }
    }
  `
}

// 2. Add to resolvers.test.ts
describe('New Feature', () => {
  it('should return new feature data', async () => {
    const result = await executeAuthenticatedQuery(
      queries.NEW_FEATURE,
      { id: 'test-id' }
    )
    
    const data = expectGraphQLSuccess(result)
    expect(data.newFeature).toBeDefined()
  })
})
```

## 📈 **Continuous Integration**

### **Pre-commit Testing**
Run these commands before committing:

```bash
npm run test:graphql  # Quick schema and resolver tests
npm run typecheck     # TypeScript validation
npm run lint:check    # Code quality
```

### **CI Pipeline**
Full test suite for automated testing:

```bash
npm run test:worker      # All backend tests
npm run test:integration # End-to-end tests  
npm run test:performance # Performance benchmarks
```

## 🐛 **Debugging Tests**

### **View Test Output**
```bash
npx vitest run worker/__tests__ --reporter=verbose
```

### **Debug Single Test**
```bash
npx vitest run worker/__tests__/resolvers.test.ts -t "should return user data"
```

### **Performance Analysis**
Performance tests include console logs with execution statistics:

```
Performance Stats - Avg: 15.23ms, StdDev: 3.45ms, Range: 12.10-22.30ms
Memory Stats - Initial: 45.23MB, Final: 46.12MB, Increase: 0.89MB
```

This comprehensive testing setup ensures your GraphQL API is reliable, performant, and secure! 🚀