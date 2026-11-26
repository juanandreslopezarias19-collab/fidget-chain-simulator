import Types "../types/movements";

module {
  public type MovementState = { var total : Types.MovementTotal };

  public func getTotal(state : MovementState) : Types.MovementTotal {
    state.total;
  };

  public func addMovements(state : MovementState, count : Nat) : Types.MovementTotal {
    state.total := state.total + count;
    state.total;
  };

  public func resetTotal(state : MovementState) : Types.MovementTotal {
    state.total := 0;
    state.total;
  };
};
