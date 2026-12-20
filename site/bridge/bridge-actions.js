import { registerActions as registerLocalActions } from "../site-actions.js";

export function registerActions(actions) {
  registerLocalActions({
    register(definition) {
      if (definition.effect === "read") {
        actions.register({ ...definition, availability: "bridge", callerOrigins: ["*"] });
      }
    },
  });
}
