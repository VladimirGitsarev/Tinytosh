#include "CurrencyService.h"

#include <ArduinoJson.h>

#include "HttpService.h"
#include "LogService.h"

bool CurrencyService::fetchRate(const String& base, const String& target, CurrencyData &data) {
    String safeBase = base;
    safeBase.toLowerCase();
    safeBase.trim();

    String safeTarget = target;
    safeTarget.toLowerCase();
    safeTarget.trim();

    DynamicJsonDocument filter(256);
    filter["date"] = true;
    filter[safeBase.c_str()][safeTarget.c_str()] = true;

    const int endpointCount = sizeof(CURRENCY_API_URLS) / sizeof(CURRENCY_API_URLS[0]);
    for (int i = 0; i < endpointCount; i++) {
        if (i > 0) LogService::info(TAG, "Trying fallback endpoint %d/%d for %s -> %s", i + 1, endpointCount, safeBase.c_str(), safeTarget.c_str());

        HttpRequest request(String(CURRENCY_API_URLS[i]) + safeBase + ".min.json");
        request.filter = &filter;

        DynamicJsonDocument doc(1024);
        if (!HttpService::getJson(TAG, request, doc)) continue;

        if (!doc.containsKey("date") || doc[safeBase][safeTarget].isNull()) {
            LogService::failed(TAG, "response missing 'date' or '%s.%s'", safeBase.c_str(), safeTarget.c_str());
            continue;
        }

        data.base = safeBase;
        data.base.toUpperCase();
        data.target = safeTarget;
        data.target.toUpperCase();
        data.date = doc["date"].as<String>();
        data.rate = doc[safeBase][safeTarget].as<float>();

        LogService::ok(TAG, "%s -> %s = %.6f (Date: %s)", data.base.c_str(), data.target.c_str(), data.rate, data.date.c_str());
        return true;
    }

    LogService::failed(TAG, "all %d endpoints failed for %s -> %s", endpointCount, safeBase.c_str(), safeTarget.c_str());
    return false;
}
