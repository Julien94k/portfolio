package com.julienlim.portfolio.status;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import com.julienlim.portfolio.config.PortfolioProperties;

class PiStatusServiceTest {

    @TempDir
    Path dir;

    private Path thermal;
    private Path uptime;
    private Path stat;
    private Path meminfo;

    @BeforeEach
    void setUp() throws IOException {
        thermal = Files.writeString(dir.resolve("temp"), "50712\n");
        uptime = Files.writeString(dir.resolve("uptime"), "7210237.70 28470057.72\n");
        stat = Files.writeString(dir.resolve("stat"), "cpu  877105 6921 290065 61607591 64511 0 3130 0 0 0\n"
                + "cpu0 227021 1192 72455 15388700 15397 0 2504 0 0 0\n");
        meminfo = Files.writeString(dir.resolve("meminfo"), "MemTotal:        8255872 kB\n"
                + "MemFree:          277504 kB\n" + "MemAvailable:    3670704 kB\n");
    }

    private PiStatusService service(Clock clock) {
        var properties = new PortfolioProperties(null, null, null,
                new PortfolioProperties.Status(thermal, uptime, stat, meminfo, Duration.ZERO));
        return new PiStatusService(properties, clock);
    }

    @Test
    void lit_temperature_duree_et_memoire() {
        var status = service(Clock.systemUTC()).current();

        assertThat(status.temperatureCelsius()).isEqualTo(50.7);
        assertThat(status.uptimeSeconds()).isEqualTo(7_210_237L);
        assertThat(status.memoryTotalBytes()).isEqualTo(8_255_872L * 1024);
        assertThat(status.memoryUsedBytes()).isEqualTo((8_255_872L - 3_670_704L) * 1024);
    }

    @Test
    void le_processeur_se_mesure_sur_l_ecart_entre_deux_lectures() {
        // 200 unités de temps écoulées, dont 50 occupées.
        assertThat(PiStatusService.cpuPercent(new long[] { 1_000, 300 }, new long[] { 1_200, 350 })).isEqualTo(25);
    }

    @Test
    void sans_temps_ecoule_le_processeur_est_a_zero() {
        assertThat(service(Clock.systemUTC()).current().cpuPercent()).isZero();
    }

    @Test
    void sans_capteur_la_temperature_est_absente_mais_le_reste_repond() throws IOException {
        Files.delete(thermal);

        var status = service(Clock.systemUTC()).current();

        assertThat(status.temperatureCelsius()).isNull();
        assertThat(status.uptimeSeconds()).isEqualTo(7_210_237L);
    }

    @Test
    void les_mesures_sont_gardees_trente_secondes() throws IOException {
        var clock = new MutableClock(Instant.parse("2026-10-23T12:00:00Z"));
        var service = service(clock);
        service.current();

        Files.writeString(thermal, "61000");
        clock.advanceSeconds(20);
        assertThat(service.current().temperatureCelsius()).isEqualTo(50.7);

        clock.advanceSeconds(15);
        assertThat(service.current().temperatureCelsius()).isEqualTo(61.0);
    }

    private static final class MutableClock extends Clock {

        private Instant now;

        MutableClock(Instant now) {
            this.now = now;
        }

        void advanceSeconds(long seconds) {
            now = now.plusSeconds(seconds);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
