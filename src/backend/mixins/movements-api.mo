import MovementsLib "../lib/movements";

mixin (movementState : MovementsLib.MovementState) {
  public query func getMovementTotal() : async Nat {
    MovementsLib.getTotal(movementState);
  };

  public func addMovements(count : Nat) : async Nat {
    MovementsLib.addMovements(movementState, count);
  };

  public func resetMovements() : async Nat {
    MovementsLib.resetTotal(movementState);
  };
};
