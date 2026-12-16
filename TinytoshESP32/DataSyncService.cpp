#include "DataSyncService.h"

#include <Arduino.h>
#include <time.h>
#include <WiFi.h>

#include "AirQualityService.h"
#include "CalendarService.h"
#include "ConfigManager.h"
#include "CryptoService.h"
#include "CurrencyService.h"
#include "DaylightService.h"
#include "DisplayService.h"
#include "FlightService.h"
#include "HttpService.h"
#include "IssService.h"
#include "LogService.h"
#include "MoonService.h"
#include "PopulationService.h"
#include "StockService.h"
#include "TimeService.h"
#include "WeatherService.h"

extern ConfigManager configManager;
extern DisplayService displayService;
extern TimeService timeService;
extern CalendarService calendarService;
extern WeatherService weatherService;
extern AirQualityService airQualityService;
extern DaylightService daylightService;
extern MoonService moonService;
extern IssService issService;
extern FlightService flightService;
extern PopulationService populationService;
extern StockService stockService;
extern CryptoService cryptoService;
extern CurrencyService currencyService;

bool DataSyncService::isEnabled(ScreenType screen, const Config& config) {
    switch (screen) {
        case SCREEN_CALENDAR:    return config.show_calendar && config.calendar_show_holidays;
        case SCREEN_WEATHER:     return config.show_weather;
        case SCREEN_AIR_QUALITY: return config.show_aqi;
        case SCREEN_DAYLIGHT:    return config.show_daylight;
        case SCREEN_MOON:        return config.show_moon;
        case SCREEN_ISS:         return config.show_iss;
        case SCREEN_FLIGHT:      return config.show_flight;
        case SCREEN_POPULATION:  return config.show_population;
        case SCREEN_STOCK:       return config.show_stock;
        case SCREEN_CRYPTO:      return config.show_crypto;
        case SCREEN_CURRENCY:    return config.show_currency;
        default:                 return false;
    }
}

bool DataSyncService::isDailyScreen(ScreenType screen) {
    return screen == SCREEN_CALENDAR || screen == SCREEN_DAYLIGHT || screen == SCREEN_MOON || screen == SCREEN_POPULATION;
}

bool DataSyncService::isDayChanged(ScreenType screen, const AppState& state) {
    time_t now = time(nullptr);
    struct tm timeinfo;
    localtime_r(&now, &timeinfo);

    switch (screen) {
        case SCREEN_CALENDAR:   return state.calendar.last_fetch_year != timeinfo.tm_year + 1900;
        case SCREEN_DAYLIGHT:   return state.daylight.last_fetch_yday != timeinfo.tm_yday;
        case SCREEN_MOON:       return state.moon.last_fetch_yday != timeinfo.tm_yday;
        case SCREEN_POPULATION: return state.population.last_fetch_yday != timeinfo.tm_yday;
        default:                return false;
    }
}

unsigned long DataSyncService::retryDelayMs(uint8_t failures, unsigned long capMs) {
    uint8_t shift = min<uint8_t>(failures - 1, MAX_RETRY_SHIFT);
    unsigned long delayMs = RETRY_BASE_MS << shift;
    return min(delayMs, capMs);
}

unsigned long DataSyncService::getIntervalMs(ScreenType screen, const Config& config, bool nightModeLatched) const {
    int customMin = 0;
    switch (screen) {
        case SCREEN_WEATHER:     customMin = config.custom_weather_int_min; break;
        case SCREEN_AIR_QUALITY: customMin = config.custom_aqi_int_min; break;
        case SCREEN_ISS:         customMin = config.custom_iss_int_min; break;
        case SCREEN_FLIGHT:      customMin = config.custom_flight_int_min; break;
        case SCREEN_STOCK:       customMin = config.custom_stock_int_min; break;
        case SCREEN_CRYPTO:      customMin = config.custom_crypto_int_min; break;
        case SCREEN_CURRENCY:    customMin = config.custom_currency_int_min; break;
        default: break;
    }

    unsigned long minutes = (customMin > 0) ? customMin : config.refresh_interval_min;
    unsigned long multiplier = nightModeLatched ? NIGHT_INTERVAL_MULTIPLIER : 1;
    return minutes * 60000UL * multiplier;
}

bool DataSyncService::isDue(ScreenType screen, const AppState& state, bool nightModeLatched) const {
    if (!isEnabled(screen, state.config)) return false;

    const FetchTracker& t = state.sync.screens[screen];
    unsigned long sinceLastAttempt = millis() - t.lastAttempt;

    if (isDailyScreen(screen)) {
        if (!isDayChanged(screen, state)) return false;
        if (t.failures == 0) return true;
        return sinceLastAttempt > retryDelayMs(t.failures, DAILY_RETRY_CAP_MS);
    }

    unsigned long intervalMs = getIntervalMs(screen, state.config, nightModeLatched);
    unsigned long waitMs = (t.failures == 0) ? intervalMs : retryDelayMs(t.failures, intervalMs);
    return sinceLastAttempt > waitMs;
}

