#ifndef CONFIG_MANAGER_H
#define CONFIG_MANAGER_H

#include <Preferences.h>

#include "structs.h"

class ConfigManager {
public:
    ConfigManager(const char* ns);
    void loadConfig(Config& config);
    void saveConfig(const Config& config);
    void clearAllPreferences();

private:
    static constexpr const char* TAG = "ConfigManager";

    const char* PREF_NAMESPACE;
    Preferences preferences;
};

#endif