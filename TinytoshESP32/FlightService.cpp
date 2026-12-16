#include "FlightService.h"

#include <ArduinoJson.h>
#include <math.h>

#include "HttpService.h"
#include "LogService.h"

bool FlightService::fetchFlights(const Config& config, FlightData& data) {
    if (config.flight_mode == "closest") {
        FlightAircraft nearest[1];
        int count = 0;
        int totalCount = 0;
        if (!fetchNearbyAircraft(config, nearest, 1, count, totalCount)) return false;

        if (count == 0) {
            data.closest = FlightAircraft();
            data.aircraft_count = totalCount;
            LogService::ok(TAG, "No airborne aircraft nearby");
            return true;
        }

        String originCity, destCity;
        FlightAircraft closest = nearest[0];
        fetchRoutes(&closest, 1, &originCity, &destCity);

        bool isNewAircraft = (data.closest.icao24 != closest.icao24);
        String manufacturer = isNewAircraft ? "" : data.aircraft_manufacturer;
        String type = isNewAircraft ? "" : data.aircraft_type;
        fetchAircraftDetails(closest.icao24, manufacturer, type);

        data.closest = closest;
        data.aircraft_count = totalCount;
        data.origin_city = originCity;
        data.destination_city = destCity;
        data.aircraft_manufacturer = manufacturer;
        data.aircraft_type = type;

        LogService::ok(TAG, "Closest: %s, %.1f km away, Route: %s, %d aircraft nearby",
                       closest.callsign.c_str(), closest.distance_km,
                       closest.has_route ? (closest.origin_code + " -> " + closest.destination_code).c_str() : "unknown", totalCount);
        return true;
    }

    FlightAircraft buffer[MAX_RADAR_AIRCRAFT];
    int count = 0;
    int totalCount = 0;
    if (!fetchNearbyAircraft(config, buffer, MAX_RADAR_AIRCRAFT, count, totalCount, true)) return false;

    if ((config.flight_primary_info == "route" || config.flight_secondary_info == "route") && count > 0) {
        fetchRoutes(buffer, count, nullptr, nullptr);
    }

    for (int i = 0; i < count; i++) data.aircraft[i] = buffer[i];
    data.aircraft_count = count;

    LogService::ok(TAG, "%d aircraft in radar view", count);
    return true;
}