void DataSyncService::recordAttempt(FetchTracker& tracker, bool ok, const String& error) {
    tracker.lastAttempt = millis();

    if (ok) {
        tracker.lastSuccess = tracker.lastAttempt;
        tracker.failures = 0;
        tracker.retryDelayMs = 0;
        tracker.lastError[0] = '\0';
        return;
    }

    if (tracker.failures < 255) tracker.failures++;
    strlcpy(tracker.lastError, error.length() > 0 ? error.c_str() : FALLBACK_ERROR, sizeof(tracker.lastError));
}

void DataSyncService::recordResult(ScreenType screen, bool ok, const String& error, AppState& state, bool nightModeLatched) {
    FetchTracker& t = state.sync.screens[screen];
    recordAttempt(t, ok, error);
    if (ok) return;

    unsigned long capMs = isDailyScreen(screen) ? DAILY_RETRY_CAP_MS : getIntervalMs(screen, state.config, nightModeLatched);
    t.retryDelayMs = retryDelayMs(t.failures, capMs);
    LogService::failed(TAG, "%s fetch failed (%d in a row), next retry in %lu s", SCREEN_NAMES[screen], t.failures, t.retryDelayMs / 1000);
}

void __attribute__((noinline)) DataSyncService::clearScreenData(ScreenType screen, AppState& state, const bool* failedEntries) {
    switch (screen) {
        case SCREEN_CALENDAR:    state.calendar = CalendarData(); break;
        case SCREEN_WEATHER:     state.weather = WeatherData(); break;
        case SCREEN_AIR_QUALITY: state.aqi = AirQualityData(); break;
        case SCREEN_DAYLIGHT:    state.daylight = DaylightData(); break;
        case SCREEN_MOON:        state.moon = MoonData(); break;
        case SCREEN_ISS:         state.iss = IssData(); break;
        case SCREEN_FLIGHT:      state.flight = FlightData(); break;
        case SCREEN_POPULATION:  state.population = PopulationData(); break;
        case SCREEN_STOCK:
            for (int i = 0; i < MAX_MULTI_ENTRIES; i++) if (failedEntries[i]) state.stocks[i] = StockData();
            break;
        case SCREEN_CRYPTO:
            for (int i = 0; i < MAX_MULTI_ENTRIES; i++) if (failedEntries[i]) state.cryptos[i] = CryptoData();
            break;
        case SCREEN_CURRENCY:
            for (int i = 0; i < MAX_MULTI_ENTRIES; i++) if (failedEntries[i]) state.currencies[i] = CurrencyData();
            break;
        default: break;
    }
}

void DataSyncService::fetchScreen(ScreenType screen, AppState& state, bool fullSync, bool nightModeLatched) {
    Config& config = state.config;
    bool ok = true;
    bool failedEntries[MAX_MULTI_ENTRIES] = {};
    String error;
    HttpService::clearLastError();

    switch (screen) {
        case SCREEN_CALENDAR:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Calendar...", "\n", "Country:", config.country}, true);
            ok = calendarService.fetchHolidays(config.country_code, state.calendar);
            break;

        case SCREEN_WEATHER:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Weather...", "\n", "Location:", config.city}, true);
            ok = weatherService.fetchWeather(config, state.weather, TimeService::getCurrentTime(config.time_format));
            break;

        case SCREEN_AIR_QUALITY:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating AQI...", "\n", "Location:", config.city}, true);
            ok = airQualityService.fetchAirQuality(config, state.aqi);
            break;

        case SCREEN_DAYLIGHT:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Daylight...", "\n", "Location:", config.city}, true);
            ok = daylightService.fetchDaylight(config, state.daylight);
            break;

        case SCREEN_MOON:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Moon...", "\n", "Location:", config.city}, true);
            ok = moonService.fetchMoon(config, state.moon);
            break;

        case SCREEN_ISS:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating ISS...", "\n", "Tracking:", "Space Station"}, true);
            ok = issService.fetchIss(config, state.iss, fullSync);
            break;

        case SCREEN_FLIGHT:
            if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Flights...", "\n", "Radius:", String(config.flight_radius_nm) + " nm"}, true);
            ok = flightService.fetchFlights(config, state.flight);
            break;

        case SCREEN_POPULATION:
            if (fullSync) {
                String popLoc = (config.pop_show_world && config.pop_show_country && config.country_code != "") ? ("World + " + config.country_code) : (config.pop_show_world ? "World" : config.country_code);
                displayService.showOLEDStatus({"\n", "\n", "Updating Populace...", "\n", "Location:", popLoc}, true);
            }
            ok = populationService.fetchPopulation(config, state.population);
            break;

        case SCREEN_STOCK:
            for (int i = 0; i < config.stock_count; i++) {
                if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Stocks...", "\n", "Stock:", config.stock_symbols[i]}, true);
                if (!stockService.fetchStock(config.stock_symbols[i], state.stocks[i])) {
                    if (error.length() == 0) error = HttpService::lastError();
                    failedEntries[i] = true;
                    ok = false;
                }
            }
            break;

        case SCREEN_CRYPTO:
            for (int i = 0; i < config.crypto_count; i++) {
                if (fullSync) displayService.showOLEDStatus({"\n", "\n", "Updating Crypto...", "\n", "Ticker ID:", String(config.crypto_ids[i])}, true);
                if (!cryptoService.fetchPrice(config.crypto_ids[i], state.cryptos[i])) {
                    if (error.length() == 0) error = HttpService::lastError();
                    failedEntries[i] = true;
                    ok = false;
                }
            }
            break;

        case SCREEN_CURRENCY:
            for (int i = 0; i < config.currency_count; i++) {
                if (fullSync) {
                    String baseUpper = String(config.currency_bases[i]);
                    baseUpper.toUpperCase();
                    String targetUpper = String(config.currency_targets[i]);
                    targetUpper.toUpperCase();
                    displayService.showOLEDStatus({"\n", "\n", "Updating Currency...", "\n", "Currencies:", baseUpper + " -> " + targetUpper}, true);
                }
                if (!currencyService.fetchRate(config.currency_bases[i], config.currency_targets[i], state.currencies[i])) {
                    if (error.length() == 0) error = HttpService::lastError();
                    failedEntries[i] = true;
                    ok = false;
                }
            }
            break;

        default:
            return;
    }

    if (!ok && error.length() == 0) error = HttpService::lastError();
    recordResult(screen, ok, error, state, nightModeLatched);

    uint8_t failures = state.sync.screens[screen].failures;
    if (!ok && failures >= FAILURES_BEFORE_CLEAR) {
        if (failures == FAILURES_BEFORE_CLEAR) LogService::info(TAG, "%s failed %d times in a row, showing No Data until it recovers", SCREEN_NAMES[screen], failures);
        clearScreenData(screen, state, failedEntries);
    }
}

