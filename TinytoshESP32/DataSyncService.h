#ifndef DATA_SYNC_SERVICE_H
#define DATA_SYNC_SERVICE_H

#include "structs.h"

class DataSyncService {
public:
    static const uint8_t FAILURES_BEFORE_CLEAR = 3;

    static bool isEnabled(ScreenType screen, const Config& config);

    void runFullSync(AppState& state);
    void maybeStartBackgroundSync(AppState& state, bool nightModeLatched);

private:
    static constexpr const char* TAG = "DataSync";
    static constexpr const char* FALLBACK_ERROR = "Failed, see Device Logs";

    static const int NIGHT_INTERVAL_MULTIPLIER = 10;
    static const unsigned long RETRY_BACKOFF_MS = 30000;
    static const unsigned long RETRY_BASE_MS = 60000;
    static const unsigned long DAILY_RETRY_CAP_MS = 3600000;
    static const uint8_t MAX_RETRY_SHIFT = 10;

    static constexpr ScreenType SYNCED_SCREENS[] = {
        SCREEN_CALENDAR, SCREEN_WEATHER, SCREEN_AIR_QUALITY, SCREEN_DAYLIGHT, SCREEN_MOON, SCREEN_ISS,
        SCREEN_FLIGHT, SCREEN_POPULATION, SCREEN_STOCK, SCREEN_CRYPTO, SCREEN_CURRENCY
    };

    bool isBackgroundSyncRunning = false;
    TaskHandle_t backgroundSyncTaskHandle = NULL;
    AppState* activeState = nullptr;
    bool activeNightModeLatched = false;
    unsigned long lastFailedAttempt = 0;

    static bool isDailyScreen(ScreenType screen);
    static bool isDayChanged(ScreenType screen, const AppState& state);
    static unsigned long retryDelayMs(uint8_t failures, unsigned long capMs);
    unsigned long getIntervalMs(ScreenType screen, const Config& config, bool nightModeLatched) const;

    bool isDue(ScreenType screen, const AppState& state, bool nightModeLatched) const;
    void fetchScreen(ScreenType screen, AppState& state, bool fullSync, bool nightModeLatched);
    void clearScreenData(ScreenType screen, AppState& state, const bool* failedEntries);
    static void recordAttempt(FetchTracker& tracker, bool ok, const String& error);
    void recordResult(ScreenType screen, bool ok, const String& error, AppState& state, bool nightModeLatched);

    static void backgroundSyncTaskTrampoline(void* parameter);
    void runBackgroundSyncBody();
};

#endif
