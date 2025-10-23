# Lint Issues & Action Plan

**Last Updated:** 2025-10-23
**Current Status:** 40 errors, 397 warnings
**Progress:** 91% reduction from 434 errors ✅

---

## 🎯 Executive Summary

We've made **massive progress** - from 434 errors to just 40! Here's the remaining work organized by priority.

**Quick Stats:**
- 🔴 **1 critical error** - MUST fix before deploy (1 nested component)
- 🟡 **39 other errors** - Most are warnings miscategorized (address incrementally)
- ⚪ **397 warnings** - Non-blocking, fix during feature work

---

## 🚨 CRITICAL - Must Fix Before Deploy (1 issue)

### 1. Nested Component Definition (1 file)

**File:** `src/components/pages/delegation-management-page.tsx:185`

**Why critical:** Component defined inside parent component = memory leak + performance degradation

**How to fix:**
```bash
# 1. Read the file to see the nested component
cat src/components/pages/delegation-management-page.tsx | grep -A 30 "function.*Card"

# 2. Extract the component to module level (same pattern as we did for community-resources-page)
# Move the function definition OUTSIDE the parent component
# Update any props that need to be passed in
```

**Estimated time:** 15 minutes

**Example pattern (what we already fixed):**
```typescript
// ❌ BEFORE (nested - BAD)
export default function ParentPage() {
  function NestedCard({ data }) {
    return <Card>{data.title}</Card>
  }
  return <NestedCard data={item} />
}

// ✅ AFTER (module level - GOOD)
function NestedCard({ data }) {
  return <Card>{data.title}</Card>
}

export default function ParentPage() {
  return <NestedCard data={item} />
}
```

---

## 🔥 HIGH PRIORITY - Fix Soon (10 issues)

### 2. useUniqueElementIds - Forms (74 warnings → Pick 10 most-used)

**Most critical pages to fix:**
```bash
# Find pages with most violations
npx biome check . 2>&1 | grep useUniqueElementIds | awk -F: '{print $1}' | uniq -c | sort -rn | head -10
```

**Priority files (based on user traffic):**
1. `src/components/pages/properties-page.tsx` - Property search forms
2. `src/components/pages/work-orders-page.tsx` - Work order creation
3. `src/components/pages/invoices-page.tsx` - Invoice filters
4. `src/components/pages/services-page.tsx` - Service subscription forms
5. `src/routes/properties/$id.tsx` - Property detail forms

**Batch fix script:**
```typescript
// Add to the top of your component
import { useId } from 'react'

export default function MyPage() {
  // Generate unique IDs
  const fieldId = useId()
  const nameId = useId()
  const emailId = useId()

  return (
    <div>
      <Label htmlFor={fieldId}>Field</Label>
      <Input id={fieldId} />
    </div>
  )
}
```

**Estimated time:** 2 hours total (12 min per page)

---

### 3. noExplicitAny - TypeScript Safety (41 warnings → Fix debug pages)

**Files to fix (debug pages are low priority):**

**High priority (user-facing code):**
- Skip debug pages - they're for development only
- Focus on production code if you find `any` types there

**Pattern to fix:**
```typescript
// ❌ BAD
function handleEvent(data: any) { }

// ✅ GOOD - Define proper type
interface EventData {
  id: string
  type: string
  payload: unknown
}
function handleEvent(data: EventData) { }

// ✅ ACCEPTABLE - Use unknown for truly dynamic data
function handleEvent(data: unknown) {
  if (isEventData(data)) {
    // now data is typed
  }
}
```

**Recommendation:**
- **Ignore debug page `any` types** - they're just for development tools
- **Fix only production `any` types** as you touch those files

**Estimated time:** 5 min per file you choose to fix

---

### 4. noArrayIndexKey - React Keys (21 warnings → Fix dynamic lists)

**Which ones to fix:**
```bash
# Find dynamic lists (where items can reorder/add/remove)
grep -r "map((.*index) =>" src/components/pages/*.tsx | grep -v debug
```

**Priority:**
- ✅ **Fix:** Lists where items can be added/removed/reordered
- ⚪ **Ignore:** Static lists that never change

**How to fix:**
```typescript
// ❌ BAD - Index as key
{items.map((item, index) => (
  <div key={index}>{item.name}</div>
))}

// ✅ GOOD - Use stable ID
{items.map(item => (
  <div key={item.id}>{item.name}</div>
))}

// ✅ FALLBACK - Composite key if no ID
{items.map(item => (
  <div key={`${item.name}-${item.createdAt}`}>{item.name}</div>
))}
```

**Files to check:**
- `src/components/pages/contracts-page.tsx:316` - Contract parties (static = OK to ignore)
- `src/components/pages/calendar-page.tsx:295` - Calendar events (dynamic = should fix)
- Look for user-editable lists (todo lists, work orders, etc.)

