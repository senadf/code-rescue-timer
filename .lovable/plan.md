
## Add HGT Button to Quick Actions Row

### What will change
A new "HGT" button with a blood drop icon will be added to the quick actions row (IV/IO, VAA, Amiodarona). The row will become a 4-column grid instead of 3.

### How it works
- Tapping the HGT button opens a small input dialog/modal asking for the blood glucose value (2-3 digit number, e.g., 85 or 150).
- After confirming, the event is logged as "HGT: XXX mg/dL" in the event timeline.
- The button shows the last recorded value after input (e.g., "HGT" with "150" below it), and can be tapped again to record a new measurement.

### Design details
- Icon: `Droplets` from lucide-react (blood drop style)
- Same styling as the other buttons in the row (h-16, rounded-xl, same color scheme as IV/IO and VAA -- neutral bg-secondary style)
- After recording, shows the value in green like IV/IO and VAA do when completed, but remains tappable for new measurements
- Grid changes from `grid-cols-3` to `grid-cols-4` -- buttons will be slightly narrower but still fat-finger-friendly at 320px (each ~72px wide)

### Input method
A small dialog (using the existing Radix Dialog component) with:
- A numeric input field, max 3 digits
- "mg/dL" label
- Confirm and Cancel buttons
- Large touch targets for stress conditions

### Technical changes

**Files to modify:**
1. **`src/components/cpr/QuickActions.tsx`**
   - Add `onHGT` callback prop
   - Add HGT button as 4th column
   - Add state for dialog visibility and input value
   - Change grid from `grid-cols-3` to `grid-cols-4`
   - Include a small Dialog for numeric input

2. **`src/hooks/useCPRState.ts`**
   - Add `'hgt'` to the CPREvent type union
   - Add `recordHGT(value: number)` function that logs the event as "HGT: XXX mg/dL"

3. **`src/components/cpr/CPRTimer.tsx`**
   - Pass the new `recordHGT` function from `useCPRState` to `QuickActions` as `onHGT`

4. **Report (`generateReport` in useCPRState.ts)**
   - HGT events will automatically appear in the chronology since they use the standard event system
