import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Expose "mo:caffeineai-oql/Expose";
import MovementsLib "lib/movements";
import MovementsApi "mixins/movements-api";
import ApiDocMixin "mixins/api-doc";

actor {
  let accessControlState : AccessControl.AccessControlState;
  let movementState : MovementsLib.MovementState;

  include MixinAuthorization(accessControlState, null);
  include MovementsApi(movementState);
  include ApiDocMixin();
  include Expose({ entities = [] });
};
