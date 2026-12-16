#ifndef LOG_SERVICE_H
#define LOG_SERVICE_H

#include <Arduino.h>
#include <mutex>
#include <stdarg.h>
#include <vector>

struct LogBatch {
    uint32_t bootId = 0;
    uint32_t next = 0;
    bool dropped = false;
    std::vector<String> lines;
};

class LogService {
public:
    static void info(const char* tag, const char* fmt, ...) __attribute__((format(printf, 2, 3)));
    static void ok(const char* tag, const char* fmt, ...) __attribute__((format(printf, 2, 3)));
    static void failed(const char* tag, const char* fmt, ...) __attribute__((format(printf, 2, 3)));

    static LogBatch getSince(uint32_t since);

private:
    static const size_t STACK_BUFFER_SIZE = 256;
    static const int BUFFER_LINES = 80;
    static const size_t MAX_BUFFERED_LINE_CHARS = 200;
    static const time_t MIN_VALID_EPOCH = 1672531200;

    static String bufferedLines[BUFFER_LINES];
    static uint32_t nextSeq;
    static uint32_t bootId;
    static std::mutex bufferMutex;

    static void write(const char* tag, const char* level, const char* fmt, va_list args);
    static void addToBuffer(const char* line);
    static String timestamp();
};

#endif
