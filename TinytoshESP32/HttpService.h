#ifndef HTTP_SERVICE_H
#define HTTP_SERVICE_H

#include <Arduino.h>
#include <ArduinoJson.h>

struct HttpRequest {
    static const int DEFAULT_TIMEOUT_MS = 5000;

    String url;
    const char* method = "GET";
    String body = "";
    const char* contentType = nullptr;
    const char* accept = nullptr;
    const char* referer = nullptr;
    const char* userAgent = nullptr;
    bool insecureTls = false;
    bool stream = false;
    JsonDocument* filter = nullptr;
    int timeoutMs = DEFAULT_TIMEOUT_MS;

    explicit HttpRequest(const String& url) : url(url) {}
};

class HttpService {
public:
    static bool getJson(const char* tag, const HttpRequest& request, JsonDocument& doc);
    static String lastError() { return lastErrorText; }
    static void clearLastError() { lastErrorText = ""; }

private:
    static const size_t MAX_LOGGED_BODY_CHARS = 200;

    static String lastErrorText;

    static String describeCode(int code);
};

#endif
