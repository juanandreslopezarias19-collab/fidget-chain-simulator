mixin () {
  public query func getApiDoc() : async Text {
    "# Fidget Movements Backend\n" #
    "\n" #
    "This canister stores a single movement counter for the minimalist fidget app. The counter is a plain non-negative integer (`Nat`) and is shared by all callers of this canister; it is not per-user.\n" #
    "\n" #
    "## Methods\n" #
    "\n" #
    "- `getMovementTotal() : (nat) query` — returns the currently stored movement total. Read-only, cheap, safe to poll.\n" #
    "- `addMovements(count : nat) : (nat)` — adds `count` to the stored total and returns the new total. Update call.\n" #
    "- `resetMovements() : (nat)` — sets the stored total to zero and returns `0`. Update call.\n" #
    "\n" #
    "## Units and encoding\n" #
    "\n" #
    "- The total is a `nat` (unsigned integer) counting discrete movement gestures. There are no timestamps, blobs, or optional values in this API.\n" #
    "- `count` is a `nat`; passing `0` is a no-op that returns the current total.\n" #
    "\n" #
    "## Authentication and authorization\n" #
    "\n" #
    "- All three methods are callable by any caller, including anonymous ones. No sign-in is required and no role check gates them.\n" #
    "- The canister also exposes the shared authorization helpers (`_initialize_access_control`, role queries) from the platform authorization mixin; those are unrelated to the movement counter and do not restrict it.\n" #
    "- The app's frontend pins an Internet Identity derivation origin, published at `/.well-known/ii-derivation-origin` when available. An agent already holding the user's Internet Identity authorization derives the correct per-app principal against that origin (for example `icp identity link web <name> --app <host>`). Such a delegation acts with the user's full authority in this app until it expires.\n" #
    "\n" #
    "## Lifecycle and polling\n" #
    "\n" #
    "- The counter has no state machine: it only increases via `addMovements` and drops to zero via `resetMovements`.\n" #
    "- Poll `getMovementTotal` (a query) to observe changes; it never mutates state.\n" #
    "\n" #
    "## Mutation retry safety\n" #
    "\n" #
    "- `addMovements` is **not idempotent**: retrying the same call adds `count` again. Do not blindly retry after an ambiguous failure; re-read `getMovementTotal` first.\n" #
    "- `resetMovements` is idempotent: calling it repeatedly leaves the total at `0`.\n" #
    "\n" #
    "## Errors and limits\n" #
    "\n" #
    "- No custom error variants are returned. Arithmetic overflow of the `nat` total would trap, which is unreachable in practice for realistic gesture counts.\n" #
    "- The counter is global to the canister, so concurrent callers share one total."
  };
};
