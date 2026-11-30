package com.julienlim.portfolio.status;

/**
 * Quelques mesures du Raspberry Pi qui sert le site, affichées en direct sur l'accueil.
 *
 * @param temperatureCelsius température du processeur, absente si le capteur est illisible
 * @param uptimeSeconds      temps écoulé depuis le dernier démarrage de la machine
 * @param cpuPercent         part du processeur occupée, tous cœurs confondus, sur un court échantillon
 * @param memoryUsedBytes    mémoire réellement occupée (hors cache que le noyau peut libérer)
 * @param memoryTotalBytes   mémoire vive de la machine
 */
public record PiStatus(Double temperatureCelsius, long uptimeSeconds, int cpuPercent, long memoryUsedBytes,
        long memoryTotalBytes) {
}
