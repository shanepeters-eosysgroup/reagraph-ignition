package dev.perspective.reagraph.gateway;

import com.inductiveautomation.ignition.common.licensing.LicenseState;
import com.inductiveautomation.ignition.gateway.model.AbstractGatewayModuleHook;
import com.inductiveautomation.ignition.gateway.model.GatewayContext;
import com.inductiveautomation.perspective.common.api.ComponentRegistry;
import com.inductiveautomation.perspective.gateway.api.PerspectiveContext;
import dev.perspective.reagraph.common.ReagraphComponents;
import dev.perspective.reagraph.common.component.ReagraphComponent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Optional;

public class ReagraphGatewayHook extends AbstractGatewayModuleHook {

    private static final Logger log = LoggerFactory.getLogger(ReagraphGatewayHook.class);

    private GatewayContext gatewayContext;
    private PerspectiveContext perspectiveContext;
    private ComponentRegistry componentRegistry;

    @Override
    public void setup(GatewayContext context) {
        this.gatewayContext = context;
        log.info("Reagraph Gateway hook setup complete.");
    }

    @Override
    public void startup(LicenseState activationState) {
        log.info("Reagraph Gateway hook startup() called.");
        try {
            this.perspectiveContext = PerspectiveContext.get(this.gatewayContext);
            this.componentRegistry = this.perspectiveContext.getComponentRegistry();

            if (this.componentRegistry != null) {
                this.componentRegistry.registerComponent(ReagraphComponent.DESCRIPTOR);
                log.info("ReagraphCanvas registered. Bundle served at: {}", ReagraphComponents.BUNDLE_URL);
            } else {
                log.error("ComponentRegistry was null - ReagraphCanvas will not be available.");
            }
        } catch (Exception e) {
            log.error("Failed to register ReagraphCanvas: {}", e.getMessage(), e);
        }
    }

    @Override
    public void shutdown() {
        log.info("Reagraph Gateway hook shutting down.");
        if (this.componentRegistry != null) {
            this.componentRegistry.removeComponent(ReagraphComponent.COMPONENT_ID);
        }
    }

    @Override
    public Optional<String> getMountedResourceFolder() {
        return Optional.of("mounted");
    }

    @Override
    public Optional<String> getMountPathAlias() {
        return Optional.of("reagraph-perspective");
    }

    // Must return true for unsigned/unlicensed dev modules, otherwise Ignition
    // withholds the license and startup() may not be called properly.
    @Override
    public boolean isFreeModule() {
        return true;
    }
}
