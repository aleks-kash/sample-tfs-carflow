<?php

namespace App\Enums;

/**
 * Enumerates supported car fuel propulsion types.
 *
 * Last ID: 5
 */
enum CarFuel: int
{
    use EnumTrait;

    /**
     * Internal combustion gasoline (petrol) engine.
     */
    case PETROL = 1;

    /**
     * Compression-ignition diesel engine.
     */
    case DIESEL = 2;

    /**
     * Battery-electric zero-emission powertrain.
     */
    case ELECTRIC = 3;

    /**
     * Combined internal combustion and electric hybrid powertrain.
     */
    case HYBRID = 4;

    /**
     * Liquefied petroleum gas (LPG) fuel system.
     */
    case LPG = 5;
}
