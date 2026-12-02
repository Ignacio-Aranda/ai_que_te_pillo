import java.io.FileInputStream
import java.util.Properties

// Firma de publicación con la clave del grupo (P3.3). El almacén
// (claves-grupo.jks) y su contraseña (claves.properties) están en la raíz del
// proyecto, fuera de git; su custodia se describe en el documento de diseño.
val propsClaves = Properties().apply {
    val fichero = rootProject.file("claves.properties")
    if (fichero.exists()) load(FileInputStream(fichero))
}

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    id("com.google.devtools.ksp") version "2.2.10-2.0.2"
    kotlin("plugin.serialization") version "2.2.10"
}

android {
    namespace = "es.uma.aiquetepillo"
    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = "es.uma.aiquetepillo"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        create("publicacion") {
            storeFile = rootProject.file(propsClaves.getProperty("almacen") ?: "claves-grupo.jks")
            storePassword = propsClaves.getProperty("clave_almacen")
            keyAlias = propsClaves.getProperty("alias")
            keyPassword = propsClaves.getProperty("clave_alias")
        }
    }

    buildTypes {
        release {
            // Sin claves.properties (un clon recién hecho) la variante de
            // publicación se construye igual, pero sin firmar.
            if (rootProject.file("claves.properties").exists()) {
                signingConfig = signingConfigs.getByName("publicacion")
            }

            // Reducción y ofuscación (R8). Con AGP 9.2.1 se usa el DSL clásico:
            // el bloque optimization exige la opción experimental
            // android.r8.gradual.support. Las reglas propias, con su motivo,
            // están en proguard-rules.pro.
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    buildFeatures {
        compose = true
        buildConfig = true  // BuildConfig.DEBUG: registros solo en depuración
    }
}

dependencies {
    implementation(libs.room.runtime)
    implementation(libs.room.ktx)
    ksp(libs.room.compiler)
    implementation(libs.retrofit)
    implementation(libs.retrofit.kotlinx)
    implementation(libs.okhttp)
    implementation(libs.kotlinx.serialization)
    implementation(libs.lifecycle.viewmodel.compose)
    implementation(libs.navigation.compose)
    implementation(libs.biometric)
    implementation(libs.fragment.ktx)
    implementation(libs.camera.core)
    implementation(libs.camera.camera2)
    implementation(libs.camera.lifecycle)
    implementation(libs.camera.view)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    testImplementation(libs.junit)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(libs.androidx.junit)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    debugImplementation(libs.androidx.compose.ui.tooling)
}