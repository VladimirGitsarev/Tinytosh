#include "HttpService.h"

#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <memory>

#include "LogService.h"

String HttpService::lastErrorText;

bool HttpService::getJson(const char* tag, const HttpRequest& request, JsonDocument& doc) {
    lastErrorText = "";
    LogService::info(tag, "%s %s", request.method, request.url.c_str());
    if (request.body.length() > 0) LogService::info(tag, "Request body: %s", request.body.c_str());

    std::unique_ptr<WiFiClientSecure> secureClient;
    HTTPClient http;
    http.setReuse(false);
    if (request.stream) http.useHTTP10(true);

    bool begun;
    if (request.insecureTls) {
        secureClient.reset(new WiFiClientSecure());
        secureClient->setInsecure();
        begun = http.begin(*secureClient, request.url);
    } else {
        begun = http.begin(request.url);
    }
    if (!begun) {
        lastErrorText = "Invalid URL";
        LogService::failed(tag, "invalid URL");
        return false;
    }

    http.setConnectTimeout(request.timeoutMs);
    http.setTimeout(request.timeoutMs);
    if (request.userAgent) http.setUserAgent(request.userAgent);
    if (request.contentType) http.addHeader("Content-Type", request.contentType);
    if (request.accept) http.addHeader("Accept", request.accept);
    if (request.referer) http.addHeader("Referer", request.referer);

    unsigned long startMs = millis();
    int code = (strcmp(request.method, "POST") == 0) ? http.POST(request.body) : http.GET();

    if (code != HTTP_CODE_OK) {
        lastErrorText = "HTTP " + String(code) + describeCode(code);
        String detail = lastErrorText + " after " + String(millis() - startMs) + " ms";
        if (code > 0) {
            String body = http.getString();
            body.trim();
            if (body.length() > MAX_LOGGED_BODY_CHARS) body = body.substring(0, MAX_LOGGED_BODY_CHARS) + "...";
            if (body.length() > 0) detail += ", body: " + body;
        }
        http.end();
        LogService::failed(tag, "%s", detail.c_str());
        return false;
    }

    DeserializationError error;
    if (request.stream) {
        LogService::info(tag, "HTTP %d in %lu ms, parsing stream", code, millis() - startMs);
        error = request.filter
            ? deserializeJson(doc, http.getStream(), DeserializationOption::Filter(*request.filter))
            : deserializeJson(doc, http.getStream());
    } else {
        String payload = http.getString();
        LogService::info(tag, "HTTP %d in %lu ms, %u bytes", code, millis() - startMs, payload.length());
        error = request.filter
            ? deserializeJson(doc, payload, DeserializationOption::Filter(*request.filter))
            : deserializeJson(doc, payload);
    }
    http.end();

    if (error) {
        lastErrorText = "JSON parse error: " + String(error.c_str());
        LogService::failed(tag, "JSON parse error: %s", error.c_str());
        return false;
    }
    return true;
}

String HttpService::describeCode(int code) {
    if (code < 0) return " (" + HTTPClient::errorToString(code) + ")";

    switch (code) {
        case 400: return " (Bad Request)";
        case 401: return " (Unauthorized)";
        case 402: return " (Payment Required)";
        case 403: return " (Forbidden)";
        case 404: return " (Not Found)";
        case 408: return " (Request Timeout)";
        case 429: return " (Too Many Requests)";
        case 500: return " (Internal Server Error)";
        case 502: return " (Bad Gateway)";
        case 503: return " (Service Unavailable)";
        case 504: return " (Gateway Timeout)";
        default:  return "";
    }
}