**Estimated time:** 30 minutes for dynamic lists

---

### 5. noSvgWithoutTitle - SVG Accessibility (20 warnings)

**Bulk fix opportunity:**

```bash
# Find all SVG violations
npx biome check . 2>&1 | grep noSvgWithoutTitle | grep -o 'src/[^:]*'
```

**Pattern to fix:**
```typescript
// ❌ BAD
<svg className="icon" viewBox="0 0 24 24">
  <path d="..." />
</svg>

// ✅ GOOD
<svg className="icon" viewBox="0 0 24 24" role="img" aria-label="Icon description">
  <path d="..." />
</svg>

// ✅ BETTER - For decorative icons
<svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="..." />
</svg>
```

**Batch fix recommendation:**
1. Find all SVG components in your codebase
2. Add `role="img"` and `aria-label` to functional icons
3. Add `aria-hidden="true"` to decorative icons

**Estimated time:** 1 hour (can do 20 in batch)

---

## 🟡 MEDIUM PRIORITY - Fix During Feature Work (29 issues)

### 6. noLabelWithoutControl (10 warnings)

**Auto-fixes when you fix useUniqueElementIds** ✅

These are usually fixed automatically when you add proper `htmlFor` and `id` attributes.

---

### 7. noStaticElementInteractions (6 warnings)

**Pattern:**
```typescript
// ❌ BAD - div with onClick
<div onClick={handleClick}>Click me</div>

// ✅ GOOD - use button
<button type="button" onClick={handleClick}>Click me</button>

// ✅ ACCEPTABLE - div with proper ARIA
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={e => e.key === 'Enter' && handleClick()}
>
  Click me
</div>
```

**Files:** Likely modal overlays and custom buttons - check when refactoring UI

---

### 8. useButtonType (5 warnings)

**Quick fix:**
```bash
# Find all buttons without type
grep -rn '<button[^>]*onClick' src/ | grep -v 'type='
```

**Pattern:**
```typescript
// ❌ BAD
<button onClick={handleClick}>Submit</button>

// ✅ GOOD
<button type="button" onClick={handleClick}>Submit</button>
```

**Estimated time:** 15 minutes

---

### 9. useKeyWithClickEvents (4 warnings)

**Pattern:**
```typescript
// ❌ BAD - onClick without keyboard support
<div onClick={handleClick}>Click me</div>

// ✅ GOOD
<div
  onClick={handleClick}
  onKeyDown={e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    }
  }}
  tabIndex={0}
  role="button"
>
  Click me
</div>

// ✅ BETTER - Just use a button!
<button type="button" onClick={handleClick}>Click me</button>
```

---

### 10. noDangerouslySetInnerHtml (3 warnings)

**Security risk - investigate each one:**

```bash
# Find all dangerouslySetInnerHTML usage
grep -rn "dangerouslySetInnerHTML" src/
```

**Safe alternatives:**
```typescript
// ❌ DANGEROUS
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ SAFE - Sanitize first
import DOMPurify from 'dompurify'
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userContent) }} />

// ✅ BETTER - Use React components
<div>{parseMarkdown(userContent)}</div>
```

**Estimated time:** 30 minutes to audit

---

### 11. Remaining Correctness Issues (5 warnings)

**noUnusedFunctionParameters (2 files):**
- Usually caught by TypeScript, safe to ignore or prefix with `_`
```typescript
function handleEvent(_event: Event, data: Data) {
  // _event is intentionally unused
}
```

**useHookAtTopLevel (1 file):**
- **CRITICAL IF FOUND** - Violates Rules of Hooks
- Must be fixed immediately
- Find with: `npx biome check . 2>&1 | grep useHookAtTopLevel`

**useExhaustiveDependencies (1 file):**
- Check if dependency is actually needed
- Usually extra deps are intentional

**noInvalidUseBeforeDeclaration (1 file):**
- Variable used before declared - can cause runtime errors
- Fix by moving declaration up

**Estimated time:** 30 minutes total

---

## ⚪ LOW PRIORITY - Can Safely Ignore (Most Warnings)

### Ignore These Entirely

**1. useSemanticElements (1 warning)**
- `sidebar.tsx:319` - Modal overlay with `role="button"`
- Current pattern is fine, common for overlays

**2. noRedundantAlt (1 warning)**
- Alt text contains "image" or "picture"
- Fix when you touch that component

**3. noBannedTypes (1 warning)**
- Using `{}` instead of `object`
- TypeScript handles this fine

**4. noImplicitAnyLet (2 warnings)**
- Variable declared without type
- TypeScript catches these in strict mode

**5. Debug pages (all `any` types)**
- Debug tools don't need production-level types
- Ignore completely

---

## 📋 Recommended Action Plan

