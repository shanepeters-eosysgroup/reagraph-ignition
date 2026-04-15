pluginManagement {
    repositories {
        gradlePluginPortal()
        maven { url = uri("https://nexus.inductiveautomation.com/repository/public") }
    }
}

dependencyResolutionManagement {
    repositories {
        mavenCentral()
        maven { url = uri("https://nexus.inductiveautomation.com/repository/public") }
    }
}

rootProject.name = "reagraph-perspective-module"

include(":common")
include(":designer")
include(":gateway")
include(":web")
