#include "BambuService.h"

#include <ArduinoJson.h>
#include <WiFi.h>
#include <WiFiClient.h>

#include "ConfigManager.h"
#include "LogService.h"

BambuService* BambuService::instance = nullptr;

BambuService::BambuService() : lastReconnectAttempt(0), isScanning(false), scanTaskHandle(NULL), lastMessageTime(0) {
    instance = this;
}

void BambuService::begin(Config* conf, BambuData* bData) {
    config = conf;
    data = bData;
    
    espClient.setInsecure(); 
    espClient.setHandshakeTimeout(BAMBU_TLS_TIMEOUT_SEC); 
    
    client.setClient(espClient);
    client.setBufferSize(BAMBU_BUFFER_SIZE); 
    client.setCallback(BambuService::mqttCallbackStatic);
}

void BambuService::loop() {
    if (!config->show_bambu || config->bambu_sn == "") {
        if (client.connected()) {
            client.disconnect();
            LogService::info(TAG, "Disconnected (module disabled or missing credentials)");
        }
        return;
    }

    if (data->status != "SYNCING" && lastMessageTime > 0 && (millis() - lastMessageTime > BAMBU_DATA_TIMEOUT_MS)) {
        LogService::failed(TAG, "no printer data for %lu s, resetting to SYNCING", BAMBU_DATA_TIMEOUT_MS / 1000);
        
        data->status = "SYNCING";
        data->progress = 0;
        data->time_left = 0;
        data->nozzle_temp = 0.0;
        data->nozzle_target = 0.0;
        data->bed_temp = 0.0;
        data->bed_target = 0.0;
        data->layer = 0;
        data->total_layers = 0;
        data->file_name = "None";
        data->fan_part = 0;
        data->fan_aux = 0;

        if (client.connected()) {
            client.disconnect();
        }
    }

    if (client.connected()) {
        client.loop();
        return;
    }

    if (millis() - lastReconnectAttempt > BAMBU_RECONNECT_INTERVAL_MS || lastReconnectAttempt == 0) {
        lastReconnectAttempt = millis();

        if (isScanning) return; 

        if (config->bambu_ip != "") {
            WiFiClient probeClient;
            if (!probeClient.connect(config->bambu_ip.c_str(), BAMBU_MQTT_PORT, BAMBU_PROBE_KNOWN_IP_MS)) {
                LogService::failed(TAG, "printer offline at saved IP %s", config->bambu_ip.c_str());
                startScannerSafely();
                return;
            }
            probeClient.stop(); 

            LogService::info(TAG, "Printer answered at %s, negotiating TLS", config->bambu_ip.c_str());
            client.setServer(config->bambu_ip.c_str(), BAMBU_MQTT_PORT);
            
            if (client.connect("TinytoshClient", "bblp", config->bambu_code.c_str())) {
                LogService::ok(TAG, "Connected to printer at %s", config->bambu_ip.c_str());
                
                lastMessageTime = millis(); 

                String topic = "device/" + config->bambu_sn + "/report";
                client.subscribe(topic.c_str());

                String reqTopic = "device/" + config->bambu_sn + "/request";
                String payload = "{\"pushing\": {\"sequence_id\": \"1\", \"command\": \"pushall\"}}";
                client.publish(reqTopic.c_str(), payload.c_str());
                
            } else {
                LogService::failed(TAG, "MQTT/TLS connect failed, rc=%d", client.state());
            }
        } else {
            LogService::info(TAG, "No saved printer IP");
            startScannerSafely();
        }
    }
}

