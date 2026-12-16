#include "DaylightService.h"

#include <ArduinoJson.h>
#include <time.h>

#include "HttpService.h"
#include "LogService.h"
#include "TimeService.h"

DaylightService::DaylightService() {}

bool DaylightService::fetchDaylight(const Config& config, DaylightData& data) {
  String url = String(DAYLIGHT_API_BASE) + "?lat=" + String(config.latitude, 4) + "&lng=" + String(config.longitude, 4) + "&tzid=" + config.timezone;

  DynamicJsonDocument doc(1024);
  if (!HttpService::getJson(TAG, HttpRequest(url), doc)) return false;

  if (doc["status"] != "OK") {
    LogService::failed(TAG, "API status '%s'", doc["status"].as<String>().c_str());
    return false;
  }

  JsonObject results = doc["results"];
  data.sunrise_mins = TimeService::parseTimeToMinsFromMidnight(results["sunrise"].as<String>());
  data.sunset_mins = TimeService::parseTimeToMinsFromMidnight(results["sunset"].as<String>());
  data.noon_mins = TimeService::parseTimeToMinsFromMidnight(results["solar_noon"].as<String>());
  data.length_mins = TimeService::parseDurationToMins(results["day_length"].as<String>());

  time_t now = time(nullptr);
  struct tm timeinfo;
  localtime_r(&now, &timeinfo);
  data.last_fetch_yday = timeinfo.tm_yday;

  LogService::ok(TAG, "Sunrise: %d m, Sunset: %d m, Noon: %d m, Length: %d m", data.sunrise_mins, data.sunset_mins, data.noon_mins, data.length_mins);
  return true;
}
