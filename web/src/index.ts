import {
  ComponentMeta,
  ComponentRegistry,
} from "@inductiveautomation/perspective-client";

import { ReagraphCanvas, ReagraphCanvasMeta } from "./components/ReagraphCanvas";

// Export the component class so it's accessible as window.ReagraphComponents.ReagraphCanvas
// (matches the webpack library export name — mostly useful for debugging)
export { ReagraphCanvas };

// Import styles — webpack will bundle these into the JS output
import "./css/reagraph-canvas.css";

// Register every component in this module with Perspective's client-side registry.
// Perspective calls ComponentRegistry.register() for each ComponentMeta it finds,
// linking the COMPONENT_ID string to the React class.
const components: Array<ComponentMeta> = [
  new ReagraphCanvasMeta(),
];

components.forEach((c: ComponentMeta) => ComponentRegistry.register(c));

console.info(
  `[reagraph-perspective] Registered ${components.length} component(s): ` +
  components.map((c) => c.getComponentType()).join(", ")
);
