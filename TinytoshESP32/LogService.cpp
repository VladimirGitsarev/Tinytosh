#include "LogService.h"

#include <esp_random.h>
#include <time.h>

String LogService::bufferedLines[BUFFER_LINES];
uint32_t LogService::nextSeq = 1;
uint32_t LogService::bootId = esp_random();
std::mutex LogService::bufferMutex;

void LogService::info(const char* tag, const char* fmt, ...) {
    va_list args;
    va_start(args, fmt);
    write(tag, nullptr, fmt, args);
    va_end(args);
}

void LogService::ok(const char* tag, const char* fmt, ...) {
    va_list args;
    va_start(args, fmt);
    write(tag, "OK", fmt, args);
    va_end(args);
}

void LogService::failed(const char* tag, const char* fmt, ...) {
    va_list args;
    va_start(args, fmt);
    write(tag, "FAILED", fmt, args);
    va_end(args);
}

LogBatch LogService::getSince(uint32_t since) {
    std::lock_guard<std::mutex> lock(bufferMutex);

    LogBatch batch;
    batch.bootId = bootId;
    batch.next = nextSeq;

    uint32_t oldestSeq = (nextSeq > BUFFER_LINES) ? nextSeq - BUFFER_LINES : 1;
    uint32_t startSeq = since;
    if (since == 0 || since > nextSeq) {
        startSeq = oldestSeq;
    } else if (since < oldestSeq) {
        startSeq = oldestSeq;
        batch.dropped = true;
    }

    batch.lines.reserve(nextSeq - startSeq);
    for (uint32_t seq = startSeq; seq < nextSeq; seq++) {
        batch.lines.push_back(bufferedLines[seq % BUFFER_LINES]);
    }
    return batch;
}

void LogService::write(const char* tag, const char* level, const char* fmt, va_list args) {
    char stackBuffer[STACK_BUFFER_SIZE];
    char* message = stackBuffer;

    va_list copy;
    va_copy(copy, args);
    int length = vsnprintf(stackBuffer, sizeof(stackBuffer), fmt, copy);
    va_end(copy);
    if (length < 0) return;

    if ((size_t)length >= sizeof(stackBuffer)) {
        message = (char*)malloc(length + 1);
        if (!message) return;
        vsnprintf(message, length + 1, fmt, args);
    }

    String line = String(tag) + ": ";
    if (level) line += String(level) + ": ";
    line += message;

    if (message != stackBuffer) free(message);

    Serial.println(line);
    addToBuffer(line.c_str());
}

void LogService::addToBuffer(const char* line) {
    String entry = timestamp() + " ";
    if (strlen(line) > MAX_BUFFERED_LINE_CHARS) {
        entry.concat(line, MAX_BUFFERED_LINE_CHARS);
        entry += "...";
    } else {
        entry += line;
    }

    std::lock_guard<std::mutex> lock(bufferMutex);
    bufferedLines[nextSeq % BUFFER_LINES] = entry;
    nextSeq++;
}

String LogService::timestamp() {
    char buffer[16];
    time_t now = time(nullptr);

    if (now >= MIN_VALID_EPOCH) {
        struct tm timeinfo;
        localtime_r(&now, &timeinfo);
        strftime(buffer, sizeof(buffer), "%H:%M:%S", &timeinfo);
    } else {
        unsigned long ms = millis();
        snprintf(buffer, sizeof(buffer), "+%lu.%03lus", ms / 1000, ms % 1000);
    }
    return String(buffer);
}
