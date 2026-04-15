import com.github.gradle.node.npm.task.NpmTask

plugins {
    id("com.github.node-gradle.node") version "7.0.1"
}

node {
    // Download Node automatically so no local Node install is required.
    // Set to false if you want to use the system Node/npm.
    download.set(false)
    version.set("20.11.0")
}

// ---------------------------------------------------------------------------
// The webpack output goes here; gateway/build.gradle.kts copies from here.
// ---------------------------------------------------------------------------
val bundleOutputDir = layout.buildDirectory.dir("generated-resources")

val installDependencies by tasks.registering(NpmTask::class) {
    args.set(listOf("install"))
    inputs.file("package.json")
    inputs.file("package-lock.json")
    outputs.dir("node_modules")
}

val buildBundle by tasks.registering(NpmTask::class) {
    dependsOn(installDependencies)
    args.set(listOf("run", "build"))

    // Tell Gradle what inputs/outputs this task uses for up-to-date checking.
    inputs.files(fileTree(".").matching {
        exclude("**/node_modules/**", "**/build/**", "**/.awcache/**")
    })
    outputs.dir(bundleOutputDir)
}

// Expose a "build" lifecycle task that the gateway project can depend on.
tasks.named("build") {
    dependsOn(buildBundle)
}
