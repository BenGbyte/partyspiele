package de.partyspiele.app;

/* Eigener FileProvider nur für die heruntergeladene Update-APK, damit er nicht mit dem von Capacitor kollidiert */
public class ApkProvider extends androidx.core.content.FileProvider {}
