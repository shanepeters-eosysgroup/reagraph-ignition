package dev.perspective.reagraph.common;

import com.inductiveautomation.perspective.common.api.BrowserResource;
import java.util.Set;

public class ReagraphComponents {

    public static final String URL_ALIAS = "reagraph-perspective";

    // getMountPathAlias() returns URL_ALIAS, getMountedResourceFolder() returns "mounted"
    // so mounted/bundle.js in the gateway JAR is served at /res/reagraph-perspective/bundle.js
    public static final String BUNDLE_URL = "/res/" + URL_ALIAS + "/bundle.js";

    public static final Set<BrowserResource> BROWSER_RESOURCES = Set.of(
        new BrowserResource(
            "reagraph-perspective-js",
            BUNDLE_URL,
            BrowserResource.ResourceType.JS
        )
    );

    private ReagraphComponents() {}
}