void BambuService::startScannerSafely() {
    if (isScanning) return;

    if (WiFi.status() == WL_CONNECTED) {
        String localIp = WiFi.localIP().toString();
        if (localIp != "0.0.0.0" && localIp != "(IP unset)") {
            int lastDot = localIp.lastIndexOf('.');
            if (lastDot > 0) {
                scanBaseIp = localIp.substring(0, lastDot + 1);
                isScanning = true;
                LogService::info(TAG, "Starting background scanner on subnet %sx", scanBaseIp.c_str());
                
                xTaskCreate(
                    BambuService::scanNetworkTask, 
                    "BambuScanner", 
                    4096, 
                    this, 
                    1, 
                    &scanTaskHandle
                );
                return;
            }
        }
    }
    LogService::info(TAG, "Cannot scan right now, waiting for a stable WiFi IP");
}

void BambuService::scanNetworkTask(void* parameter) {
    BambuService* service = (BambuService*)parameter;

    for (int i = 1; i <= 254; i++) {
        if (!service->isScanning) break;

        String testIp = service->scanBaseIp + String(i);
        if (i % 50 == 0) LogService::info(TAG, "Scanning network (%s)", testIp.c_str());

        WiFiClient probeClient;
        if (probeClient.connect(testIp.c_str(), BAMBU_MQTT_PORT, BAMBU_PROBE_SCAN_MS)) {
            probeClient.stop();
            LogService::ok(TAG, "Printer found at %s", testIp.c_str());
            service->config->bambu_ip = testIp;
            service->lastReconnectAttempt = millis() - BAMBU_RECONNECT_INTERVAL_MS + BAMBU_SCAN_COOLDOWN_MS;
            service->isScanning = false; 

            extern ConfigManager configManager; 
            configManager.saveConfig(*(service->config));

            break;
        }

        vTaskDelay(pdMS_TO_TICKS(BAMBU_SCAN_YIELD_MS)); 
    }

    if (service->isScanning) {
        LogService::failed(TAG, "scan complete, printer not found on the network");
    }
    
    service->isScanning = false;
    service->scanTaskHandle = NULL;
    vTaskDelete(NULL);
}

void BambuService::mqttCallbackStatic(char* topic, byte* payload, unsigned int length) {
    if (instance) instance->mqttCallback(topic, payload, length);
}

void BambuService::mqttCallback(char* topic, byte* payload, unsigned int length) {
    String message;
    for (int i = 0; i < length; i++) message += (char)payload[i];

    DynamicJsonDocument doc(BAMBU_JSON_DOC_SIZE);
    DeserializationError error = deserializeJson(doc, message);

    if (error) {
        LogService::failed(TAG, "JSON parse error: %s", error.c_str());
        return;
    }

    if (doc.containsKey("print")) {
        lastMessageTime = millis();

        JsonObject printData = doc["print"];
        
        if (printData.containsKey("gcode_state")) data->status = printData["gcode_state"].as<String>();
        if (printData.containsKey("mc_percent")) data->progress = printData["mc_percent"].as<int>();
        if (printData.containsKey("mc_remaining_time")) data->time_left = printData["mc_remaining_time"].as<int>();
        
        if (printData.containsKey("nozzle_temper")) data->nozzle_temp = printData["nozzle_temper"].as<float>();
        if (printData.containsKey("nozzle_target_temper")) data->nozzle_target = printData["nozzle_target_temper"].as<float>();
        if (printData.containsKey("bed_temper")) data->bed_temp = printData["bed_temper"].as<float>();
        if (printData.containsKey("bed_target_temper")) data->bed_target = printData["bed_target_temper"].as<float>();
        
        if (printData.containsKey("layer_num")) data->layer = printData["layer_num"].as<int>();
        if (printData.containsKey("total_layer_num")) data->total_layers = printData["total_layer_num"].as<int>();
        if (printData.containsKey("subtask_name")) data->file_name = printData["subtask_name"].as<String>();
        
        if (printData.containsKey("cooling_fan_speed")) {
            data->fan_part = map(printData["cooling_fan_speed"].as<int>(), 0, 15, 0, 100);
        }
        if (printData.containsKey("big_fan1_speed")) {
            data->fan_aux = map(printData["big_fan1_speed"].as<int>(), 0, 15, 0, 100);
        }

    }
}