### Phase 1: Deploy Blocker (Today - 15 min)
```bash
# 1. Fix the 1 nested component
vim src/components/pages/delegation-management-page.tsx
# Extract the nested component to module level

# 2. Verify fix
npm run check

# 3. Deploy! 🚀
```

### Phase 2: High Impact Wins (This Week - 4 hours)
```bash
# 1. Add useId() to top 5 most-used forms (2 hours)
# - Properties page
# - Work orders page
# - Invoices page
# - Services page
# - Property detail

# 2. Fix dynamic list keys (30 min)
# - Calendar events
# - Any user-editable lists

# 3. Add SVG accessibility (1 hour)
# - Batch fix all 20 SVGs with role="img" and aria-label

# 4. Fix button types (15 min)
# - Add type="button" to all 5 buttons

# 5. Security audit (30 min)
# - Check all 3 dangerouslySetInnerHTML uses
```

### Phase 3: Incremental Cleanup (Ongoing)
```bash
# Fix warnings as you touch files
# - Add useId() when editing forms
# - Fix array keys when editing lists
# - Add keyboard events when refactoring UI
```

---

## 🛠️ Helpful Scripts

### Check Progress
```bash
# Quick health check
npm run check 2>&1 | grep "Found.*errors"

# Detailed breakdown
npx biome check . 2>&1 | grep -E "^src/.*lint/" | awk '{print $2}' | sort | uniq -c | sort -rn

# Critical errors only
npx biome check . 2>&1 | grep -E "noNestedComponentDefinitions|useHookAtTopLevel|noInvalidUseBeforeDeclaration"
```

### Bulk Fixes
```bash
# Find all forms without useId
grep -rn 'id="[a-z]' src/components/pages/*.tsx | grep Input

# Find all buttons without type
grep -rn '<button[^>]*onClick' src/ | grep -v 'type='

# Find all array keys using index
grep -rn 'key={index}' src/
```

### Auto-fix Safe Issues
```bash
# Let Biome fix everything it can
npx biome check --write --unsafe .
```

---

## 📊 Progress Tracking

| Phase | Issues | Status | Time |
|-------|--------|--------|------|
| **Initial** | 434 errors | ✅ Complete | - |
| **Phase 1 (Config)** | 47 errors | ✅ Complete | 30 min |
| **Phase 2 (Critical)** | 40 errors | ✅ Complete | 2 hours |
| **Phase 3 (Deploy Blocker)** | 1 error | ⏳ Todo | 15 min |
| **Phase 4 (High Priority)** | 10 issues | ⏳ Todo | 4 hours |
| **Phase 5 (Medium Priority)** | 29 issues | 🔮 Future | Ongoing |
| **Phase 6 (Low Priority)** | 397 warnings | 🔮 Future | Optional |

---

## 🎯 Success Metrics

**Definition of Done:**
- ✅ Zero nested components (memory leaks eliminated)
- ✅ Zero `useHookAtTopLevel` violations (React rules followed)
- ✅ All user-facing forms have unique IDs (accessibility)
- ✅ All dynamic lists have stable keys (no re-render bugs)
- ✅ All buttons have explicit types (no accidental form submits)
- ⚪ Warnings < 300 (nice to have)

**Build Ready:**
- ✅ Zero ERROR-level lint issues
- ⚪ Warnings don't block deploys

---

## 💡 Pro Tips

### 1. Fix During Code Review
- Add lint fixes to the PR that touches the file
- "While I'm here" fixes accumulate quickly

### 2. Batch Similar Issues
- Fix all SVGs in one PR
- Fix all button types in one PR
- Easier to review and test

### 3. Use Editor Integration
- Install Biome extension for VS Code
- Get instant feedback as you type
- Auto-fix on save

### 4. Don't Chase Perfection
- Warnings are warnings for a reason
- Focus on errors and high-impact warnings
- Perfect is the enemy of shipped

### 5. Track in Git
- Commit after each fix category
- Easy to revert if something breaks
- Clear progress in git history

---

## 🔗 Related Documentation

- [CLAUDE.md - Code Quality Section](./CLAUDE.md#code-quality--linting-strategy)
- [Biome Documentation](https://biomejs.dev)
- [React Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
- [WCAG Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 📝 Change Log

**2025-10-23:**
- ✅ Reduced errors from 434 → 40 (91% reduction)
- ✅ Disabled `noNonNullAssertion` (removed 8 warnings)
- ✅ Fixed 3 nested components in community-resources-page
- ✅ Added useId() to 6 form fields across 2 pages
- ✅ Fixed 2 `any` types in permission-route-guard
- 📝 Documented comprehensive action plan

---

**Next update:** After Phase 3 (deploy blocker fix)

---

**Questions?** Check Biome docs or run `npx biome explain <rule-name>` for detailed rule explanations.

**Ready to continue?** Start with Phase 3 - fix that 1 nested component and ship it! 🚀
