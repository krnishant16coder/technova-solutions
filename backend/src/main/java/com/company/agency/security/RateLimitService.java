package com.company.agency.security;

import com.company.agency.common.exception.RateLimitException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * In-memory fixed-window limiter suitable for a single application instance.
 * A distributed deployment should replace this with a Redis-backed limiter.
 */
@Service
public class RateLimitService {

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    public void check(String key, int limit, Duration duration) {
        Instant now = Instant.now();
        Window window = windows.computeIfAbsent(key, ignored -> new Window(now.plus(duration)));
        synchronized (window) {
            if (!now.isBefore(window.resetAt)) {
                window.resetAt = now.plus(duration);
                window.count.set(0);
            }
            int attempts = window.count.incrementAndGet();
            if (attempts > limit) {
                long retryAfter = Math.max(1, Duration.between(now, window.resetAt).toSeconds());
                throw new RateLimitException("Too many requests. Please try again later.", retryAfter);
            }
        }
    }

    public void reset(String key) {
        windows.remove(key);
    }

    @Scheduled(fixedRate = 300_000)
    public void removeExpiredWindows() {
        Instant now = Instant.now();
        windows.entrySet().removeIf(entry -> !now.isBefore(entry.getValue().resetAt));
    }

    private static final class Window {
        private Instant resetAt;
        private final AtomicInteger count = new AtomicInteger(0);

        private Window(Instant resetAt) {
            this.resetAt = resetAt;
        }
    }
}
