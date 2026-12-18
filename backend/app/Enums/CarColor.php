<?php

namespace App\Enums;

/**
 * Enumerates supported car exterior paint colors.
 *
 * Last ID: 7
 */
enum CarColor: int
{
    use EnumTrait;

    /**
     * Onyx black exterior paint finish.
     */
    case BLACK = 1;

    /**
     * Deep or heritage blue exterior paint finish.
     */
    case BLUE = 2;

    /**
     * Slate gray metallic exterior paint finish.
     */
    case GRAY = 3;

    /**
     * Heritage racing green exterior paint finish.
     */
    case GREEN = 4;

    /**
     * Guards red exterior paint finish.
     */
    case RED = 5;

    /**
     * Metallic silver exterior paint finish.
     */
    case SILVER = 6;

    /**
     * Grand Prix white exterior paint finish.
     */
    case WHITE = 7;
}