bool FlightService::fetchNearbyAircraft(const Config& config, FlightAircraft* out, int maxOut, int& outCount, int& outTotalCount, bool radarViewOnly) {
    outCount = 0;
    outTotalCount = 0;

    const float radarHalfHeightKm = (config.flight_radius_nm * KM_PER_NAUTICAL_MILE) / sqrt(5.0f);
    const float radarHalfWidthKm = radarHalfHeightKm * 2.0f;
    float cosLat = cos(radians(config.latitude));
    if (fabs(cosLat) < 0.01) cosLat = 0.01;

    String url = String(ADSBFI_BASE_URL) + "/lat/" + String(config.latitude, 4) +
                 "/lon/" + String(config.longitude, 4) + "/dist/" + String(config.flight_radius_nm);

    DynamicJsonDocument filter(256);
    JsonArray acFilterArr = filter.createNestedArray("ac");
    JsonObject acFilterTmpl = acFilterArr.createNestedObject();
    acFilterTmpl["hex"] = true;
    acFilterTmpl["flight"] = true;
    acFilterTmpl["lat"] = true;
    acFilterTmpl["lon"] = true;
    acFilterTmpl["alt_baro"] = true;
    acFilterTmpl["gs"] = true;
    acFilterTmpl["track"] = true;
    acFilterTmpl["r"] = true;
    acFilterTmpl["t"] = true;
    acFilterTmpl["squawk"] = true;

    HttpRequest request(url);
    request.userAgent = USER_AGENT;
    request.timeoutMs = HTTP_TIMEOUT_MS;
    request.stream = true;
    request.filter = &filter;

    DynamicJsonDocument doc(24576);
    if (!HttpService::getJson(TAG, request, doc)) return false;

    JsonArray acArr = doc["ac"].as<JsonArray>();
    if (acArr.isNull()) {
        LogService::failed(TAG, "response missing 'ac' array");
        return false;
    }

    for (JsonObject state : acArr) {
        if (state["lat"].isNull() || state["lon"].isNull()) continue;

        float altitude = parseAltitudeFt(state["alt_baro"]);
        if (!isnan(altitude) && altitude <= 0) continue;

        String callsign = state["flight"].isNull() ? "" : state["flight"].as<String>();
        callsign.trim();
        if (callsign.length() == 0) continue;

        outTotalCount++;

        float lat = state["lat"].as<float>();
        float lon = state["lon"].as<float>();
        float distance = haversineKm(config.latitude, config.longitude, lat, lon);

        if (radarViewOnly) {
            float northKm = (lat - config.latitude) * KM_PER_DEGREE;
            float eastKm = (lon - config.longitude) * KM_PER_DEGREE * cosLat;
            if (fabs(northKm) > radarHalfHeightKm || fabs(eastKm) > radarHalfWidthKm) continue;
        }

        int insertAt = outCount;
        while (insertAt > 0 && out[insertAt - 1].distance_km > distance) insertAt--;
        if (insertAt >= maxOut) continue;

        int last = (outCount < maxOut) ? outCount : maxOut - 1;
        for (int i = last; i > insertAt; i--) out[i] = out[i - 1];

        FlightAircraft& slot = out[insertAt];
        slot.callsign = callsign;
        slot.icao24 = state["hex"].isNull() ? "" : state["hex"].as<String>();
        slot.lat = lat;
        slot.lon = lon;
        slot.altitude_ft = altitude;
        slot.velocity_kt = state["gs"].isNull() ? NAN : state["gs"].as<float>();
        slot.track_deg = state["track"].isNull() ? NAN : state["track"].as<float>();
        slot.distance_km = distance;
        slot.registration = state["r"].isNull() ? "" : state["r"].as<String>();
        slot.type_designator = state["t"].isNull() ? "" : state["t"].as<String>();
        slot.squawk = state["squawk"].isNull() ? "" : state["squawk"].as<String>();
        slot.origin_code = "";
        slot.destination_code = "";
        slot.origin_country = "";
        slot.destination_country = "";
        slot.has_route = false;

        if (outCount < maxOut) outCount++;
    }

    LogService::info(TAG, "%d of %d aircraft kept after distance ranking%s", outCount, outTotalCount, radarViewOnly ? " (inside radar view)" : "");
    return true;
}

