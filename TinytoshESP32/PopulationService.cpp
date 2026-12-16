#include "PopulationService.h"

#include <ArduinoJson.h>
#include <time.h>

#include "HttpService.h"
#include "LogService.h"

PopulationService::PopulationService() {}

bool PopulationService::fetchIndicator(String countryCode, String indicator, long long &valInt, double &valFloat, int &year) {
    String url = String(POPULATION_API_BASE) + countryCode + "/indicator/" + indicator + "?format=json&mrnev=1";

    DynamicJsonDocument doc(2048);
    if (!HttpService::getJson(TAG, HttpRequest(url), doc)) return false;

    JsonObject dataObj = doc[1][0];
    if (dataObj.isNull() || dataObj["value"].isNull()) {
        LogService::failed(TAG, "response has no value for %s / %s", countryCode.c_str(), indicator.c_str());
        return false;
    }

    if (indicator == "SP.POP.TOTL") {
        valInt = dataObj["value"].as<long long>();
    } else {
        valFloat = dataObj["value"].as<double>();
    }
    year = dataObj["date"].as<int>();
    return true;
}


bool PopulationService::fetchPopulation(const Config& config, PopulationData& data) {
    bool anySuccess = false;
    
    if (config.pop_show_world) {
        long long pop = 0; double growth = 0.0; int year = 0;
        
        if (fetchIndicator("WLD", "SP.POP.TOTL", pop, growth, year)) {
            data.world_pop_base = pop;
            data.world_year = year;
            anySuccess = true;
        }
        if (fetchIndicator("WLD", "SP.POP.GROW", pop, growth, year)) {
            data.world_growth = growth;
        }
    }
    
    if (config.pop_show_country && config.country_code != "") {
        long long pop = 0; double growth = 0.0; int year = 0;
        
        if (fetchIndicator(config.country_code, "SP.POP.TOTL", pop, growth, year)) {
            data.country_pop_base = pop;
            data.country_year = year;
            anySuccess = true;
        }
        if (fetchIndicator(config.country_code, "SP.POP.GROW", pop, growth, year)) {
            data.country_growth = growth;
        }
    }
    
    if (anySuccess) {
        time_t now = time(nullptr);
        struct tm timeinfo;
        localtime_r(&now, &timeinfo);
        data.last_fetch_yday = timeinfo.tm_yday;
        
        LogService::ok(TAG, "World: %lld (%.2f%%), Country: %lld (%.2f%%)", data.world_pop_base, data.world_growth, data.country_pop_base, data.country_growth);
        return true;
    }

    LogService::failed(TAG, "no population data received");
    return false;
}

long long PopulationService::getLivePopulation(long long basePop, double growth, int year) {
    if (basePop <= 0 || year <= 0) return basePop;
    
    struct tm timeinfo = {0};
    timeinfo.tm_year = year - 1900;
    timeinfo.tm_mon = 0;
    timeinfo.tm_mday = 1;
    
    time_t baseline = mktime(&timeinfo);
    time_t now = time(nullptr);
    
    if (now < baseline) return basePop;
    
    double growth_per_sec = (basePop * (growth / 100.0)) / 31557600.0;
    double diff_sec = difftime(now, baseline);
    
    return basePop + (long long)(diff_sec * growth_per_sec);
}