void DataSyncService::runFullSync(AppState& state) {
    Config& config = state.config;

    // 1. Location Detection
    if (config.auto_detect) {
        displayService.showOLEDStatus({"\n", "\n", "Detecting Location...", "\n", "Please wait..."}, true);
        HttpService::clearLastError();
        bool ok = timeService.fetchLocationData(config);
        recordAttempt(state.sync.location, ok, HttpService::lastError());
    }

    // 2. Sync Time (Depends on Location/Timezone)
    displayService.showOLEDStatus({"\n", "\n", "Syncing Time...", "\n", "Timezone:", config.timezone}, true);
    timeService.syncNTP(config.timezone);

    // 3. Fetch Screens Data
    for (ScreenType screen : SYNCED_SCREENS) {
        if (!isEnabled(screen, config)) continue;
        if (isDailyScreen(screen) && !isDayChanged(screen, state)) continue;
        fetchScreen(screen, state, true, false);
    }

    displayService.showOLEDStatus({"\n", "\n", "Data Updated", "\n", "\n", "Tinytosh is Ready", "\n", "\n", "Welcome!"}, true);

    // 4. Save Everything
    configManager.saveConfig(config);
}

void DataSyncService::maybeStartBackgroundSync(AppState& state, bool nightModeLatched) {
    bool anyScreenDue = false;
    for (ScreenType screen : SYNCED_SCREENS) {
        if (isDue(screen, state, nightModeLatched)) {
            anyScreenDue = true;
            break;
        }
    }

    if (!anyScreenDue) return;

    if (lastFailedAttempt != 0 && (millis() - lastFailedAttempt) < RETRY_BACKOFF_MS) return;

    if (!isBackgroundSyncRunning) {
        isBackgroundSyncRunning = true;
        activeState = &state;
        activeNightModeLatched = nightModeLatched;

        LogService::info(TAG, "Spawning background data update task");
        xTaskCreate(
            backgroundSyncTaskTrampoline,
            "BgUpdateTask",
            8192,
            this,
            1,
            &backgroundSyncTaskHandle
        );
    }

}

void DataSyncService::backgroundSyncTaskTrampoline(void* parameter) {
    static_cast<DataSyncService*>(parameter)->runBackgroundSyncBody();
}

void DataSyncService::runBackgroundSyncBody() {
    LogService::info(TAG, "Background update started");

    if (WiFi.status() != WL_CONNECTED) {
        LogService::failed(TAG, "WiFi offline, next retry in %lu s", RETRY_BACKOFF_MS / 1000);
        lastFailedAttempt = millis();
        isBackgroundSyncRunning = false;
        backgroundSyncTaskHandle = NULL;
        vTaskDelete(NULL);
        return;
    }

    AppState& state = *activeState;

    for (ScreenType screen : SYNCED_SCREENS) {
        if (isDue(screen, state, activeNightModeLatched)) fetchScreen(screen, state, false, activeNightModeLatched);
    }

    lastFailedAttempt = 0;

    LogService::info(TAG, "Background update complete");
    isBackgroundSyncRunning = false;
    backgroundSyncTaskHandle = NULL;
    vTaskDelete(NULL);
}
