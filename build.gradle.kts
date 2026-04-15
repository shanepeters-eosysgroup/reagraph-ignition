plugins {
    alias(libs.plugins.ignition.module)
}

ignitionModule {
    name.set("Reagraph Perspective Component")
    fileName.set("reagraph-perspective-component")
    id.set("dev.perspective.reagraph")
    moduleVersion.set(project.version.toString())
    license.set("license.html")
    moduleDescription.set("Adds a reagraph WebGL graph visualization component to Ignition Perspective.")
    requiredIgnitionVersion.set("8.1.45")

    projectScopes.putAll(mapOf(
        ":common"   to "GD",
        ":gateway"  to "G",
        ":designer" to "D"
    ))

    moduleDependencies.put("com.inductiveautomation.perspective", "GD")

    // These are the critical entries — without them module.xml has no <hook> elements
    // and Ignition loads the JARs but never calls startup(), leaving the module "Loaded"
    hooks.putAll(mapOf(
        "dev.perspective.reagraph.gateway.ReagraphGatewayHook"  to "G",
        "dev.perspective.reagraph.designer.ReagraphDesignerHook" to "D"
    ))

    skipModlSigning.set(true)
}

subprojects {
    pluginManager.withPlugin("java") {
        extensions.configure<JavaPluginExtension> {
            sourceCompatibility = JavaVersion.VERSION_17
            targetCompatibility = JavaVersion.VERSION_17
            toolchain {
                languageVersion.set(JavaLanguageVersion.of(17))
            }
        }
        tasks.withType<JavaCompile>().configureEach {
            options.encoding = "UTF-8"
        }
    }
}

val deployHost: String by project
val deployPort: String by project
