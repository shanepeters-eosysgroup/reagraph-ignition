plugins {
    `java-library`
}

val webProject = project(":web")

dependencies {
    compileOnly(libs.ignition.common)
    compileOnly(libs.ignition.gateway.api)
    compileOnly(libs.ignition.perspective.common)
    compileOnly(libs.ignition.perspective.gateway)
    compileOnly(libs.google.guava)

    implementation(project(":common"))
}

tasks.named("processResources") {
    dependsOn(webProject.tasks.named("build"))

    doLast {
        val webBuildDir = webProject.layout.buildDirectory.dir("generated-resources").get().asFile
        // Copy directly into mounted/ (not mounted/js/) so the file is served at
        // /res/reagraph-perspective/bundle.js — matching ReagraphComponents.BUNDLE_URL
        val destDir = layout.buildDirectory.dir("resources/main/mounted").get().asFile
        destDir.mkdirs()
        webBuildDir.walkTopDown()
            .filter { it.isFile && it.name.endsWith(".js") }
            .forEach { jsFile ->
                jsFile.copyTo(File(destDir, jsFile.name), overwrite = true)
                logger.lifecycle("Copied web resource: ${jsFile.name} -> $destDir")
            }
    }
}
