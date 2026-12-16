#include "StockService.h"

#include <ArduinoJson.h>

#include "HttpService.h"
#include "LogService.h"

bool StockService::fetchStock(const String& symbol, StockData &data) {
    String safeSymbol = symbol;
    safeSymbol.toUpperCase();
    safeSymbol.trim();

    DynamicJsonDocument filter(256);
    filter["chart"]["result"][0]["meta"]["symbol"] = true;
    filter["chart"]["result"][0]["meta"]["shortName"] = true;
    filter["chart"]["result"][0]["meta"]["regularMarketPrice"] = true;
    filter["chart"]["result"][0]["meta"]["chartPreviousClose"] = true;

    const int endpointCount = sizeof(STOCK_API_URLS) / sizeof(STOCK_API_URLS[0]);
    for (int i = 0; i < endpointCount; i++) {
        if (i > 0) LogService::info(TAG, "Trying fallback endpoint %d/%d for %s", i + 1, endpointCount, safeSymbol.c_str());

        HttpRequest request(String(STOCK_API_URLS[i]) + safeSymbol);
        request.insecureTls = true;
        request.filter = &filter;

        DynamicJsonDocument doc(1024);
        if (!HttpService::getJson(TAG, request, doc)) continue;

        JsonObject meta = doc["chart"]["result"][0]["meta"];
        if (meta.isNull() || meta["regularMarketPrice"].isNull()) {
            LogService::failed(TAG, "response missing 'chart.result[0].meta.regularMarketPrice' for %s", safeSymbol.c_str());
            continue;
        }

        data.symbol = safeSymbol;
        data.name = meta.containsKey("shortName") ? meta["shortName"].as<String>() : safeSymbol;
        data.price = meta["regularMarketPrice"].as<float>();
        data.previous_close = meta["chartPreviousClose"].as<float>();
        data.percent_change = (data.previous_close > 0) ? ((data.price - data.previous_close) / data.previous_close) * 100.0 : 0.0;

        LogService::ok(TAG, "%s (%s): $%.2f, Change: %+.2f%%", data.symbol.c_str(), data.name.c_str(), data.price, data.percent_change);
        return true;
    }

    LogService::failed(TAG, "all %d endpoints failed for %s", endpointCount, safeSymbol.c_str());
    return false;
}