void FlightService::fetchRoutes(FlightAircraft* aircraft, int count, String* outOriginCity, String* outDestCity) {
    DynamicJsonDocument reqDoc(1536);
    JsonArray planes = reqDoc.createNestedArray("planes");

    for (int i = 0; i < count; i++) {
        if (aircraft[i].callsign.length() == 0) continue;
        JsonObject p = planes.createNestedObject();
        p["callsign"] = aircraft[i].callsign;
        p["lat"] = aircraft[i].lat;
        p["lng"] = aircraft[i].lon;
    }

    if (planes.size() == 0) return;

    String payload;
    serializeJson(reqDoc, payload);

    HttpRequest request(ADSBLOL_ROUTE_URL);
    request.method = "POST";
    request.body = payload;
    request.contentType = HEADER_JSON;
    request.accept = HEADER_JSON;
    request.referer = HEADER_REFERER;
    request.userAgent = USER_AGENT;
    request.timeoutMs = HTTP_TIMEOUT_MS;

    DynamicJsonDocument doc(8192);
    if (!HttpService::getJson(TAG, request, doc)) {
        LogService::info(TAG, "Route lookup failed, showing aircraft without routes");
        return;
    }

    JsonArray routes = doc.as<JsonArray>();
    if (routes.isNull()) {
        LogService::info(TAG, "Route response is not a list, showing aircraft without routes");
        return;
    }

    LogService::info(TAG, "Received %d route record(s)", routes.size());

    for (JsonObject route : routes) {
        String callsign = route["callsign"].isNull() ? "" : route["callsign"].as<String>();
        callsign.trim();
        callsign.toUpperCase();
        if (callsign.length() == 0) continue;

        JsonArray airports = route["_airports"].as<JsonArray>();
        if (airports.isNull() || airports.size() == 0) continue;

        JsonObject origin = airports[0];
        JsonObject destination = airports[airports.size() - 1];

        String originCode = !origin["iata"].isNull() ? origin["iata"].as<String>() : (!origin["icao"].isNull() ? origin["icao"].as<String>() : "");
        String destCode = !destination["iata"].isNull() ? destination["iata"].as<String>() : (!destination["icao"].isNull() ? destination["icao"].as<String>() : "");
        String originCountry = origin["countryiso2"].isNull() ? "" : origin["countryiso2"].as<String>();
        String destCountry = destination["countryiso2"].isNull() ? "" : destination["countryiso2"].as<String>();
        String airlineCode = route["airline_code"].isNull() ? "" : route["airline_code"].as<String>();

        for (int i = 0; i < count; i++) {
            String candidate = aircraft[i].callsign;
            candidate.toUpperCase();
            if (candidate != callsign) continue;

            aircraft[i].origin_code = originCode;
            aircraft[i].destination_code = destCode;
            aircraft[i].origin_country = originCountry;
            aircraft[i].destination_country = destCountry;
            aircraft[i].airline_code = airlineCode;
            aircraft[i].has_route = (originCode.length() > 0 && destCode.length() > 0);

            if (i == 0 && outOriginCity && outDestCity) {
                *outOriginCity = origin["location"].isNull() ? "" : origin["location"].as<String>();
                *outDestCity = destination["location"].isNull() ? "" : destination["location"].as<String>();
            }
            break;
        }
    }

    int matched = 0;
    for (int i = 0; i < count; i++) {
        if (!aircraft[i].has_route) {
            LogService::info(TAG, "  %s: no route known in the adsb.lol database", aircraft[i].callsign.c_str());
            continue;
        }
        matched++;
        LogService::info(TAG, "  %s: %s -> %s (%s)", aircraft[i].callsign.c_str(), aircraft[i].origin_code.c_str(), aircraft[i].destination_code.c_str(), aircraft[i].airline_code.c_str());
    }
    LogService::info(TAG, "%d/%d aircraft matched a route", matched, count);
}

void FlightService::fetchAircraftDetails(const String& icao24, String& outManufacturer, String& outType) {
    if (icao24.length() == 0) return;

    HttpRequest request(String(ADSBDB_AIRCRAFT_URL) + icao24);
    request.timeoutMs = HTTP_TIMEOUT_MS;

    DynamicJsonDocument doc(1024);
    if (!HttpService::getJson(TAG, request, doc)) {
        LogService::info(TAG, "Aircraft details lookup failed, showing aircraft without details");
        return;
    }

    JsonObject aircraft = doc["response"]["aircraft"];
    if (aircraft.isNull()) {
        LogService::info(TAG, "No aircraft details found for %s", icao24.c_str());
        return;
    }

    outManufacturer = aircraft["manufacturer"].isNull() ? "" : aircraft["manufacturer"].as<String>();
    outType = aircraft["type"].isNull() ? "" : aircraft["type"].as<String>();

    LogService::info(TAG, "Aircraft details: %s %s", outManufacturer.c_str(), outType.c_str());
}

float FlightService::haversineKm(float lat1, float lon1, float lat2, float lon2) {
    float lat1Rad = radians(lat1);
    float lat2Rad = radians(lat2);
    float dLat = radians(lat2 - lat1);
    float dLon = radians(lon2 - lon1);

    float a = sin(dLat / 2) * sin(dLat / 2) + cos(lat1Rad) * cos(lat2Rad) * sin(dLon / 2) * sin(dLon / 2);
    float c = 2 * atan2(sqrt(a), sqrt(1 - a));

    return EARTH_RADIUS_KM * c;
}

float FlightService::parseAltitudeFt(JsonVariantConst v) {
    if (v.isNull()) return NAN;
    if (v.is<float>() || v.is<int>()) return v.as<float>();
    if (v.is<const char*>()) {
        String s = v.as<String>();
        if (s.equalsIgnoreCase("ground")) return 0.0;
        return s.toFloat();
    }
    return NAN;
}
