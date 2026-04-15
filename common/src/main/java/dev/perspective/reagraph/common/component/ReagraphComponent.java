package dev.perspective.reagraph.common.component;

import com.inductiveautomation.perspective.common.api.ComponentDescriptor;
import com.inductiveautomation.perspective.common.api.ComponentDescriptorImpl;
import com.inductiveautomation.ignition.common.jsonschema.JsonSchema;
import dev.perspective.reagraph.common.Constants;
import dev.perspective.reagraph.common.ReagraphComponents;

import java.io.InputStream;

public class ReagraphComponent {

    public static final String COMPONENT_ID = "dev.perspective.reagraph.canvas";

    private static final String COMPONENT_NAME         = "Reagraph Canvas";
    private static final String COMPONENT_DESCRIPTION  =
        "WebGL graph visualization powered by reagraph. "
        + "Bind nodes and edges from a script or tag to render interactive network graphs.";
    private static final String COMPONENT_DEFAULT_NAME = "reagraphCanvas";

    public static final ComponentDescriptor DESCRIPTOR = ComponentDescriptorImpl
            .ComponentBuilder.newBuilder()
            .setPaletteCategory(Constants.COMPONENT_CATEGORY)
            .setId(COMPONENT_ID)
            .setModuleId(Constants.MODULE_ID)
            .setSchema(schemaFromResource("/props/reagraph-canvas.props.json"))
            .addPaletteEntry(
                "",
                COMPONENT_NAME,
                COMPONENT_DESCRIPTION,
                null,  // thumbnail - add in Phase 6
                null
            )
            .setName(COMPONENT_NAME)
            .setDefaultMetaName(COMPONENT_DEFAULT_NAME)
            .setResources(ReagraphComponents.BROWSER_RESOURCES)
            .build();

    private static JsonSchema schemaFromResource(String path) {
        InputStream inputStream = ReagraphComponent.class.getResourceAsStream(path);
        if (inputStream == null) {
            throw new IllegalStateException("Component schema not found on classpath: " + path);
        }
        return JsonSchema.parse(inputStream);
    }

    private ReagraphComponent() {}
}
