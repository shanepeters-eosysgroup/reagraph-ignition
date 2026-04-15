plugins {
    `java-library`
}

dependencies {
    compileOnly(libs.ignition.common)
    compileOnly(libs.ignition.designer.api)
    compileOnly(libs.ignition.perspective.common)
    compileOnly(libs.ignition.perspective.designer)
    compileOnly(libs.google.guava)

    // Pull in our shared descriptor and constants
    implementation(project(":common"))
}
