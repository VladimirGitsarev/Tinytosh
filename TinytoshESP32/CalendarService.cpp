#include "CalendarService.h"

#include <ArduinoJson.h>
#include <time.h>

#include "HttpService.h"
#include "LogService.h"

CalendarService::CalendarService() {}

bool CalendarService::fetchHolidays(const String& countryCode, CalendarData& data) {
    if (countryCode == "") {
        LogService::failed(TAG, "no country code set");
        return false;
    }

    time_t now = time(nullptr);
    struct tm timeinfo;
    if (!localtime_r(&now, &timeinfo) || timeinfo.tm_year < 120) {
        LogService::failed(TAG, "time not synced yet, cannot determine the year");
        return false;
    }
    int currentYear = timeinfo.tm_year + 1900;

    HttpRequest request(String(API_BASE_URL) + String(currentYear) + "/" + countryCode);
    request.insecureTls = true;

    DynamicJsonDocument doc(8192);
    if (!HttpService::getJson(TAG, request, doc)) return false;

    JsonArray arr = doc.as<JsonArray>();
    if (arr.isNull()) {
        LogService::failed(TAG, "response is not a holiday list");
        return false;
    }

    data.count = 0;
    for (JsonObject v : arr) {
        if (data.count >= 30) break;

        data.items[data.count].date = v["date"].as<String>();
        data.items[data.count].name = v["name"].as<String>();
        data.count++;
    }

    data.last_fetch_year = currentYear;
    LogService::ok(TAG, "%d holidays for %s in %d", data.count, countryCode.c_str(), currentYear);
    return true;
}
