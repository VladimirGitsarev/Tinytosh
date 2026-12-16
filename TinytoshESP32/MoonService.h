#ifndef MOON_SERVICE_H
#define MOON_SERVICE_H

#include <Arduino.h>

#include "structs.h"

class MoonService {
public:
  MoonService();
  bool fetchMoon(const Config& config, MoonData& data);

private:
  static constexpr const char* TAG = "MoonService";

  static constexpr const char* MOON_API_BASE = "https://aa.usno.navy.mil/api/rstt/oneday";
};

#endif