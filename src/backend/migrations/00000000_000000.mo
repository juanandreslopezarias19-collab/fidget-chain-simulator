import AccessControl "mo:caffeineai-authorization/access-control";

module {
  public type OldActor = {};
  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    movementState : { var total : Nat };
  };

  public func migration(_ : OldActor) : NewActor {
    {
      accessControlState = AccessControl.initState();
      movementState = { var total = 0 };
    };
  };
};
