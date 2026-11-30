package com.julienlim.portfolio.status;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.julienlim.portfolio.config.PortfolioProperties;

/**
 * Lit les mesures dans /sys et /proc. Ces fichiers ne sont pas isolés par Docker : depuis le conteneur,
 * ils décrivent la machine hôte. La lecture est mise en cache, chaque visite ne relit pas le disque.
 */
@Service
public class PiStatusService {

    private static final Logger log = LoggerFactory.getLogger(PiStatusService.class);
    static final Duration CACHE = Duration.ofSeconds(30);

    private final PortfolioProperties.Status config;
    private final Clock clock;

    private PiStatus cached;
    private Instant readAt = Instant.MIN;

    public PiStatusService(PortfolioProperties properties, Clock clock) {
        this.config = properties.status();
        this.clock = clock;
    }

    public synchronized PiStatus current() {
        Instant now = clock.instant();
        if (cached == null || now.isAfter(readAt.plus(CACHE))) {
            cached = read();
            readAt = now;
        }
        return cached;
    }

    private PiStatus read() {
        long[] memory = memory();
        return new PiStatus(temperature(), (long) firstNumber(config.uptimePath()), cpuPercent(), memory[0], memory[1]);
    }

    /** Le capteur donne des millièmes de degré. Absent sur certaines machines : ce n'est pas une erreur. */
    private Double temperature() {
        try {
            double millis = Double.parseDouble(Files.readString(config.thermalPath()).strip());
            return Math.round(millis / 100.0) / 10.0;
        } catch (IOException | NumberFormatException e) {
            log.debug("Température illisible : {}", e.getMessage());
            return null;
        }
    }

    /** /proc/uptime commence par la valeur voulue. */
    private static double firstNumber(Path path) {
        return Double.parseDouble(readString(path).strip().split("\\s+")[0]);
    }

    /**
     * /proc/stat donne des compteurs cumulés depuis le démarrage : l'occupation se lit dans leur
     * différence entre deux lectures rapprochées.
     */
    private int cpuPercent() {
        long[] before = cpuTimes();
        try {
            Thread.sleep(config.cpuSample());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return cpuPercent(before, cpuTimes());
    }

    /** Temps total et temps occupé, lus sur la ligne « cpu » qui cumule tous les cœurs. */
    private long[] cpuTimes() {
        String[] fields = readString(config.statPath()).lines().findFirst().orElseThrow().strip().split("\\s+");
        // user nice system idle iowait irq softirq steal : l'attente du disque compte comme du repos.
        long total = 0;
        for (int i = 1; i <= 8; i++) {
            total += Long.parseLong(fields[i]);
        }
        long idle = Long.parseLong(fields[4]) + Long.parseLong(fields[5]);
        return new long[] { total, total - idle };
    }

    static int cpuPercent(long[] before, long[] after) {
        long total = after[0] - before[0];
        if (total <= 0) {
            return 0;
        }
        return (int) Math.round(100.0 * (after[1] - before[1]) / total);
    }

    /** Occupé = total moins disponible : le cache disque, que le noyau rend à la demande, n'en fait pas partie. */
    private long[] memory() {
        long total = 0;
        long available = 0;
        for (String line : readString(config.meminfoPath()).lines().toList()) {
            String[] fields = line.split("\\s+");
            switch (fields[0]) {
                case "MemTotal:" -> total = Long.parseLong(fields[1]) * 1024;
                case "MemAvailable:" -> available = Long.parseLong(fields[1]) * 1024;
                default -> { }
            }
        }
        return new long[] { total - available, total };
    }

    private static String readString(Path path) {
        try {
            return Files.readString(path);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
