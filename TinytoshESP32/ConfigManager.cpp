#include "ConfigManager.h"

#include <Arduino.h>

#include "JsonSerializer.h"
#include "LogService.h"

ConfigManager::ConfigManager(const char* ns) : PREF_NAMESPACE(ns) {}

void ConfigManager::loadConfig(Config& config) {
  preferences.begin(PREF_NAMESPACE, true);
  String json = preferences.getString("cfg_json", "");
  preferences.end();

  if (json.length() > 0) {
      AppState tempState;
      tempState.config = config;
      if (JsonSerializer::parseConfig(json.c_str(), tempState)) {
          config = tempState.config;
          LogService::ok(TAG, "Configuration loaded from NVS");
      }
  } else {
      LogService::info(TAG, "No saved configuration found, legacy upgrade or fresh install");

      clearAllPreferences();
      
      saveConfig(config);
      
      LogService::ok(TAG, "Storage initialized with default configuration");
  }
}

void ConfigManager::saveConfig(const Config& config) {
  LogService::info(TAG, "Saving configuration to NVS");
  String json = JsonSerializer::buildConfigJson(config);
  
  preferences.begin(PREF_NAMESPACE, false);
  preferences.putString("cfg_json", json);
  preferences.end();
  LogService::ok(TAG, "Configuration saved");
}

void ConfigManager::clearAllPreferences() {
  preferences.begin(PREF_NAMESPACE, false);
  preferences.clear();
  preferences.end();
  LogService::ok(TAG, "All preferences cleared");
}