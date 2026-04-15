package dev.perspective.reagraph.designer;

import com.inductiveautomation.ignition.common.licensing.LicenseState;
import com.inductiveautomation.ignition.designer.model.AbstractDesignerModuleHook;
import com.inductiveautomation.ignition.designer.model.DesignerContext;
import com.inductiveautomation.perspective.designer.DesignerComponentRegistry;
import com.inductiveautomation.perspective.designer.api.PerspectiveDesignerInterface;
import dev.perspective.reagraph.common.component.ReagraphComponent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Designer-scope entry point.
 *
 * Registers the Reagraph component descriptor with Perspective's Designer
 * registry so the component appears in the component palette and the property
 * editor knows about its schema.
 */
public class ReagraphDesignerHook extends AbstractDesignerModuleHook {

    private static final Logger log = LoggerFactory.getLogger(ReagraphDesignerHook.class);

    private DesignerContext context;
    private DesignerComponentRegistry registry;

    @Override
    public void startup(DesignerContext context, LicenseState activationState) {
        this.context = context;
        log.info("Reagraph Designer hook starting up.");
        init();
    }

    private void init() {
        // Get the Perspective designer interface to access its component registry
        PerspectiveDesignerInterface pdi = PerspectiveDesignerInterface.get(context);
        registry = pdi.getDesignerComponentRegistry();

        // Register our component — this makes it appear in the palette
        registry.registerComponent(ReagraphComponent.DESCRIPTOR);
        log.info("Registered ReagraphCanvas component with Designer palette.");
    }

    @Override
    public void shutdown() {
        log.info("Reagraph Designer hook shutting down.");
        if (registry != null) {
            registry.removeComponent(ReagraphComponent.COMPONENT_ID);
        }
    }
}
