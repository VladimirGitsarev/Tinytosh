#include "CryptoService.h"

#include <ArduinoJson.h>

#include "HttpService.h"
#include "LogService.h"

bool CryptoService::fetchPrice(int id, CryptoData &data) {
    DynamicJsonDocument filter(256);
    filter[0]["name"] = true;
    filter[0]["symbol"] = true;
    filter[0]["price_usd"] = true;
    filter[0]["percent_change_24h"] = true;

    HttpRequest request(String(CRYPTO_API_URL) + "?id=" + String(id));
    request.filter = &filter;

    DynamicJsonDocument doc(512);
    if (!HttpService::getJson(TAG, request, doc)) return false;

    JsonObject obj = doc[0];
    if (obj.isNull() || obj["price_usd"].isNull()) {
        LogService::failed(TAG, "response missing 'price_usd' for ticker ID %d", id);
        return false;
    }

    data.name = obj["name"].as<String>();
    data.symbol = obj["symbol"].as<String>();
    data.price_usd = obj["price_usd"].as<float>();
    data.percent_change_24h = obj["percent_change_24h"].as<float>();

    LogService::ok(TAG, "%s (%s): $%.2f, 24h Change: %+.2f%%", data.name.c_str(), data.symbol.c_str(), data.price_usd, data.percent_change_24h);
    return true;
}
